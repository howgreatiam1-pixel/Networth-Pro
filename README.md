# NetWorth Pro

A private, encrypted net worth tracker. It's a static website: no server, no database, no account. Your data is encrypted in the browser with a key derived from your master password.

## Files

    index.html            App shell
    css/style.css         Light, dark and AMOLED themes, layout
    js/theme.js           Applies the theme before first paint
    js/app.js             Vault, encryption, screens, PDF report
    sw.js                 Offline cache for the app shell
    manifest.webmanifest  Installable as an app on phones and desktops
    icons/icon.svg        App icon
    _headers              Security headers (Netlify and Cloudflare Pages)

## Publish

Serve the folder over HTTPS. Encryption (Web Crypto) only works on HTTPS or localhost.

- **Netlify:** drag the folder onto app.netlify.com/drop. `_headers` is applied automatically.
- **Cloudflare Pages:** create a project with no build command and upload this folder. `_headers` is applied.
- **GitHub Pages:** push the folder to a repository and enable Pages. Security headers need to be added to your host, because GitHub Pages does not read `_headers`.

No build step is needed.

## Live prices

Browsers block direct calls to market-data sites. Set up a small endpoint you control, such as a serverless function that fetches the quote or NAV and returns `{"price": 123.4}` or `{"nav": 123.4}`. Enter its URL in Settings, using `{key}` for the symbol or AMFI scheme code. Add your site's origin to the endpoint's CORS allow list.

## Reports

Settings → Export PDF report creates a PDF of the active profile using your browser's print dialog. Choose "Save as PDF." Nothing is uploaded.

## Security notes

- The master password cannot be recovered. Lose it and the data is gone, so keep encrypted backups.
- Encrypted backups (.nwx) restore only with the password they were created with.
- The app auto-locks after the idle time set in Settings.
- Theme and regional settings are not secret and are stored unencrypted in the browser.
