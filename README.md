# VVTech Solutions — Enterprise Website

Static multi-page website prepared for GitHub Pages / custom-domain hosting.

## Pages
- `index.html` — Home
- `about.html` — About VVTech Solutions
- `services.html` — Eight service areas
- `approach.html` — Six-stage delivery approach
- `technologies.html` — Technology landscape
- `industries.html` — Industry environments
- `contact.html` — Contact and enquiry form

## Deploy
1. Review locally or in a GitHub preview branch.
2. Upload the contents of this folder to the repository root.
3. Keep `CNAME` at the repository root for `vvtechsys.com`.
4. Configure GitHub Pages to publish from the intended branch/root.
5. Verify DNS, HTTPS, page navigation and enquiry mailto behavior after deployment.

## Contact
- info@vvtechsys.com
- +91 76608 45999

## Notes
- Contact form opens the visitor's email application with a pre-filled message; it does not store or transmit submissions to a server.
- Technology names are presented as technologies relevant to service capabilities, not as claims of formal partnership or certification.
- No unverified customer logos, certifications, uptime guarantees or service-level statistics are included.
- The two user-provided 1672 × 941 reference images have been resized to 3840 × 2160 for large-format web placement. Upscaling improves display dimensions but does not create additional original image detail.
- Original animated logo artwork is retained for the header and footer.

## Water-wave logo update
- Header and footer use `assets/vvtech-logo-waterwave.webp`, an animated transparent WebP with a subtle water-refraction ripple and moving cyan sheen.
- Original logo artwork and colours are preserved.
- An 8192 × 4699 transparent PNG water-sheen version is supplied separately as `VVTech-Water-Wave-Logo-8K.png`.


## Animated logo effect (V7)
The header and footer use the existing animated logo artwork plus an inline SVG turbulence/displacement filter and a restrained moving water-light sweep. This makes the logo visibly ripple on the live page rather than relying only on a static PNG or an animation that may not be supported by a particular image format. Motion is reduced when the visitor enables reduced-motion accessibility settings.


## V9 animated ribbon logo
The header and footer use a canvas renderer driven by the original transparent VV ribbon artwork. The canvas applies continuous horizontal wave displacement in multiple bands, perspective/depth movement, a travelling specular reflection and a soft depth shadow. This is a live browser animation, not a static GIF or CSS-only glow. It respects `prefers-reduced-motion` and falls back to the original PNG if canvas image loading fails.


## Content scope (V10)
All seven pages now include expanded, structured enterprise copy:
- Home: operating model, service outcomes, resilience/security/performance/operability and enquiry starting point.
- About: capability disciplines, engagement model, delivery responsibilities and practical positioning.
- Services: detailed work areas and potential deliverables for all eight service lines, with engagement terms kept in the agreed scope.
- Approach: project governance, change/risk, validation, handover and example deliverables.
- Technologies: capability context, selection principles and reference-led engineering notes.
- Industries: sector-specific operating considerations and example IT priorities.
- Contact: enquiry preparation guidance and FAQs.

The technical content uses public guidance as reference points (NIST CSF, NIST SP 800-207, AWS Well-Architected and Azure Well-Architected). References are not claims of certification, endorsement, audit or customer compliance. Project deliverables and service levels are explicitly subject to an agreed scope/contract.

## Visual refinement
- Replaced service-card, capability-strip and service-detail placeholder glyphs with consistent inline SVG line icons.
- Added restrained icon hover effects, illuminated service panels and slow orbital/float motion; reduced-motion preferences are respected.
- Refined industry positioning and removed repeated scope caveats from service descriptions for clearer, more confident reading.

## Link and wordmark interaction
- Removed decorative northeast-arrow marks from hyperlinks throughout all seven pages and navigation menus.
- Added a reversible hover zoom for links; the effect returns to its resting size when the pointer leaves and is disabled for reduced-motion preferences.
- Added a coordinated white and ice-blue water-light shimmer to the VVTech Solutions wordmark. The supplied VV logo artwork and colours remain unchanged.

## Wordmark and contact experience
- Rebuilt the header and footer wordmark as canvas lettering with flowing horizontal displacement and a travelling specular reflection, coordinated with the VV ribbon while preserving the white and ice-blue wordmark palette.
- Redesigned the contact page around a prominent enquiry panel, direct email and phone channels, clearer next-step expectations, and a responsive two-column form.
- Contact panel background simplified to a clean navy and teal gradient with restrained ambient accents; photography is no longer layered into that panel.
- Enlarged the wordmark and matched its animated gradient to the VV mark's green, cyan, blue and amber palette.

## Enquiry delivery setup
The contact form now collects a contact number and supports secure SMTP delivery through `api/server.js`. The API fixes the sender as `info@vvtechsys.com`, sends the enquiry there, and CCs the customer's email. Configure SMTP credentials only in the API host's secret settings. The `.env.example` file documents variable names and contains no real credentials.

GitHub Pages cannot execute the SMTP API. With no API URL configured, the form retains an email-app fallback addressed to info@vvtechsys.com and CCs the customer; the visitor must send it from an info@ account in their email app to guarantee that From address. Recommended setup: leave the public website on GitHub Pages and deploy this repository as a small Vercel project for the `/api/contact` function. The Vercel deployment URL only handles the form API; keep the vvtechsys.com DNS pointed at GitHub Pages. Add the Vercel HTTPS endpoint (for example, `https://your-project.vercel.app/api/contact`) to `contact-api-config.js` as `window.VVTECH_CONTACT_API`. Store the Titan mailbox password as the Vercel `SMTP_PASS` environment secret.

### GoDaddy Titan SMTP settings
GoDaddy Professional Email powered by Titan documents `smtpout.secureserver.net`, SSL, port `465`. Set `SMTP_USER` to `info@vvtechsys.com`; put that mailbox's password in Vercel as a secret, never in the website code. GoDaddy advises that SMTP is for standard sending and receiving, so this form is intended for ordinary project enquiries, not bulk mail.

Deployment remains pending until a Vercel project is created, its environment secrets are configured, and the endpoint URL is added to `contact-api-config.js`. The static GitHub Pages copy continues to use the CC-enabled email-app fallback until then.

### Activate the Vercel mail endpoint
1. Import this project into a Vercel account and deploy it. Keep the site's primary domain and DNS on GitHub Pages; Vercel is only for the API URL.
2. In Vercel Project Settings → Environment Variables, set `SMTP_HOST=smtpout.secureserver.net`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=info@vvtechsys.com`, `SMTP_PASS` to the mailbox password, and `SITE_ORIGINS=https://vvtechsys.com,https://www.vvtechsys.com`.
3. Deploy/redeploy after setting the variables. The API verifies that the SMTP username is the required sender address.
4. Copy the deployed HTTPS `/api/contact` URL into `contact-api-config.js`, then publish that one file to GitHub Pages.
5. Submit a controlled enquiry and confirm the message arrives at info@vvtechsys.com with the customer email in CC. Do not send real credentials or test personal data in chat.


Vercel uses the Node.js runtime to run files in the project `api/` directory. Its email guidance supports Nodemailer with an external SMTP host; GoDaddy Titan's SMTP server is the external relay in this setup. Delivery still needs a live deployment and a successful real mailbox test.

## Animated network-globe banner
- The Industries page layers a masked globe oscillation, independently floating service-icon panels, and a moving scan/highlight over the data-centre screens.
- Motion is implemented in `industries.html` and `ui-refinement.css`; it uses the existing `assets/network-globe-4k.jpg` and adds no runtime dependencies.
- `assets/network-globe-motion-720p.gif` is a 1280 × 720, 4-second looping animation with the same globe, icon-panel and screen-scan effects.
- `assets/network-globe-8k.jpg` is supplied as a 7680 × 4320 still upscaled from the 4K source for large-format use.
- The animated website effect uses the original 4K image to keep page loading and animation smooth.

## Landing-page water hover effect
- The cursor ripple canvas used by the home landing hero is also enabled on About, Services, Our Approach, Technologies and Contact hero images.
- The shared pointer effect is in `script.js`; the five page sections opt in with `water-hover-hero` and the corresponding canvas layer. Reduced-motion preferences are respected.
