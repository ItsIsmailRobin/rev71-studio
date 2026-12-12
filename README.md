# Rev71

- `/` Rev71 Screen Studio: make a looping logo clip for the GS3101T Pro screen.
- `/driver/` Rev71 Driver: web driver for the GANSS GS3101T-PRO (Chrome or Edge, USB cable).
- `/api/profiles` cloud sync. Profiles are saved as `profiles/<name>.json` in this repo.

## Vercel setup (cloud sync)
Add these Environment Variables in Vercel → Project → Settings:
- `GITHUB_TOKEN`: fine-grained token, only this repo, Contents: Read and write
- `GITHUB_REPO`: `ItsIsmailRobin/rev71-studio`
- `SYNC_KEY`: `rev71-UN4T1d122Vr4KLfFLQpvODO7` (already built into the driver; change both if you want a new one)

`profiles/Default.json` is the Default profile. Edit it here; the site cannot overwrite it.
