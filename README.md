# Letter for TMoms

A small web page that helps people write a letter of support for live performances, music and drag events at Tattooed Mom, 530 South Street, Philadelphia, ahead of the Zoning Board of Adjustment hearing in early 2027.

Live site: https://tmoms-letter.vercel.app

This is an unofficial community tool. It is not run by Tattooed Mom. It uses the letter template from their call for support:
https://www.tattooedmomphilly.com/call-for-community-support-live-events-at-tattooed-mom/

## What it does

- Builds the formal letter from a supporter's name, connection to TMoms and personal reason
- Offers short guided questions for anyone who needs help putting their reason into words
- Opens the letter as an email to tattooedmomphilly@gmail.com, in the default mail app or in Gmail
- Makes a PDF copy, with an optional /s/ signature or a drawn signature
- Saves the draft only in the supporter's own browser. Nothing is sent anywhere until they send the email themselves.

## Running it

It is a single static `index.html` with no build step. Open it in a browser, or deploy the folder to any static host. PDFs are made with [jsPDF](https://github.com/parallax/jsPDF), loaded from cdnjs.
