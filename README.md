# People For Animals Gurugram — Charitable Animal Hospital & Gaushala

A responsive, reactive web application for sponsoring disabled and needy street animals at **People For Animals Gurugram**, complete with global Firebase Realtime Database sync, official Milaap 80G sponsorship integration, downloadable payment receipts, and a password-protected Admin Portal.

## Project Structure

```text
pfa-gurugram-web/
├── index.html             # Semantic HTML layout and modals
├── netlify.toml           # Netlify deployment & security headers config
├── README.md              # Setup and deployment guide
├── css/
│   └── styles.css         # Custom typography, certificate framing, and print rules
├── js/
│   ├── config.js          # Firebase URLs, Milaap fundraiser link, initial residents data
│   ├── storage.js         # Firebase Realtime Database sync, cache, image compression
│   ├── ui.js              # Navigation, filters, animal cards, sponsorship modal & certificate
│   ├── admin.js           # Password login, add/remove animals, receipts, callbacks & Excel exports
│   └── main.js            # App bootstrap on DOMContentLoaded
└── assets/
    └── images/            # Optimized resident and hospital campus photos
```

## Deploy in 10 Seconds

- **Netlify Drop:** Drag and drop `pfa_gurugram_web_project.zip` (or this folder) directly onto https://app.netlify.com/drop.
- **GitHub Pages / Cloudflare Pages / Vercel:** Push this folder to a Git repository and deploy with Publish Directory set to `.` (no build command required).
- **Run Locally:**
  ```bash
  python3 -m http.server 8000
  ```
  Then open http://localhost:8000 in your browser.

## Default Admin Credentials

- **Default Password:** `pfa@sadhrana2026` (can be changed globally inside **Admin → 3. Admin Password & Database Reset**).
