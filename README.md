# Rev71

- `/` Rev71 Screen Studio: make a looping logo clip for the GS3101T Pro screen.
- `/driver/` Rev71 Driver: web driver for the GANSS GS3101T-PRO (Chrome or Edge, USB cable).
- `/api/profiles` cloud sync. Profiles are saved as `profiles/<name>.json` in this repo.

## Vercel setup (cloud sync)
Only one thing to add in Vercel → Project → Settings → Environment Variables:
- `GITHUB_TOKEN`: GitHub → Settings → Developer settings → Fine-grained tokens → only this repo → Contents: Read and write.

Repo, branch and sync key already have defaults in `api/profiles.js` (see `.env.example`). Turn cloud on or off in Driver → Settings → Cloud.

`profiles/Default.json` is the Default profile. Edit it here; the site cannot overwrite it.
