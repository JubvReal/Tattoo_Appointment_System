# Tattoo Appointment

## Run locally

1. In `back_end`, create a `.env` file containing your MongoDB connection string
   and a private token-signing secret:

   ```text
   MONGO_URI=mongodb+srv://...
   AUTH_TOKEN_SECRET=<at-least-32-random-characters>
   ```

   Generate a secret with Node.js using
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
   Keep `.env` private and set the same secret in your deployment environment.

2. Start the API in one terminal:

   ```sh
   cd back_end
   npm install
   npm run dev
   ```

   The API listens on port `8000`.

3. Start the Vite client in another terminal:

   ```sh
   cd client
   npm install
   npm run dev
   ```

   Vite proxies `/api` requests to `http://localhost:8000`. To use another API
   host, set `VITE_API_URL` to the API base URL (for example,
   `http://localhost:8000/api`).

The client loads designs, artists, payment types, and appointments from the API.
Administrators can add design and payment-type records through the corresponding
`/api/designs` and `/api/payment-types` endpoints. New account passwords are
stored as salted hashes by the backend.

## Admin access

Admin registration is not available in the public sign-up form. To provision an
admin, first create a normal account, then promote that account directly in
MongoDB Atlas Data Explorer or `mongosh`:

```js
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { user_type_id: 3, is_active: true } }
)
```

The role IDs are `1` for client, `2` for artist, and `3` for admin. The account
can then sign in using the Admin role. Admin API requests require a signed
session token, and the backend checks the account's current role on every
request. Admin tokens expire after one hour; other sessions expire after eight
hours. If `AUTH_TOKEN_SECRET` is omitted,
the backend generates a temporary secret and all sessions expire when it
restarts.

The admin dashboard can add, edit, and remove designs, including their prices,
and deactivate/reactivate accounts. Deactivated users cannot sign in, and
their appointment history is retained. Use a unique admin account for each
administrator, a password manager and a strong unique password. Multi-factor
authentication is not currently implemented; add it before relying on admin
access for a public production deployment.
