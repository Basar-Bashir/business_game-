# International Business (multiplayer)
Static client (index.html) + one serverless function (api/room.js) + game rules in lib/engine.js.
State is kept in Redis, and clients poll every 1.5 s.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel (framework preset: Other).
2. Add a Redis database and set `REDIS_URL` in the Vercel project environment variables. Use the TLS connection URL (`rediss://...`) from the database, not the REST URL or a `redis-cli` command.
3. Redeploy. Open the URL, create a room, share the 4-letter code.

Local test: `npx vercel dev` after linking the project and pulling env vars (`vercel env pull`).
