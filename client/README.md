# Tattoo Appointment

## Run locally

1. In `back_end`, create a `.env` file containing your MongoDB connection string:

   ```text
   MONGO_URI=mongodb+srv://...
   ```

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
Add design and payment-type records through the corresponding `/api/designs`
and `/api/payment-types` endpoints before booking. New account passwords are
stored as salted hashes by the backend.
