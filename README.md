# International Business (multiplayer)
Static client (index.html) + one serverless function (api/room.js) + game rules in lib/engine.js.
State is kept in Redis, and clients poll every 1.5 s.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel (framework preset: Other).
2. Project > Storage > add Upstash Redis (Marketplace). Ensure `KV_REST_API_URL` and `KV_REST_API_TOKEN` are available to the deployment (or set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
3. Redeploy. Open the URL, create a room, share the 4-letter code.

Local test: `npx vercel dev` after linking the project and pulling env vars (`vercel env pull`).
