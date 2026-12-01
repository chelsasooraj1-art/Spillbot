# SpillBot (Team 13)

A mobile web app where shoppers and employees report spills by scanning a QR sign. An employee then sends the nearest cleaning robot, and everyone can watch it on a live map.

## What's in here

| Path | What it does |
|---|---|
| `public/index.html` | The whole app (works on any phone browser) |
| `api/state.js` | Returns all shared data (spills, robots, settings) |
| `api/doc.js` | Saves, updates or deletes one record |
| `api/lease.js` | Makes sure two employees can't send the same robot at once |
| `api/check.js` | Sends the spill photo to Claude to check it's a real, appropriate spill photo |
| `lib/store.js` | Storage: Upstash Redis when connected, memory otherwise |
| `dev-server.js` | Runs everything on your laptop for testing |

## Put it online with Vercel (about 10 minutes, free)

1. **Upload the code to GitHub.** Create a new repository on github.com and upload everything in this folder. (Or skip GitHub: install Node, open this folder in a terminal, and run `npx vercel`.)
2. **Create the Vercel project.** On vercel.com, choose **Add New → Project**, pick the repository, leave Framework as **Other**, and click **Deploy**.
3. **Add shared storage** so every phone sees the same spills. In the project, open **Storage → Create Database → Upstash for Redis** (free plan) and connect it to this project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
4. **Turn on the AI photo check.** Get an API key from console.anthropic.com. In the project, go to **Settings → Environment Variables** and add `ANTHROPIC_API_KEY` with that key.
5. **Redeploy.** Go to **Deployments**, open the latest one, and choose **Redeploy** so the new settings take effect.

Your app is now live at `https://<your-project>.vercel.app`.

## Use it

- **QR signs:** open the site, tap **Employee sign-in**, choose a name, then open the **Signs** tab and tap **Print signs**. Each code opens the app at that sign (for example `…vercel.app/#p4`).
- **Demo speed:** sign in as Susan Whitaker or Dev Patel (team leads), open **Robots**, and pick 1×, 2× or 4×. **Clear demo data** resets everything.

## Good to know

- **Without Upstash:** the app still runs, but reports are only kept in server memory, so phones may not see each other's spills.
- **Without an Anthropic key:** photos are attached but not checked automatically. They go to an employee to review.
- **Model:** the photo check uses `claude-haiku-5-5` by default. Set `ANTHROPIC_MODEL` to change it. Each photo check is one small API call.
- **Employee sign-in is a demo:** anyone can pick a name, and there are no passwords. Add real logins before using it in a store.

## Test on your laptop

```
npm run dev
```

Then open http://localhost:3000. To test the photo check locally, start it with `ANTHROPIC_API_KEY=your-key npm run dev`.
