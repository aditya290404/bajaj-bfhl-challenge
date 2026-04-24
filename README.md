# Bajaj Finserv Health Challenge — Hierarchy Analyzer API

This repository contains the official full-stack submission for the **Bajaj Finserv Health Limited (BFHL)** engineering challenge. The application consists of a high-performance Express.js backend and a fully integrated, premium Vanilla JavaScript frontend dashboard.

**Submitted By:**
- **Name:** Aditya Prasad
- **Registration Number:** RA2311003011138
- **Email:** ap3783@srmist.edu.in

## Project Structure
```text
bajaj-bfhl-challenge/
├── index.js          ← Unified Express.js API & static server
├── index.html        ← Premium frontend dashboard UI
├── package.json      ← Project dependencies and scripts
└── package-lock.json ← Dependency locking
```

## Setup & Run Locally

Getting the ecosystem up and running is incredibly straightforward since the backend securely serves the frontend natively. No painful CORS configuration is needed for local development.

```bash
# 1. Install dependencies
npm install

# 2. Run the server (starts on http://localhost:3000)
npm start

# 3. Development mode with hot-reloading
npm run dev
```
Once the server is running, open `http://localhost:3000` in your browser. The frontend will automatically detect the local environment and route requests to `/bfhl`.

## Core Features
1. **Dynamic Tree Parsing**: Evaluates complex relational DAG structures, computes maximal depth, and intelligently handles diamond inheritance graphs based on exact BFHL processing rules.
2. **Cycle Detection Engine**: Employs deep-first search (DFS) matrix evaluations to safeguard against infinite loops, flagging cyclical structures gracefully.
3. **Ultra-Premium UI**: Fully responsive, frosted-glass dark mode dashboard offering zero-setup visualizations of the node graphs.
4. **Resilient Error Logging**: Identifies formatting errors, duplicate edges, and bad types without runtime crashes.

## Deployment Strategy

Because the application is a unified monolith, you only need to perform a single deployment run. Both the API and Frontend will share the exact same URL.

### Free Deployment via Render
1. Push this repository (publicly) to GitHub.
2. Log into [Render.com](https://render.com) and create a **New Web Service**.
3. Connect your repository.
4. Set the **Build Command** to `npm install`.
5. Set the **Start Command** to `node index.js`.
6. Click **Deploy**. Your unified application will be live at `https://yourname-bfhl.onrender.com`.

## API Signature

**Endpoint:** `POST /bfhl`
**Content-Type:** `application/json`

**Sample Request:**
```json
{
  "data": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X", "hello"]
}
```

**Expected Response Schema:**
```json
{
  "user_id": "fullname_ddmmyyyy",
  "email_id": "your-email@college.edu.in",
  "college_roll_number": "ROLL_NUMBER",
  "hierarchies": [
    {
      "root": "A",
      "tree": { 
        "A": { 
          "B": { "D": {} }, 
          "C": {} 
        } 
      },
      "depth": 3
    }
  ],
  "invalid_entries": ["hello"],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```
