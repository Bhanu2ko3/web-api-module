# Vehicle Tracking Web API - Express Server

This repository contains a modularized, robust Express-based Web API designed for vehicle tracking and telemetry ping submission. 

### Student Identification
* **Index Number**: `COBSCOMP251P-082`

---

## Features
- **Modular Routing**: Extracted endpoints into decoupled router files under `routes/`.
- **Telemetry Pings logging (`POST`)**: Register coordinates and speed with automated timestamping and ETag/Location/Last-Modified headers.
- **Strict HTTP Headers Validation & Authentication**:
  - `Accept` header validation: Responds with `406 Not Acceptable` if the client does not accept `application/json`.
  - `Content-Type` validation: Responds with `415 Unsupported Media Type` if `POST` payloads are not `application/json`.
  - `Authorization` (POST routes): Responds with `401 Unauthorized` or `403 Forbidden` checking the `Authorization: X-API-Key: {key}` scheme.
  - `Basic Authentication` (GET routes): Protects all read-only endpoints using Basic Auth. Requires username `"police"` and password `"nibm2024"`. If header is absent, returns `401` with `WWW-Authenticate: Basic realm="Police API"`, and `403` on incorrect credentials.

---

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Express Server**:
   ```bash
   npm start
   ```
   *The server starts by default on port `3001`.*

---

## API Documentation

### 1. General Seed Data Routes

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
Registers a new telemetry ping for a vehicle.

* **Headers**:
  - `Accept`: `application/json`
  - `Content-Type`: `application/json`
  - `Authorization`: `X-API-Key: key_v{vehicleId}` (e.g. `X-API-Key: key_v01` for vehicle `v-01`)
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
  - **Body**: The generated ping object.

#### `GET /vehicles/:vehicleId/pings/:pingId`
Fetch a specific ping for a vehicle.
* **Response**: `200 OK` with the ping object, or `404 Not Found` if the vehicle or ping does not exist.

---

## How to Test

### Integration Test Script
Run the pre-configured integration tests verifying header constraints and validation logic:
```bash
node /home/codebro/.gemini/antigravity-ide/brain/e028b41a-7049-4b9d-833b-5a3a78fb8f48/scratch/test_endpoints.js
```
