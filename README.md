# International Business (multiplayer)
Static client (index.html) + one serverless function (api/room.js) + game rules in lib/engine.js.
Room state is stored in Supabase Postgres and clients poll every 1.5 s.

## Deploy on Vercel
1. Push this folder to GitHub and import it in Vercel (framework preset: Other).
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql) to create the room table.
3. In Supabase, open **Connect** and copy the **Transaction pooler** connection string. In Vercel **Project > Settings > Environment Variables**, add it as `DATABASE_URL` for the environment you deploy to. Use the pooler connection string Supabase provides; do not use the direct host/port details by themselves.
4. Redeploy. Open the URL, create a room, share the 4-letter code.

Local test: `npx vercel dev` after linking the project and pulling env vars (`vercel env pull`).
