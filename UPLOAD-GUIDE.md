# VVTech website upload guide

## Upload the updated website

1. Extract `vvtech-website-cinematic-update.zip` on your computer.
2. Upload the extracted website files and folders to the root of the GitHub Pages repository, replacing the old website files.
3. Keep the `assets` folder and all HTML, CSS, and JavaScript files together. The refreshed pages use distinct hero images, so upload every asset.

Page banner images now have a more visible slow camera drift and soft light sweep. Service and contact icons use refined animated treatments, and the VVTech Solutions wordmark uses a geometric Orbitron display face with the existing green-orange palette.

About, Services, Technologies and Approach now use clean image-only hero artwork. The Approach feature image is displayed at its full 16:9 composition with subtle motion. Existing page copy and navigation remain unchanged.

The home page uses a cinematic data-centre hero with cursor-driven water rings and a soft pointer-following light overlay; the hero photograph stays fixed and visible beneath the effect. The VVTech wordmark uses Outfit with a green-to-orange gradient. The capability icons use a refined glass treatment with brand-colored hover effects. About, Services, Approach, Industries, Technologies and Contact each have their own relevant hero image. Motion respects the visitor's reduced-motion setting.

The package includes the contact number field and mail API configuration. Until the email API is connected, the contact form opens the visitor's email app, with `info@vvtechsys.com` as recipient and their address in CC.

## Turn on automatic email delivery

GitHub Pages only serves static files. It cannot connect to GoDaddy SMTP securely. The package includes a small Vercel function for the mail step; the public website can remain on GitHub Pages.

1. Create a Vercel project from this same folder/repository and deploy it. Vercel will provide an address ending in `.vercel.app`.
2. In Vercel Project Settings → Environment Variables, add:
   - `SMTP_HOST` = `smtpout.secureserver.net`
   - `SMTP_PORT` = `465`
   - `SMTP_SECURE` = `true`
   - `SMTP_USER` = `info@vvtechsys.com`
   - `SMTP_PASS` = the password for the `info@vvtechsys.com` mailbox (enter this only in Vercel's secret settings)
   - `SITE_ORIGINS` = `https://vvtechsys.com,https://www.vvtechsys.com`
3. Redeploy the Vercel project after saving those settings.
4. Open `contact-api-config.js`. Replace the empty quotes with the full Vercel function address, for example:
   `window.VVTECH_CONTACT_API = "https://your-project.vercel.app/api/contact";`
5. Upload the changed `contact-api-config.js` to the GitHub Pages repository.
6. Send a test enquiry. The message should arrive at `info@vvtechsys.com`, with the customer's email CC'd.

The API sends from `info@vvtechsys.com` and includes the contact number. Never put the mailbox password in website code or send it in chat. GoDaddy's Titan SMTP settings may be subject to its normal sending limits.







