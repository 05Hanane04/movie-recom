# MovieRecom deployment

MovieRecom deploys to Vercel with the React frontend served as static files and the Express API running as a serverless function. MongoDB stays hosted in your existing MongoDB Atlas cluster.

## Deploy to Vercel with Atlas

1. Push this repository to GitHub and import it as a project in Vercel.
2. Use the repository root as the Vercel project root. `vercel.json` builds the React frontend and routes `/api/*` to the serverless Express handler.
3. Add `MONGO_URI` and `JWT_SECRET` in Vercel project settings under **Environment Variables**. Keep both private; do not commit them to Git.
4. In MongoDB Atlas, add Vercel's outbound IPs to the cluster's IP access list, or configure a suitable private/static egress option for your plan. Avoid opening the cluster to all IP addresses unless you explicitly choose that tradeoff.
5. Deploy. Visit `/api/test` on the Vercel domain to check that the API function responds.

Use the Atlas URI you already have. It should include the correct database name and URL-encode special characters in the database username or password. Never put the URI in frontend variables: frontend build variables are public.

## Run locally

Copy `backend/.env.example` to `backend/.env`, then fill in your Atlas `MONGO_URI` and a private `JWT_SECRET`.

In one terminal:

```sh
cd backend
npm install
npm run dev
```

In another terminal:

```sh
cd frontend
npm install
npm start
```

The React development server proxies `/api` calls to `http://localhost:5000`. In production, Vercel serves the built React files and routes API requests to Express.
