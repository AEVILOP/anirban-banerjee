# Anirban Banerjee’s portfolio

## Repository layout

| Folder | Contents |
| --- | --- |
| `frontend/` | React, TypeScript, Vite, Tailwind, and GSAP. The public site and admin UI live under `src/features/`. |
| `backend/` | Express routes for public content, admin sign-in, edits, and live updates. Mongoose stores portfolio content and skills in MongoDB. |

The public site can use the bundled content in [portfolio.ts](frontend/src/data/portfolio.ts). A reachable API can supply different content from MongoDB. Check that the bundled content matches what you want to publish before deploying a frontend-only build.

## Run locally

From the repository root on Windows:

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run dev
```

For local admin editing, copy `backend/.env.example` to `backend/.env`, set the MongoDB connection string and admin credentials, and run the API in a separate terminal:

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix backend run dev
```

The frontend defaults to `http://localhost:5000` in Vite development. Use `frontend/.env` to configure a different API URL. To build the site locally, run `npm.cmd --prefix frontend run build`. The output is `frontend/dist/`.

## Search visibility

The frontend build generates metadata for each route, along with `robots.txt` and `sitemap.xml`. Edit the production address, public profile links, and page metadata in [seo.json](frontend/src/data/seo.json). If Beyond Code becomes a published page, set its `index` flag to `true` so it is included in the sitemap.

After deploying to the public Vercel domain, add it as a URL-prefix property in Google Search Console, submit `/sitemap.xml`, and use URL Inspection to request indexing for the homepage. [Google indexing guide](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Connect the admin backend

The static deployment publishes the bundled portfolio. It skips API calls and redirects `/admin` to the home page when the production build has no `VITE_API_URL`.

To enable admin editing, run the Express API on a Node.js host and retain MongoDB. The current API uses long-lived server-sent events for update notifications. Keep it on a single instance while the notification list is stored in process memory.

Before exposing the API, replace its development credential fallbacks with required production configuration and protect admin sign-in with rate limiting. Configure `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` on the server. Set `CLIENT_ORIGIN` to your frontend's exact HTTPS origin. Keep these values out of Git and out of frontend variables.

Verify `/api/health` reports `dbConnected: true` over HTTPS. Set `VITE_API_URL` to the API's HTTPS origin in your frontend host and redeploy the frontend. Then verify admin sign-in, saving a change, and seeing that change on the live site.
