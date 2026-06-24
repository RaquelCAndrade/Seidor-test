# Fleet Management - REST API

Solution developed for the practical technical assessment regarding corporate vehicle usage control. The application was designed with a strong focus on **Clean Code**, **layered architecture**, and **high testability**.

## Requirements Status

All requested requirements were fully met:
- [x] **Vehicles**: Full CRUD and listing with filters (color and brand).
- [x] **Drivers**: Full CRUD and listing with filters (name).
- [x] **Usage**: Start/end records with availability validation and detailed listing.
- [x] **Business Rules**: Simultaneous use blocking (1 driver = 1 car).
- [x] **Infrastructure**: Node.js, in-memory persistence, and comprehensive unit testing.

**Bonus Features Implemented:**
- [x] **Unique License Plates**: Proactive validation to prevent duplicate vehicle registrations.
- [x] **Flexible Usage Termination**: Designed 3 distinct endpoints to end a usage (by Usage ID, Vehicle ID, or Driver ID) to improve API usability.

## Business Rules

- A vehicle cannot be registered if its license plate already exists in the system.
- A vehicle can only be used by one driver at a time.
- A driver can only use one vehicle at a time.
- A usage record that has already been ended cannot be ended again.

## Architectural Decisions & Tech Stack

Although Express was suggested, I opted for **NestJS** (which runs on top of Express). Having worked professionally with this framework for the past two and a half years, I chose it to leverage its robust, out-of-the-box architecture, which is ideal for scalable and maintainable applications.

- **TypeScript**: Static typing for enhanced safety and predictability.
- **Modular Architecture**: Clear domain separation (`vehicles`, `drivers`, `usage`).
- **Layered Architecture (SOLID)**:
  - `Controllers`: Exclusive management of HTTP routes and requests.
  - `Services`: Complete isolation of business logic.
  - `Repositories`: Data access abstraction.
  - `DTOs`: Strict input data validation via `class-validator`.
- **Testing (Jest)**: 41 isolated unit tests focused on business rules and exception handling.

## Project Structure

```text
src/
  vehicles/           # vehicle registration module
  drivers/            # driver registration module
  usage/              # vehicle usage module
test/
  vehicles.service.spec.ts
  drivers.service.spec.ts
  usage.service.spec.ts
```

Each module follows the same layered structure:

| File | Responsibility |
|---|---|
| `*.controller.ts` | HTTP layer — routes and request/response |
| `*.service.ts` | Business logic and rules |
| `*.repository.ts` | In-memory data access |
| `*.entity.ts` | Domain model |
| `*.dto.ts` | Input validation |

---

## 🚀 How to Run

### Pre-requisites
- Node.js (v18+)
- npm

### Installation and Setup

```bash
# Clone the repository
git clone <your-repository-url>
cd <project-folder>

# Install dependencies
npm install

# Start the server in development mode
npm run start:dev
```
> The API will be available at: `http://localhost:3000`

---

## Running Tests

The test suite covers all service methods and business rules.

```bash
# Run unit tests
npm test

# Run tests with coverage report
npm run test:cov
```

---

## API Reference

### Vehicles

#### Create a vehicle
```text
POST /vehicles
```
```json
{
  "plate": "ABC-1234",
  "color": "Preto",
  "brand": "Toyota"
}
```
> Returns `201` with the created vehicle. Returns `409` if the plate is already registered.

#### List vehicles
```text
GET /vehicles
GET /vehicles?color=Preto
GET /vehicles?brand=Toyota
GET /vehicles?color=Preto&brand=Toyota
```
> Returns `200` with an array of vehicles. Supports optional filtering by `color` and/or `brand`.

#### Get a vehicle by ID
```text
GET /vehicles/:id
```
> Returns `200` with the vehicle. Returns `404` if not found.

#### Update a vehicle
```text
PATCH /vehicles/:id
```
```json
{
  "color": "Branco"
}
```
> All fields are optional. Returns `200` with the updated vehicle. Returns `404` if not found, `409` if the new plate belongs to another vehicle.

#### Delete a vehicle
```text
DELETE /vehicles/:id
```
> Returns `204` on success. Returns `404` if not found.

---

### Drivers

#### Create a driver
```text
POST /drivers
```
```json
{
  "name": "João Silva"
}
```
> Returns `201` with the created driver.

#### List drivers
```text
GET /drivers
GET /drivers?name=João
```
> Returns `200` with an array of drivers. Supports optional filtering by `name` (partial match).

#### Get a driver by ID
```text
GET /drivers/:id
```
> Returns `200` with the driver. Returns `404` if not found.

#### Update a driver
```text
PATCH /drivers/:id
```
```json
{
  "name": "João Santos"
}
```
> Returns `200` with the updated driver. Returns `404` if not found.

#### Delete a driver
```text
DELETE /drivers/:id
```
> Returns `204` on success. Returns `404` if not found.

---

### Usage

#### Create a usage record
```text
POST /usage
```
```json
{
  "vehicleId": "01",
  "driverId": "01",
  "reason": "Client visit",
  "startDate": "2026-06-23T10:00:00.000Z"
}
```
> `startDate` is optional — defaults to the current date and time.  
> Returns `201` with the created usage record.  
> Returns `404` if the vehicle or driver does not exist.  
> Returns `409` if the vehicle is already in use or the driver is already using another vehicle.

#### List all usage records
```text
GET /usage
```
> Returns `200` with an array of usage records, each containing the full driver and vehicle details.

Example response:
```json
[
  {
    "id": "01",
    "startDate": "2026-06-23T10:00:00.000Z",
    "endDate": null,
    "reason": "Client visit",
    "driver": {
      "id": "01",
      "name": "João Silva"
    },
    "vehicle": {
      "id": "01",
      "plate": "ABC-1234",
      "color": "Preto",
      "brand": "Toyota"
    }
  }
]
```
> `endDate` is `null` while the usage is still active.

#### End a usage record by usage ID
```text
PATCH /usage/:id/end
```
> Returns `200` with the updated record. Returns `404` if not found, `409` if already ended.

#### End a usage record by vehicle ID
```text
PATCH /usage/vehicle/:vehicleId/end
```
> Ends the active usage for the given vehicle.  
> Returns `404` if the vehicle does not exist or has no active usage.

#### End a usage record by driver ID
```text
PATCH /usage/driver/:driverId/end
```
> Ends the active usage for the given driver.  
> Returns `404` if the driver does not exist or has no active usage.

---

## Error Handling & Validation

The API strictly validates all incoming request bodies using `class-validator`. Invalid requests will return a standard `400 Bad Request` response detailing the failed constraints.

**Example of a validation error response:**
```json
{
  "statusCode": 400,
  "message": [
    "plate must be a string",
    "color should not be empty"
  ],
  "error": "Bad Request"
}
```
---

## Unit Tests Overview

41 tests across 3 suites covering all service methods and business rules:

| Suite | Tests |
|---|---|
| `VehiclesService` | 13 |
| `DriversService` | 9 |
| `UsageService` | 19 |
