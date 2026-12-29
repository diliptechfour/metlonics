METLONICS WEBSITE

PUT IT ONLINE
1. Back up your current website first.
2. Upload everything inside this folder to your site's public folder (often called public_html), including the hidden file .htaccess.
3. Open the site and send one test enquiry with a small PDF attached.

It is plain HTML, CSS and JavaScript, so there is nothing to install or build. It must sit at the top of a domain or subdomain (for example metlonics.com or new.metlonics.com) for the "page not found" page and old-address redirects to work.

ENQUIRY FORM
- On hosting with PHP (most cPanel hosting), enquiry.php emails each enquiry to info@metlonics.com.
- Create the mailbox website@metlonics.com, or change FROM_ADDRESS at the top of enquiry.php to a mailbox you have.
- On hosting without PHP (Netlify, Cloudflare Pages, GitHub Pages), the form opens the visitor's email app with the enquiry filled in. To use a form service instead, set ENQUIRY_ENDPOINT at the top of assets/js/site.js.

REPLACE BEFORE LAUNCH (sample content)
- Phone number +91 00000 00000: footer of every page, contact.html
- Leadership names and portraits: company.html
- Technical specification values: all six pages in products/
- Articles: insights.html
- Job openings: careers.html
- Projects marked "sample": innovation.html
- Privacy policy and terms: legal.html (needs legal review)
- LinkedIn and YouTube links: footer of every page (they go to the general sites, not to Metlonics accounts)
- Vision and mission: company.html (drafted from your About Us page)

CHECK BEFORE LAUNCH
- Employees in the photographs agree to appear.
- The world map (home, contact) follows the official Survey of India boundary.
- The certificates listed on quality.html and the home page are still current.

WEB ADDRESS
Search and sharing tags use https://metlonics.com/. If you launch on another domain, replace that address in the HTML files, sitemap.xml and robots.txt. On a public test address, change "Allow: /" to "Disallow: /" in robots.txt until launch.

OLD ADDRESSES
about-us, Infrastructure, Certification, contact-us and the old product pages forward to the new pages through .htaccess (Apache) or _redirects (Netlify, Cloudflare Pages). On nginx, add the same redirects to the server settings.

FONTS
Manrope, Inter and IBM Plex Mono are included under the SIL Open Font License. See assets/fonts/LICENSES.txt.
