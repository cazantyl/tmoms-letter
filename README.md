# Letter for TMoms

A small web page that helps people write a letter of support for live performances, music and drag events at Tattooed Mom, 530 South Street, Philadelphia, ahead of the Zoning Board of Adjustment hearing in early 2027.

Live site: https://tmoms-letter.vercel.app

This is an unofficial community tool. It is not run by Tattooed Mom. It uses the letter template from their call for support:
https://www.tattooedmomphilly.com/call-for-community-support-live-events-at-tattooed-mom/

## What it does

- Builds the formal letter from a supporter's name, connection to TMoms and personal reason
- Offers five short questions for anyone who needs help putting their reason into words. The draft is assembled only from their own answers, in the browser.
- Opens the letter as an email to tattooedmomphilly@gmail.com, in the visitor's own mail app or in Gmail
- Makes a PDF copy, with an optional /s/ signature

## Privacy

The page asks only for what Tattooed Mom's template asks for: a name, a connection to the venue and a reason. It does not ask for a home address, email address or handwritten signature.

- **Nothing is sent from the page.** There is no server, database, form submission, analytics or tracking. The Content-Security-Policy (in `index.html` and `vercel.json`) sets `connect-src 'none'` and `form-action 'none'`, so the browser itself blocks the page from sending data anywhere.
- **No third parties load.** The PDF library and fonts are served from this repo. The page makes no requests to CDNs, Google Fonts or anyone else.
- **Email happens outside the page.** "Send by email" opens the visitor's own mail app with the letter filled in. "Open in Gmail" opens Gmail's compose window, which means the letter text goes to Google at that point, before the visitor decides to send.
- **Drafts are not saved unless the visitor asks.** "Remember my draft on this device" is off by default and stores the draft only in that browser's local storage. "Clear everything I typed" removes it. Drafts saved by earlier versions of the page are deleted on load.
- **Letters may become public.** Letters to the Zoning Board can end up in the public record, and the page says so before anyone sends.

## Files

- `index.html`: the page and its styles
- `app.js`: all of the page's logic
- `vendor/jspdf.umd.min.js`: [jsPDF](https://github.com/parallax/jsPDF) 4.2.1, unmodified, MIT license (`vendor/jspdf-LICENSE.txt`)
- `fonts/`: Shrikhand, Atkinson Hyperlegible and Courier Prime, SIL Open Font License (`fonts/LICENSES.md`)
- `vercel.json`: security headers for the hosted site

To check the bundled jsPDF matches the published package:

```
npm pack jspdf@4.2.1 && tar -xzf jspdf-4.2.1.tgz
shasum -a 256 package/dist/jspdf.umd.min.js vendor/jspdf.umd.min.js
```

## Running it

There is no build step. Serve the folder with any static web server (for example `npx serve .`) and open it in a browser. Opening `index.html` directly from disk will not load the local script and font files because of the Content-Security-Policy.
