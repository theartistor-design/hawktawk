# Hawk Talk Solutions SEO & Production Guide

This document outlines the SEO infrastructure, structured data schemas, build commands, and placeholders that require client confirmation before final deployment of the Hawk Talk Solutions Ltd website.

## 1. Schema.org Structured Data
We have embedded three distinct JSON-LD structured data blocks directly inside the `<head>` of the homepage to help search engines catalog the site:

1. **Organization + LocalBusiness**: 
   Represents Hawk Talk Solutions Ltd. Contains company details, address, region, contact point, and language.
2. **Services List (7 Services)**:
   An array of Service objects representing the company's real core offerings:
   - Business Finance
   - Card Machines
   - EPOS Systems
   - Business Utilities
   - Accountancy Services
   - Website Development
   - Social Media Management & Marketing
3. **FAQPage**:
   Contains question-and-answer pairs matching the live FAQ block content word-for-word.

## 2. Placeholders Awaiting Confirmation
Search and replace the following placeholder values prior to launching in production. Ensure the surrounding HTML comments `<!-- CLIENT TO CONFIRM -->` are handled.

| Placeholder | Target Usage | Description |
| :--- | :--- | :--- |
| `[EMAIL_ADDRESS]` | Email links, footer info, schemas | Primary contact email address |
| `[LANDLINE_NUMBER]` | Phone links, footer info, schemas | Direct customer line phone number |
| `[COMPANY_NUMBER]` | Footer, legal terms | Companies House registered number |
| `[FORM_ENDPOINT_PLACEHOLDER]` | Contact Form Action | Formspree or custom form submit URL |

### Asset Requirements:
1. **Favicon Set**: Replace `/assets/favicon-32x32.png`, `/assets/favicon-16x16.png`, and `/assets/apple-touch-icon.png` with official company assets.
2. **Open Graph Image**: Place a `1200x630px` branding card at `/assets/og-image.png`.
3. **Website Imagery**: Supply real photographic assets under `/assets/images/`:
   - `/assets/images/hero-office.jpg`
   - `/assets/images/about-pen-document.jpg`
   - `/assets/images/about-skyscraper.jpg`
   - `/assets/images/services-webdev.jpg`
   - `/assets/images/why-choose-boardroom.jpg`

## 3. Build & Deployment Commands
The project is set up with a local Tailwind CSS compiler to build the stylesheet:

* **Installation**: Make sure dependencies are installed first:
  ```bash
  npm install
  ```
* **Build CSS**: Re-compile and optimize/minify the output stylesheet after editing any HTML files or modifying class references:
  ```bash
  npm run build:css
  ```
* **Production Stylesheet**: The HTML files link directly to `/dist/output.css`. Ensure the `/dist/` folder is uploaded as part of deployment.

## 4. Post-Launch Check
* Submit the compiled sitemap `/sitemap.xml` directly to **Google Search Console** to request indexing of the site pages.
