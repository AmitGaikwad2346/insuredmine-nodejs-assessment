# InsuredMine – Node.js Backend Assessment

A Node.js and Express backend application for importing insurance policy data from CSV/XLSX files into MongoDB, searching policies, aggregating policy information by user, monitoring CPU utilization, and scheduling messages for database insertion.

## Features

- Import insurance data from CSV and XLSX files.
- Process uploaded files using Node.js Worker Threads.
- Validate and transform imported records.
- Resolve related entities across separate MongoDB collections.
- Prevent duplicate policy records using policy-number-based upserts.
- Search policies using a username (email address).
- Aggregate policy information by user using MongoDB aggregation pipelines.
- Monitor Node.js process CPU utilization.
- Gracefully shut down the application when the configured CPU threshold is consistently exceeded.
- Schedule messages for a particular date and time and insert them into MongoDB automatically.

## Technology Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **File Processing:** Worker Threads
- **CSV Parser:** csv-parser
- **Excel Parser:** xlsx
- **File Upload:** express-fileupload
- **Process Management:** PM2
- **Development:** Nodemon

## Project Structure

```text
insuredmine-nodejs-assessment/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── policyAggregation.controller.js
│   ├── policySearch.controller.js
│   ├── scheduledMessage.controller.js
│   └── upload.controller.js
│
├── middlewares/
│   └── fileUpload.middleware.js
│
├── models/
│   ├── agent.model.js
│   ├── carrier.model.js
│   ├── lob.model.js
│   ├── message.model.js
│   ├── policy.model.js
│   ├── scheduledMessage.model.js
│   ├── user.model.js
│   └── userAccount.model.js
│
├── monitoring/
│   └── cpuMonitor.js
│
├── routes/
│   ├── policySearch.routes.js
│   ├── scheduledMessage.routes.js
│   └── upload.routes.js
│
├── scripts/
│   ├── create-indexes.js
│   ├── test-data-transform.js
│   ├── test-date-validation.js
│   ├── test-entity-resolution.js
│   ├── test-import-validation.js
│   ├── test-model-validation.js
│   └── test-worker-error.js
│
├── services/
│   ├── dataTransform.service.js
│   ├── entityResolution.service.js
│   ├── fileParser.service.js
│   ├── importPipeline.service.js
│   ├── messageScheduler.service.js
│   ├── policyAggregation.service.js
│   ├── policyImport.service.js
│   ├── policySearch.service.js
│   └── worker.service.js
│
├── uploads/
│   └── .gitkeep
│
├── validators/
│   └── import.validator.js
│
├── workers/
│   └── import.worker.js
│
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB (local installation or MongoDB connection URI)

### 1. Clone the repository

```bash
git clone https://github.com/AmitGaikwad2346/insuredmine-nodejs-assessment.git
cd insuredmine-nodejs-assessment
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/insuredmine_db
NODE_ENV=development
CPU_THRESHOLD=70
```

Update `MONGO_URI` if your MongoDB instance uses a different connection string.

### 4. Start MongoDB

Ensure MongoDB is running locally or provide a valid MongoDB connection URI.

### 5. Create database indexes

```bash
npm run indexes
```

### 6. Start the application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server runs at:

```text
http://localhost:3000
```

### Health Check

**Endpoint:**

```http
GET http://localhost:3000/health
```

**Expected response:**

```json
{
  "success": true,
  "message": "InsuredMine API is running"
}
```

---

## API Documentation

### 1. Upload Insurance Data

**Method:** `POST`

**Endpoint:**

```http
/api/upload/
```

**Full URL:**

```text
http://localhost:3000/api/upload/
```

**Content-Type:** `multipart/form-data`

**Request Body:**

| Key  | Type | Description      |
| ---- | ---- | ---------------- |
| file | File | CSV or XLSX file |

Upload a supported CSV or XLSX file to import insurance data into MongoDB using Worker Threads.

**How to test using Insomnia or Postman:**

1. Select method `POST`.
2. Enter `http://localhost:3000/api/upload/`.
3. Select the `Multipart Form` or `form-data` body type.
4. Add a field named `file`.
5. Change the field type from Text to File.
6. Select the CSV or XLSX file.
7. Send the request.

The application processes the uploaded file, validates the records, resolves related entities, and imports policy records into MongoDB.

The response includes import information such as:

- Total rows
- Valid rows
- Invalid rows
- Inserted policies
- Existing policies

**Supported formats:** `.csv`, `.xlsx`

**Maximum upload size:** 20 MB

### 2. Search Policies by Username

**Method:** `GET`

**Endpoint:**

```http
/api/policies/search
```

**Example URL:**

```text
http://localhost:3000/api/policies/search?username=madler@yahoo.ca
```

**Query Parameters:**

| Parameter | Type   | Description          |
| --------- | ------ | -------------------- |
| username  | String | User's email address |

Searches for users matching the supplied email address and retrieves their associated policy information.

**Note:** The supplied assessment dataset contains an email field rather than a separate username field. Therefore, the `username` query parameter is interpreted as the user's email address.

### 3. Aggregate Policies by User

**Method:** `GET`

**Endpoint:**

```http
/api/policies/aggregate
```

**Example URL:**

```text
http://localhost:3000/api/policies/aggregate?page=1&limit=10
```

**Query Parameters:**

| Parameter | Type   | Description              |
| --------- | ------ | ------------------------ |
| page      | Number | Page number              |
| limit     | Number | Number of users per page |

Uses MongoDB aggregation pipelines and `$lookup` operations to retrieve policy information grouped by user.

The response includes user details, associated policies, policy counts, and pagination metadata.

### 4. Schedule a Message

**Method:** `POST`

**Endpoint:**

```http
/api/messages/schedule
```

**Full URL:**

```text
http://localhost:3000/api/messages/schedule
```

**Content-Type:** `application/json`

**Request Body:**

```json
{
  "message": "Hello! This is my scheduled message.",
  "day": "2026-12-10",
  "time": "15:30"
}
```

**Fields:**

| Field   | Type   | Description                                      |
| ------- | ------ | ------------------------------------------------ |
| message | String | Message to be inserted into the database         |
| day     | String | Scheduled date in `YYYY-MM-DD` format            |
| time    | String | Scheduled time in `HH:mm` format (24-hour clock) |

The API validates the input and stores the scheduled message in MongoDB.

A background scheduler checks for due messages and inserts them into the `Message` collection at the scheduled time.

The supplied date and time are interpreted in Indian Standard Time (IST, UTC+05:30).

**Message processing statuses:**

- `PENDING` – Waiting for the scheduled time.
- `PROCESSING` – Currently being processed.
- `COMPLETED` – Successfully inserted into the Message collection.
- `FAILED` – Processing failed.

**Note:** This implementation inserts the scheduled message into MongoDB. It does not send an SMS, email, or push notification.

---

## Database Design

The application maintains separate collections for the required insurance entities.

| Collection       | Purpose                                                   |
| ---------------- | --------------------------------------------------------- |
| Agent            | Stores insurance agent information                        |
| User             | Stores customer information                               |
| UserAccount      | Stores user account information                           |
| LOB              | Stores line-of-business information                       |
| Carrier          | Stores insurance carrier information                      |
| Policy           | Stores policy information and references related entities |
| ScheduledMessage | Stores messages waiting to be processed                   |
| Message          | Stores successfully processed messages                    |

Mongoose references are used to connect related records.

## Data Import Workflow

1. The client uploads a CSV or XLSX file.
2. The upload endpoint validates the file type and size.
3. A Worker Thread parses and validates the file data.
4. Valid records are returned to the main application thread.
5. Related entities such as agents, users, accounts, carriers, and lines of business are resolved.
6. Policy records are inserted into MongoDB using bulk upsert operations.
7. Duplicate policy numbers are not inserted again.
8. The API returns an import summary.

## CPU Monitoring

The application monitors Node.js process CPU utilization using `process.cpuUsage()` and `process.hrtime.bigint()`.

The default CPU threshold is configured through:

```env
CPU_THRESHOLD=70
```

The monitor checks CPU utilization at regular intervals. If the configured threshold is exceeded for three consecutive readings, the application initiates a graceful shutdown.

The shutdown process:

1. Stops the message scheduler.
2. Closes the HTTP server.
3. Disconnects MongoDB.
4. Exits the process.

PM2 can be used to restart the application after the process exits.

### Start using PM2

```bash
npx pm2 start server.js --name insuredmine-assessment
```

### Check process status

```bash
npx pm2 status
```

### View logs

```bash
npx pm2 logs insuredmine-assessment
```

### Restart the application

```bash
npx pm2 restart insuredmine-assessment
```

### Stop the application

```bash
npx pm2 stop insuredmine-assessment
```

**CPU monitoring test:** The shutdown and restart flow was manually verified by temporarily lowering the CPU threshold to trigger the condition. The configured threshold was then restored to 70%. This verifies the threshold-triggered restart workflow; it does not represent a measured test at an actual 70% CPU load.

---

## Testing and Verification

The implemented APIs and workflows were manually tested using Insomnia, MongoDB, and PM2.

### Functional verification

Verification included:

- CSV file upload and import.
- XLSX file upload and import.
- Invalid record validation.
- Entity resolution and MongoDB insertion.
- Re-importing the same dataset to verify duplicate handling.
- Searching policies using a user's email address.
- Aggregating policies by user with pagination.
- CPU threshold-triggered graceful shutdown and PM2 restart.
- Scheduling a message and verifying its processing status.
- Verifying the resulting document in the `Message` collection.

The sample insurance dataset contained 1,198 valid rows during import verification.

### Automated script-based checks

The repository includes the following standalone test scripts:

| Script                      | Purpose                                          |
| --------------------------- | ------------------------------------------------ |
| `test-data-transform.js`    | Verifies data transformation and normalization   |
| `test-date-validation.js`   | Verifies valid and invalid date handling         |
| `test-import-validation.js` | Verifies import record validation                |
| `test-model-validation.js`  | Verifies Mongoose model validation               |
| `test-worker-error.js`      | Verifies Worker Thread error handling            |
| `test-entity-resolution.js` | Verifies entity resolution and conflict handling |

**Run individual scripts:**

```bash
node scripts/test-data-transform.js
node scripts/test-date-validation.js
node scripts/test-import-validation.js
node scripts/test-model-validation.js
node scripts/test-worker-error.js
node scripts/test-entity-resolution.js
```

**Run all six scripts together (Windows CMD):**

```cmd
node scripts\test-data-transform.js && node scripts\test-date-validation.js && node scripts\test-import-validation.js && node scripts\test-model-validation.js && node scripts\test-worker-error.js && node scripts\test-entity-resolution.js
```

All six scripts were executed successfully during development verification.

**Testing note:** These are standalone Node.js test scripts. A formal automated Mocha/Chai test suite is not currently included.

---

## Design Decisions

- **Worker Threads:** Used for file parsing and validation to keep CPU-intensive processing away from the main event loop.
- **Separate collections:** Insurance entities are maintained independently and connected through Mongoose references.
- **Entity resolution:** Existing related entities are reused instead of creating duplicate records.
- **Bulk upserts:** Policy records are imported efficiently, with policy number used to prevent duplicate insertion during repeated imports.
- **MongoDB aggregation:** `$lookup`, `$unwind`, `$group`, and `$facet` are used to retrieve related data and support pagination.
- **Scheduled processing:** A background scheduler checks for due messages and processes pending records.
- **Graceful shutdown:** The CPU monitor initiates an orderly shutdown, while PM2 manages process restarts.

## Author

**Amit Gaikwad**

Node.js Backend Developer

**GitHub Repository:**  
https://github.com/AmitGaikwad2346/insuredmine-nodejs-assessment
