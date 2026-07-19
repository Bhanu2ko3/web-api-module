# Vehicle Tracking Web API - Express Server

This repository contains a modularized, robust Express-based Web API designed for vehicle tracking and telemetry ping submission, fully integrated with MongoDB Atlas.

### Student Identification
* **Index Number**: `COBSCOMP251P-082`

---

## File Structure
```text
express-app/
├── models/                  # Mongoose Database Models
│   ├── District.js
│   ├── Ping.js
│   ├── Province.js
│   ├── Station.js
│   └── Vehicle.js
├── middlewares/             # Express Middleware Files
│   ├── basicAuth.js
│   └── validation.js
├── routes/                  # Express Router Modules
│   ├── districts.js
│   ├── provinces.js
│   ├── stations.js
│   └── vehicles.js
├── .env                     # Local Environment Settings (ignored by git)
├── .env.example             # Template for Environment Variables
├── .gitignore               # Ignored Git Files
├── db.js                    # MongoDB Connection Handler
├── index.js                 # App Entry Point & Middleware
├── package.json             # NPM package configurations
├── README.md                # Documentation File
├── seed.json                # Seed raw data
└── seedToAtlas.js           # Database Migration Seeding Script
```

---

## Features
- **MongoDB Atlas Integration**: Relies on a cloud MongoDB database for persistent, dynamic storage using Mongoose.
- **Database Migration**: Includes `seedToAtlas.js` to clear and migrate provinces, districts, stations, vehicles, and pings from `seed.json` to the cloud.
- **Environment Variables Config**: Managed securely using a `.env` file.
- **Modular Routing**: Extracted endpoints into decoupled router files under `routes/`.
- **Telemetry Pings logging (`POST`)**: Registers coordinates and speed with automated incrementing IDs, timestamping, and ETag/Location/Last-Modified headers.
- **Strict HTTP Headers Validation & Authentication**:
  - `Accept` header validation: Responds with `406 Not Acceptable` if the client does not accept `application/json`.
  - `Content-Type` validation: Responds with `415 Unsupported Media Type` if `POST` payloads are not `application/json`.
  - `Authorization` (POST routes): Responds with `401 Unauthorized` or `403 Forbidden` checking the `Authorization: X-API-Key: {key}` scheme.
  - `Basic Authentication` (GET routes): Protects all read-only endpoints using Basic Auth. Credentials are loaded from environment variables (`API_USERNAME` & `API_PASSWORD`). If headers are absent, returns `401` with `WWW-Authenticate: Basic realm="Police API"`, and `403` on incorrect credentials.

---

## Installation & Setup

1. **Configure Environment Variables**:
   Create a `.env` file in the root directory following the pattern in `.env.example`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
   API_USERNAME=police
   API_PASSWORD=nibm2024
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Seed Database to MongoDB Atlas (Optional)**:
   Ensure your `.env` is populated with correct MongoDB URI, and run the seeding script:
   ```bash
   node seedToAtlas.js
   ```

4. **Start the Express Server**:
   ```bash
   npm start
   ```
   *The server starts by default on port `3001`.*

---

## API Documentation

### 1. General Seed Data Routes
*All GET routes require Basic Authentication.*

* **Provinces**:
  - `GET /provinces` - Fetch all provinces.
  - `GET /provinces/:provinceId` - Fetch a specific province.
* **Districts**:
  - `GET /districts` - Fetch all districts.
  - `GET /districts/:districtId` - Fetch a specific district.
* **Stations**:
  - `GET /stations` - Fetch all stations.
  - `GET /stations/:stationId` - Fetch a specific station.
* **Vehicles**:
  - `GET /vehicles` - Fetch all vehicles.
  - `GET /vehicles/:vehicleId` - Fetch a specific vehicle.

### 2. Vehicle Pings Routes

#### `POST /vehicles/:vehicleId/pings`
Registers a new telemetry ping for a vehicle in MongoDB Atlas.

* **Headers**:
  - `Accept`: `application/json`
  - `Content-Type`: `application/json`
  - `X-API-Key` or `Authorization`: `key_v{vehicleId}` (e.g. `key_v01` for vehicle `v-01`)
* **Request Body**:
  ```json
  {
    "latitude": 6.9271,
    "longitude": 79.8612,
    "speed": 40
  }
  ```
* **Response (201 Created)**:
  - **Headers**:
    - `Location`: `/vehicles/:vehicleId/pings/:pingId`
    - `ETag`: `"{pingId}"`
    - `Last-Modified`: `<HTTP Date>`
  - **Body**: The generated ping object saved to database.

#### `GET /vehicles/:vehicleId/pings`
Fetch all location pings for a specific vehicle from the database.

#### `GET /vehicles/:vehicleId/pings/:pingId`
Fetch a specific location ping for a vehicle.

---

## How to Test

Using `curl` to test endpoints:

### GET Request Test (Basic Authentication)
```bash
curl -i -u police:nibm2024 http://localhost:3001/provinces
```

### POST Request Test (Send Ping Body)
```bash
curl -i -X POST \
  -H "Content-Type: application/json" \
  -H "X-API-Key: key_v01" \
  -d '{"latitude": 6.9271, "longitude": 79.8612, "speed": 45.5}' \
  http://localhost:3001/vehicles/v-01/pings
```
