# TraceBack – The Forgotten Decision Tracker

A MERN stack application for recording, tracking, and reviewing important decisions, assumptions, confidence levels, and expected impacts.

## Features

- Create, view, update, and delete decisions.
- Record assumptions behind decisions.
- Assign confidence levels (0–100%).
- Categorize impact as Low, Medium, or High.
- Track decision status: Pending, Verified, or Rejected.
- Dashboard for reviewing decisions.
- REST API with input validation and error handling.
- Pagination for retrieving decisions.
- Security headers and restricted CORS configuration.
- MongoDB database integration.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

## Project Structure

```text
TraceBack/
├── Backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── Frontend/
│   ├── public/
│   ├── src/
│   └── package.json
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/GuruPrasathh/TraceBack.git
cd TraceBack
```

### 2. Backend setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
ALLOWED_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm start
```

### 3. Frontend setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

Open the local frontend URL shown in your terminal, usually:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/decisions` | Retrieve decisions |
| POST | `/api/decisions` | Create a decision |
| PUT | `/api/decisions/:id` | Update a decision |
| PATCH | `/api/decisions/:id/status` | Update decision status |
| DELETE | `/api/decisions/:id` | Delete a decision |

GET supports pagination through `limit` and `skip` query parameters.

## Validation and Security

- Required field validation.
- Confidence range validation (0–100).
- Impact and status validation.
- Invalid MongoDB ID handling.
- Appropriate HTTP error responses.
- Helmet security headers.
- Restricted CORS.
- Environment variables for database configuration.

## Development and Testing

The application was developed using the MERN stack. API endpoints were manually verified for successful operations, invalid inputs, missing request bodies, invalid IDs, pagination, and error responses.

## Author

Developed as part of the Frigga Cloud Software Developer Internship Assessment.

**Project:** TraceBack – The Forgotten Decision Tracker
