# Backend API

A comprehensive backend API for vehicle valuation and financing services. This system handles vehicle data ingestion, valuation model integration, loan application processing, and offer management.

## Features

- **Vehicle Management**: CRUD operations for vehicle data with VIN validation
- **Vehicle Valuation**: Integration with external VIN lookup APIs and internal valuation models
- **Loan Applications**: Comprehensive loan application processing with eligibility checks
- **Loan Offers**: Automated and manual offer generation for approved applications
- **Security**: Input validation, data sanitization, and environment-based configuration
- **Error Handling**: Global exception filters with consistent error responses
- **Logging**: Request/response logging for monitoring and debugging
- **Testing**: Unit and E2E tests for critical functionality
- **Database Seeding**: Sample data for development and testing

## Technologies

- **NestJS**: Progressive Node.js framework
- **TypeORM**: Object-Relational Mapping
- **SQLite**: In-memory database for development
- **TypeScript**: Type-safe development
- **Class Validator**: DTO validation
- **Axios**: HTTP client for external API calls
- **Jest**: Testing framework

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**

### Verify Installation
```bash
node --version  # Should show v16.x.x or higher
npm --version   # Should show 8.x.x or higher
```

## Quick Start

Follow these steps to get the application running:

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd autochek-backend
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages including NestJS, TypeORM, SQLite, and testing frameworks.

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# On macOS/Linux
cp .env.example .env

# Or create manually
touch .env
```

**Minimum required `.env` file** (application works with just this):
```env
PORT=3000
NODE_ENV=development
DATABASE_PATH=autochek.db
```

**Full `.env` file** (with all options):
```env
PORT=3000
NODE_ENV=development
DATABASE_PATH=autochek.db

# RapidAPI Configuration (Optional - app works without this)
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_HOST=vin-lookup-by-jack-roe.p.rapidapi.com

# Optional: Dedicated Valuation API (if different from VIN lookup)
# RAPIDAPI_VALUATION_HOST=vehicle-valuation-api.p.rapidapi.com
# RAPIDAPI_VALUATION_ENDPOINT=/valuation

# Loan Eligibility Criteria (Optional - defaults provided)
MIN_CREDIT_SCORE=600
MAX_LOAN_TO_VALUE=0.8
MIN_VEHICLE_VALUE=5000
MAX_LOAN_AMOUNT=100000
```

**Important Notes**:
- **The application works without a RapidAPI key** - it will use mock data and internal valuation models
- **The application works with minimal `.env`** - only `PORT`, `NODE_ENV`, and `DATABASE_PATH` are required
- **Database is created automatically** - no manual setup needed
- `DATABASE_PATH=autochek.db` creates a file-based database (persistent)
- `DATABASE_PATH=:memory:` creates an in-memory database (data lost on restart)

### Step 4: Run the Application

**Development Mode** (with hot-reload):
```bash
npm run start:dev
```

You should see output like:
```
[Nest] 12345  - 11/14/2025, 10:00:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 11/14/2025, 10:00:00 AM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 11/14/2025, 10:00:00 AM     LOG [NestFactory] Nest application successfully started
Application is running on: http://localhost:3000
Environment: development
```

### Step 5: Verify the Application is Running

**Option 1: Check the health endpoint**
```bash
curl http://localhost:3000/api/v1/vehicles
```

**Option 2: Open in browser**
Open `http://localhost:3000/api/v1/vehicles` in your browser

**Expected Response:**
- If database is empty: `[]` (empty array)
- If database has data: Array of vehicle objects

### Step 6: (Optional) Seed the Database

To populate the database with sample data for testing:

```bash
npm run seed
```

This creates:
- 5 sample vehicles
- Valuations for each vehicle
- 4 loan applications with varying eligibility
- Offers for eligible loan applications

## Running in Different Modes

### Development Mode (Recommended for development)
```bash
npm run start:dev
```
- Hot-reload enabled
- Detailed error messages
- SQL query logging
- Fast compilation

### Production Mode
```bash
# Build the application
npm run build

# Run the production build
npm run start:prod
```
- Optimized performance
- No hot-reload
- Minimal logging

### Debug Mode
```bash
npm run start:debug
```
- Enables debugging
- Watch mode enabled
- Attach debugger on port 9229

## Database Seeding

To populate the database with sample data:

```bash
npm run seed
```

This will create:
- 5 sample vehicles
- Valuations for each vehicle
- 4 loan applications with varying eligibility
- Offers for eligible loan applications

## 🗄️ Database Access

The application uses SQLite database. By default, it creates a file-based database (`autochek.db`) in the project root.

### Accessing the Database

#### Option 1: Using SQLite Command Line

```bash
# Install SQLite (if not already installed)
# macOS: Already included
# Linux: sudo apt-get install sqlite3
# Windows: Download from sqlite.org

# Open the database
sqlite3 autochek.db

# Useful SQLite commands:
.tables                    # List all tables
.schema                    # Show database schema
.schema vehicles           # Show schema for specific table
SELECT * FROM vehicles;    # Query data
.quit                      # Exit SQLite
```

#### Option 2: Using Database Browser Tools

**DB Browser for SQLite** (Recommended - GUI tool):
1. Download from [sqlitebrowser.org](https://sqlitebrowser.org/)
2. Open `autochek.db` file from project root
3. Browse tables, run queries, and edit data visually

**VS Code Extension**:
1. Install "SQLite Viewer" extension in VS Code
2. Right-click `autochek.db` → "Open Database"

**Other Tools**:
- **DBeaver** (Free, cross-platform): [dbeaver.io](https://dbeaver.io/)
- **TablePlus** (macOS/Windows, free trial): [tableplus.com](https://tableplus.com/)

### Database Tables

- `vehicles` - Vehicle information
- `valuations` - Vehicle valuations
- `loan_applications` - Loan applications
- `offers` - Loan offers

### Switching to In-Memory Database

To use in-memory database (data lost on restart), set in `.env`:
```env
DATABASE_PATH=:memory:
```

### Viewing Database Queries

In development mode, SQL queries are logged to the console. Set `NODE_ENV=development` in your `.env` file.

## Testing

### Run Unit Tests
```bash
npm test
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Run Tests with Coverage
```bash
npm run test:cov
```

## API Testing

### Using cURL

Test the API directly from the command line:

```bash
# Get all vehicles
curl http://localhost:3000/api/v1/vehicles

# Get paginated vehicles
curl "http://localhost:3000/api/v1/vehicles?page=1&limit=2"

# Create a vehicle
curl -X POST http://localhost:3000/api/v1/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "vin": "1HGBH41JXMN109186",
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "mileage": 25000,
    "color": "Silver"
  }'
```

### Using Postman or Insomnia

1. **Start the application**: `npm run start:dev`
2. **Base URL**: `http://localhost:3000/api/v1`
3. **Test endpoints** following the API documentation below

### Using Browser

Simply open endpoints in your browser:
- `http://localhost:3000/api/v1/vehicles`
- `http://localhost:3000/api/v1/valuations`
- `http://localhost:3000/api/v1/loans`
- `http://localhost:3000/api/v1/offers`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Response Format

**Successful responses** (with Transform Interceptor):
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-11-13T10:00:00.000Z"
}
```

**Paginated responses** (when using `?page=X&limit=Y`):
```json
{
  "success": true,
  "data": {
    "data": [ ... ],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  },
  "timestamp": "2024-11-13T10:00:00.000Z"
}
```

**Error responses**:
```json
{
  "statusCode": 400,
  "timestamp": "2024-11-13T10:00:00.000Z",
  "path": "/api/v1/vehicles",
  "method": "POST",
  "error": "Bad Request",
  "message": "Validation failed"
}
```

### Pagination

All list endpoints support pagination:

- **Without pagination params**: Returns all items as an array (backward compatible)
- **With pagination params** (`?page=1&limit=10`): Returns paginated response with metadata

**Pagination Query Parameters:**
- `page` (optional): Page number, minimum 1 (default: returns all)
- `limit` (optional): Items per page, 1-100 (default: returns all)

**Example:**
```bash
# Get first page with 10 items
GET /api/v1/vehicles?page=1&limit=10

# Get second page with 20 items
GET /api/v1/vehicles?page=2&limit=20

# Get filtered and paginated
GET /api/v1/loans?status=approved&page=1&limit=5
```

---

## 🚗 Vehicles API

### Create Vehicle
**POST** `/vehicles`

Create a new vehicle in the system.

**Request Body:**
```json
{
  "vin": "1HGBH41JXMN109186",
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "mileage": 25000,
  "color": "Silver",
  "fuelType": "Gasoline",
  "transmission": "Automatic",
  "bodyType": "Sedan",
  "engineSize": "2.5L",
  "description": "Well-maintained vehicle"
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "vin": "1HGBH41JXMN109186",
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "mileage": 25000,
  "createdAt": "2024-11-13T10:00:00.000Z",
  "updatedAt": "2024-11-13T10:00:00.000Z"
}
```

### Get All Vehicles
**GET** `/vehicles`

Retrieve all vehicles. Supports pagination.

**Query Parameters:**
- `page` (optional): Page number (default: returns all as array)
- `limit` (optional): Items per page (max: 100, default: returns all as array)

**Examples:**
```bash
# Get all vehicles (returns array)
GET /api/v1/vehicles

# Get paginated vehicles (returns paginated response)
GET /api/v1/vehicles?page=1&limit=10
```

**Response (without pagination):** `200 OK`
```json
[
  {
    "id": "uuid",
    "vin": "1HGBH41JXMN109186",
    "make": "Toyota",
    "model": "Camry",
    "year": 2020,
    "mileage": 25000
  }
]
```

**Response (with pagination):** `200 OK`
```json
{
  "data": [
    {
      "id": "uuid",
      "vin": "1HGBH41JXMN109186",
      "make": "Toyota",
      "model": "Camry",
      "year": 2020,
      "mileage": 25000
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Get Vehicle by ID
**GET** `/vehicles/:id`

Retrieve a specific vehicle with its valuations and loan applications.

**Response:** `200 OK`

### Get Vehicle by VIN
**GET** `/vehicles/vin/:vin`

Retrieve a vehicle by its VIN number.

**Response:** `200 OK`

### Update Vehicle
**PATCH** `/vehicles/:id`

Update vehicle information.

**Request Body:**
```json
{
  "mileage": 30000,
  "color": "Blue"
}
```

**Response:** `200 OK`

### Delete Vehicle
**DELETE** `/vehicles/:id`

Delete a vehicle from the system.

**Response:** `204 No Content`

---

## 💰 Valuations API

### Create Valuation
**POST** `/valuations`

Request a vehicle valuation using VIN lookup. The system will:
1. Try to get valuation from RapidAPI (if configured)
2. Extract value from VIN lookup API response (if available)
3. Fall back to internal valuation model

**Request Body:**
```json
{
  "vin": "1HGBH41JXMN109186",
  "vehicleId": "uuid" // optional
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "vehicleId": "uuid",
  "estimatedValue": 22500,
  "valuationSource": "RapidAPI Valuation API" | "RapidAPI VIN Lookup" | "Internal Valuation Model",
  "currency": "USD",
  "additionalData": {
    "apiResponse": { ... },
    "vehicleInfo": { ... }
  },
  "createdAt": "2024-11-13T10:00:00.000Z"
}
```

**RapidAPI Valuation Integration:**
- If `RAPIDAPI_VALUATION_HOST` is configured, the system will call that API endpoint
- The system automatically extracts values from common response formats:
  - `estimatedValue`, `estimated_value`, `value`, `price`, `valuation`
  - `marketValue`, `market_value`, `tradeInValue`, `retailValue`
  - Nested formats: `data.value`, `result.estimatedValue`, etc.
- If no dedicated valuation API is configured, it tries to extract value from VIN lookup response
- Falls back to internal model if no value is found in API responses

### Get All Valuations
**GET** `/valuations`

Retrieve all valuations. Supports pagination.

**Query Parameters:**
- `page` (optional): Page number
- `limit` (optional): Items per page (max: 100)

**Examples:**
```bash
# Get all valuations
GET /api/v1/valuations

# Get paginated valuations
GET /api/v1/valuations?page=1&limit=10
```

**Response:** `200 OK` (array or paginated response based on query params)

### Get Valuation by ID
**GET** `/valuations/:id`

Retrieve a specific valuation.

**Response:** `200 OK`

### Get Valuations by Vehicle
**GET** `/valuations/vehicle/:vehicleId`

Retrieve all valuations for a specific vehicle.

**Response:** `200 OK`

---

## Loans API

### Create Loan Application
**POST** `/loans`

Submit a new loan application. The system automatically checks eligibility.

**Request Body:**
```json
{
  "vehicleId": "uuid",
  "applicantName": "John Doe",
  "applicantEmail": "john.doe@example.com",
  "applicantPhone": "+1234567890",
  "applicantAddress": "123 Main St, City, State",
  "requestedAmount": 20000,
  "loanTerm": 60,
  "creditScore": 720,
  "monthlyIncome": 5000,
  "monthlyExpenses": 2000
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "vehicleId": "uuid",
  "applicantName": "John Doe",
  "applicantEmail": "john.doe@example.com",
  "requestedAmount": 20000,
  "loanTerm": 60,
  "status": "under_review",
  "isEligible": true,
  "eligibilityReason": "Loan application meets all eligibility criteria",
  "interestRate": 5.5,
  "eligibilityDetails": {
    "checks": {
      "vehicleValue": true,
      "loanAmount": true,
      "loanToValue": true,
      "creditScore": true,
      "debtToIncome": true
    }
  },
  "createdAt": "2024-11-13T10:00:00.000Z"
}
```

**Eligibility Criteria:**
- Credit score ≥ 600 (configurable)
- Loan-to-value ratio ≤ 80% (configurable)
- Vehicle value ≥ $5,000 (configurable)
- Loan amount ≤ $100,000 (configurable)
- Debt-to-income ratio ≤ 43%

### Get All Loan Applications
**GET** `/loans`

Retrieve all loan applications. Supports filtering by status and pagination.

**Query Parameters:**
- `status` (optional): Filter by status (`pending`, `under_review`, `approved`, `rejected`, `disbursed`, `cancelled`)
- `page` (optional): Page number
- `limit` (optional): Items per page (max: 100)

**Examples:**
```bash
# Get all loan applications
GET /api/v1/loans

# Get paginated loan applications
GET /api/v1/loans?page=1&limit=10

# Get filtered and paginated
GET /api/v1/loans?status=approved&page=1&limit=5
```

**Response:** `200 OK` (array or paginated response based on query params)

### Get Loan Application by ID
**GET** `/loans/:id`

Retrieve a specific loan application with vehicle and offers.

**Response:** `200 OK`

### Update Loan Status
**PATCH** `/loans/:id/status`

Update the status of a loan application.

**Request Body:**
```json
{
  "status": "approved",
  "reason": "All checks passed"
}
```

**Response:** `200 OK`

### Get Loan Applications by Vehicle
**GET** `/loans/vehicle/:vehicleId`

Retrieve all loan applications for a specific vehicle.

**Response:** `200 OK`

---

## Offers API

### Create Offer
**POST** `/offers`

Create a custom loan offer.

**Request Body:**
```json
{
  "loanApplicationId": "uuid",
  "offeredAmount": 20000,
  "interestRate": 5.5,
  "loanTerm": 60,
  "monthlyPayment": 380.44,
  "downPayment": 2000,
  "terms": "Standard terms apply"
}
```

**Response:** `201 Created`

### Create Auto Offer
**POST** `/offers/auto/:loanApplicationId`

Automatically generate an offer based on loan application details.

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "loanApplicationId": "uuid",
  "offeredAmount": 20000,
  "interestRate": 5.5,
  "loanTerm": 60,
  "monthlyPayment": 380.44,
  "downPayment": 2250,
  "status": "active",
  "expiresAt": "2024-12-13",
  "createdAt": "2024-11-13T10:00:00.000Z"
}
```

### Get All Offers
**GET** `/offers`

Retrieve all offers. Supports filtering by status and pagination.

**Query Parameters:**
- `status` (optional): Filter by status (`active`, `accepted`, `rejected`, `expired`)
- `page` (optional): Page number
- `limit` (optional): Items per page (max: 100)

**Examples:**
```bash
# Get all offers
GET /api/v1/offers

# Get paginated offers
GET /api/v1/offers?page=1&limit=10

# Get filtered and paginated
GET /api/v1/offers?status=active&page=1&limit=5
```

**Response:** `200 OK` (array or paginated response based on query params)

### Get Offer by ID
**GET** `/offers/:id`

Retrieve a specific offer.

**Response:** `200 OK`

### Get Offers by Loan Application
**GET** `/offers/loan/:loanApplicationId`

Retrieve all offers for a specific loan application.

**Response:** `200 OK`

### Update Offer Status
**PATCH** `/offers/:id/status`

Update the status of an offer.

**Request Body:**
```json
{
  "status": "accepted"
}
```

**Response:** `200 OK`

---

## Security Features

1. **Input Validation**: All DTOs use class-validator decorators
2. **Data Sanitization**: Automatic whitelist filtering of request data
3. **Type Safety**: TypeScript for compile-time type checking
4. **Environment Variables**: Sensitive data stored in .env files
5. **VIN Validation**: 17-character VIN format validation
6. **Email Validation**: Proper email format checking
7. **Numeric Constraints**: Min/max values for financial data

## 🏗 Project Structure

```
autochek-backend/
├── src/
│   ├── common/
│   │   ├── filters/           # Exception filters
│   │   └── interceptors/      # Logging and transform interceptors
│   ├── database/
│   │   └── seed.ts            # Database seeding script
│   ├── entities/              # TypeORM entities
│   │   ├── vehicle.entity.ts
│   │   ├── valuation.entity.ts
│   │   ├── loan-application.entity.ts
│   │   └── offer.entity.ts
│   ├── modules/
│   │   ├── vehicles/          # Vehicle module
│   │   ├── valuations/        # Valuation module
│   │   ├── loans/             # Loan application module
│   │   └── offers/            # Offers module
│   ├── app.module.ts          # Root module
│   └── main.ts                # Application entry point
├── test/                      # E2E tests
├── .env                       # Environment variables
├── .env.example               # Example environment variables
├── package.json
├── tsconfig.json
└── README.md
```

## Data Models

### Vehicle
- VIN (unique, 17 characters)
- Make, Model, Year
- Mileage, Color, Fuel Type
- Transmission, Body Type
- Engine Size, Description

### Valuation
- Vehicle reference
- Estimated value
- Valuation source
- Currency
- Additional data

### Loan Application
- Vehicle reference
- Applicant information
- Financial details
- Eligibility status
- Loan terms

### Offer
- Loan application reference
- Offered amount
- Interest rate
- Monthly payment
- Terms and conditions

## Workflow Example

1. **Create/Ingest Vehicle Data**
   ```bash
   POST /api/v1/vehicles
   ```

2. **Request Vehicle Valuation**
   ```bash
   POST /api/v1/valuations
   ```

3. **Submit Loan Application**
   ```bash
   POST /api/v1/loans
   ```
   *System automatically checks eligibility*

4. **Generate Offer** (if eligible)
   ```bash
   POST /api/v1/offers/auto/:loanApplicationId
   ```

5. **Accept Offer**
   ```bash
   PATCH /api/v1/offers/:id/status
   ```

6. **Update Loan Status**
   ```bash
   PATCH /api/v1/loans/:id/status
   ```

## Error Handling

The API uses standard HTTP status codes:

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `204 No Content`: Successful deletion
- `400 Bad Request`: Invalid input
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate resource
- `500 Internal Server Error`: Server error

All errors return a consistent format with:
- Status code
- Timestamp
- Request path and method
- Error type
- Error message

## Deployment Considerations

For production deployment:

1. **Database**: Replace SQLite with PostgreSQL/MySQL
2. **Environment**: Set `NODE_ENV=production`
3. **Logging**: Integrate with logging services (Winston, LogRocket)
4. **Monitoring**: Add APM tools (New Relic, DataDog)
5. **Security**: Add rate limiting, CORS configuration, helmet
6. **API Key**: Configure real RapidAPI key for VIN lookup
7. **Documentation**: Add Swagger/OpenAPI documentation

## 👨‍💻 Author

Victor - Technical Assessment for Autochek Africa
