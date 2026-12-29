<?php
/* Receives the website enquiry form and emails it. Needs PHP 7.4 or later with working mail(). */
declare(strict_types=1);

const TO_ADDRESS   = 'info@metlonics.com';
const FROM_ADDRESS = 'website@metlonics.com'; // Use a mailbox on your own domain, or the message may be treated as spam.
const MAX_BYTES    = 8388608;                 // 8 MB
const FILE_TYPES   = ['pdf', 'dwg', 'dxf', 'step', 'stp'];
const LIMIT        = 5;                       // Enquiries per visitor every ten minutes

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function finish(int $code, string $error = ''): void
{
    http_response_code($code);
    echo json_encode($error === '' ? ['ok' => true] : ['ok' => false, 'error' => $error]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    finish(405, 'Please use the form on the website.');
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $host = parse_url($origin, PHP_URL_HOST);
    $own = parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!is_string($host) || !is_string($own) || strcasecmp($host, $own) !== 0) {
        finish(403, 'Please use the form on the website.');
    }
}
if (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    finish(413, 'That file is too large. Please attach a file under 8 MB.');
}
if (!empty($_POST['website'])) {
    finish(200); // Hidden field filled in: a bot. Accept quietly and send nothing.
}

$fields = [
    'name' => ['Full name', 120], 'company' => ['Company name', 160], 'designation' => ['Designation', 120],
    'country' => ['Country', 80], 'email' => ['Business email', 200], 'phone' => ['Contact number', 40],
    'industry' => ['Industry', 80], 'product' => ['Product of interest', 80], 'need' => ['Requirement', 5000],
];
$data = [];
foreach ($fields as $key => [$label, $max]) {
    $value = $_POST[$key] ?? '';
    $value = is_string($value) ? trim($value) : '';
    if ($key !== 'need') {
        $value = trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $value));
    }
    if ($value === '') {
        finish(422, 'Please fill in: ' . $label . '.');
    }
    if (strlen($value) > $max * 4) {
        finish(422, $label . ' is too long.');
    }
    $data[$key] = $value;
}
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    finish(422, 'Please check the email address.');
}

$file = $_FILES['file'] ?? null;
$attachment = null;
if (is_array($file) && !is_array($file['error']) && $file['error'] !== UPLOAD_ERR_NO_FILE) {
    if (in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $file['size'] > MAX_BYTES) {
        finish(413, 'That file is too large. Please attach a file under 8 MB.');
    }
    $ext = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        finish(400, 'The file did not upload. Please try again.');
    }
    if (!in_array($ext, FILE_TYPES, true)) {
        finish(422, 'Please attach a PDF, DWG, DXF or STEP file.');
    }
    $base = preg_replace('/[^A-Za-z0-9 _-]+/', '-', pathinfo((string) $file['name'], PATHINFO_FILENAME));
    $attachment = [substr(trim((string) $base, '- ') ?: 'drawing', 0, 80) . '.' . $ext, (string) file_get_contents($file['tmp_name'])];
}

$store = sys_get_temp_dir() . '/metlonics-' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __FILE__);
$handle = @fopen($store, 'c+');
if ($handle && flock($handle, LOCK_EX)) {
    $times = array_filter(explode(',', (string) stream_get_contents($handle)), static fn ($t) => (int) $t > time() - 600);
    if (count($times) >= LIMIT) {
        finish(429, 'You have sent several enquiries. Please wait ten minutes, or email ' . TO_ADDRESS . '.');
    }
    $times[] = (string) time();
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, implode(',', $times));
    fclose($handle);
}

$text = '';
foreach ($fields as $key => [$label]) {
    $text .= $label . ":\r\n" . $data[$key] . "\r\n\r\n";
}
$body = chunk_split(base64_encode($text));
$headers = ['From: Metlonics website <' . FROM_ADDRESS . '>', 'Reply-To: ' . $data['email'], 'MIME-Version: 1.0'];
if ($attachment) {
    $mark = 'm' . bin2hex(random_bytes(16));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $mark . '"';
    $body = "--$mark\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n$body\r\n"
        . "--$mark\r\nContent-Type: application/octet-stream\r\nContent-Transfer-Encoding: base64\r\n"
        . 'Content-Disposition: attachment; filename="' . $attachment[0] . "\"\r\n\r\n" . chunk_split(base64_encode($attachment[1])) . "\r\n--$mark--\r\n";
} else {
    $headers[] = 'Content-Type: text/plain; charset=utf-8';
    $headers[] = 'Content-Transfer-Encoding: base64';
}
$subject = '=?UTF-8?B?' . base64_encode('Website enquiry: ' . $data['product'] . ', ' . substr($data['company'], 0, 60)) . '?=';

if (!mail(TO_ADDRESS, $subject, $body, implode("\r\n", $headers))) {
    finish(500, 'Your enquiry was not sent. Please email ' . TO_ADDRESS . '.');
}
finish(200);
