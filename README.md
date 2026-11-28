# విద్యార్థి సహాయ ఉపకార వేతనం — Student Support Scholarship

React (Vite) client + Node/Express server + MongoDB.

```
client/   React app   — application form (/) and admin page (/admin)
server/   Express API — stores applications in MongoDB
```

## 1. Create the .env files
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Then edit `server/.env`: set `MONGO_URI`, `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Example Mongo URL:
```
MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/scholarship
```

## 2. Run
```bash
cd server && npm install && npm start      # API on http://localhost:5050
cd client && npm install && npm run dev    # Site on http://localhost:5173
```

## 3. Admin login — http://localhost:5173/admin
Log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `server/.env`.
Keep the password in quotes if it contains `#`.

## Notes
- The Aadhaar number is stored as a plain number. One application per Aadhaar: a repeat shows
  "ఈ ఆధార్ నంబర్ ఇప్పటికే సిస్టమ్‌లో ఉంది" ("already in the system").
- The site always opens in Telugu; the header button switches to English.
- Priority score (0–100) = income (40/28/14/0) + parents absent (orphan 35, single parent 20)
  + children in school (5 each, max 20) + daily wage, farm labour or no work (5).
- Statuses: New, Verified, Selected, Not selected, Paid.
- For production: run `npm run build` in `client/`, host `client/dist`, set `VITE_API_URL` to your API URL
  before building, and set `CLIENT_ORIGIN` in `server/.env` to your site URL.
