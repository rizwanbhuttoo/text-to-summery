# Text Summary (MERN MVP)

Small demo app: paste text, get a clean AI summary. **React** (Vite) + **Express** + **MongoDB** + **OpenAI**.

## Prerequisites

- Node.js 18+
- MongoDB running locally (or use [MongoDB Atlas](https://www.mongodb.com/atlas))
- [OpenAI API key](https://platform.openai.com/api-keys)

## Setup

1. Clone the repo and install dependencies:

   ```bash
   npm run install:all
   ```

   This installs root tooling (including the dev runner), then `server/` and `client/` dependencies.

2. Server environment — copy `server/.env.example` to `server/.env` and set:

   - `MONGODB_URI` — e.g. `mongodb://127.0.0.1:27017/text-summary`
   - `OPENAI_API_KEY` — your secret key
   - Optional: `PORT` (default `5000`), `OPENAI_MODEL` (default `gpt-4o-mini`), `CLIENT_ORIGIN` for CORS in production

3. Run API and UI together (recommended):

   ```bash
   npm run dev
   ```

   Or use two terminals: `npm run dev:server` and `npm run dev:client`.

4. Open [http://localhost:5173](http://localhost:5173). The dev server proxies `/api` to the Express app on port 5000.

## API

- `GET /api/health` — `{ ok, db }` connection check
- `POST /api/summarize` — body `{ "text": "..." }` → `{ ok, summary }` or `{ ok: false, error }`

## Production build

Build the client (`npm run build:client`), serve `client/dist` from a static host, and route `/api/*` on the same origin to your Express API (or set `VITE_API_PROXY` when running `npm run dev:client` locally against a remote API). For split origins, set `CLIENT_ORIGIN` on the server to your frontend URL.

## License

MIT
# text-to-summery
