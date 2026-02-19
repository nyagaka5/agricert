# Agricert - Backend Setup Guide

## Prerequisites

1. **Node.js** - Download and install from https://nodejs.org
2. **MongoDB** - You need either:
   - **Local MongoDB**: Download from https://www.mongodb.com/try/download/community
   - **MongoDB Atlas** (Cloud): Create a free account at https://www.mongodb.com/atlas/database

## Setup Instructions

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure MongoDB Connection

#### Option A: Local MongoDB
1. Make sure MongoDB is running on your computer
2. The default connection in `.env` is: `mongodb://localhost:27017/agricert`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at MongoDB Atlas
2. Create a new cluster
3. Get your connection string (it looks like: `mongodb+srv://<username>:<password>@cluster...`)
4. Replace the `MONGODB_URI` in `.env` with your Atlas connection string

### Step 3: Start the Server
```bash
npm start
```

You should see:
- `MongoDB Connected: <host>`
- `Server running on http://localhost:3000`

### Step 4: Create an Admin User

After starting the server, create an admin account by sending a POST request:

```bash
curl -X POST http://localhost:3000/api/admin/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Admin", "email": "admin@agricert.com", "password": "admin123"}'
```

Or use a tool like Postman.

### Step 5: Test the Application

1. **Farmer Flow:**
   - Open `me.html` in a browser
   - Sign up as a farmer (fill in farm details)
   - You'll be redirected to `farmer-dashboard.html` after login

2. **Admin Flow:**
   - Login with admin credentials at `me.html`
   - You'll be redirected to `admin.html`
   - View all farmers and update their certification status

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register a new farmer |
| POST | `/api/auth/signin` | Login user |
| POST | `/api/admin/create` | Create admin user (run once) |
| GET | `/api/farmers` | Get all farmers (admin only) |
| GET | `/api/farmers/:id` | Get farmer by ID |
| PUT | `/api/farmers/:id` | Update farmer profile |
| PUT | `/api/farmers/:id/status` | Update certification status (admin) |

## Application Pages

| Page | Description |
|------|-------------|
| `me.html` | Login/Signup page |
| `admin.html` | Admin dashboard to manage farmers |
| `farmer-dashboard.html` | Farmer dashboard to view status |

## Troubleshooting

- **MongoDB connection error**: Make sure MongoDB is running
- **Port already in use**: Change the `PORT` in `.env`
- **CORS error**: The server is configured to allow CORS
