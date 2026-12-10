# Sync between devices — one-time setup (about 3 minutes)

Matches sync through a Google Sheet in your own Google account.

1. Go to https://sheets.new and name the sheet **Match Records Sync**.
2. In the sheet: **Extensions → Apps Script**.
3. Delete the sample code, paste in everything from `Code.gs` (this folder).
4. On the line `const SYNC_CODE = 'change-this-to-your-own-code';` put your own code between the quotes,
   for example `cn-umpire-2027-kx7`. Anyone with this code and the URL can read and change your matches, so make it hard to guess.
5. Click **Save** (disk icon).
6. **Deploy → New deployment** → gear icon → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   Click **Deploy**, then **Authorize access** and allow it (Google may show "unverified app" → Advanced → Go to project).
7. Copy the **Web app URL** (ends in `/exec`).
8. Open https://ronycherians.github.io/match-record/ → **Sync between devices** → paste the URL and your sync code → **Connect**.
9. Do step 8 on every phone, tablet and computer you use.

If you change `Code.gs` later: **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy** (the URL stays the same).

Your matches are stored in the `matches` tab of the sheet.
