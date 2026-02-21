# AI-Powered Job Search & Recommendation Platform

A high-performance job discovery platform built using modern web technologies, featuring full-text search, smart ranking, real-time autocomplete, caching, and AI-style recommendations over a dataset of 60,000+ real job listings.

---

## Overview

This project implements a scalable job search engine designed to handle large datasets efficiently. It integrates search optimization, ranking algorithms, caching strategies, and recommendation logic to deliver fast and relevant job results.

---

## Features

- Full-text job search with advanced filters (location, salary, experience, job type)
- Multi-factor ranking system (text relevance, popularity, freshness)
- Real-time autocomplete suggestions
- Redis-based caching for faster repeated searches
- Trending search analytics using Redis sorted sets
- AI-style job recommendations based on similarity
- Detailed job pages with structured information
- Pagination and optimized indexed queries

---

## Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- React

### Backend
- Node.js
- Express.js
- MongoDB (full-text search and aggregation pipelines)
- Redis (caching and analytics)

### Dataset
- 60,000+ cleaned and structured job listings

---

## System Architecture
                     ┌────────────────────┐
                     │   Next.js Frontend │
                     └──────────┬─────────┘
                                │ HTTP Requests
                                ▼
                     ┌────────────────────┐
                     │   Express API      │
                     │ (Search & Ranking) │
                     └──────────┬─────────┘
                                │
             ┌──────────────────┴──────────────────┐
             ▼                                     ▼
    ┌────────────────────┐              ┌────────────────────┐
    │ Redis Cache Layer  │              |MongoDB (Primary DB)|
    └────────────────────┘              └────────────────────┘   

    ---
   
   ---

### Request Flow (Search Example)

1. User searches for a job from the frontend.
2. Frontend sends request to Express API.
3. API first checks Redis for cached results.
4. If cache hit → results returned instantly.
5. If cache miss → MongoDB performs:
   - Full-text search
   - Filtering
   - Aggregation ranking
6. Results are cached in Redis.
7. Response sent back to frontend.

---

### Ranking Engine Architecture

The ranking system combines multiple scoring factors:

- Text relevance score (MongoDB full-text search)
- Popularity score (stored metric)
- Freshness score (based on job posting date)

#### Final score formula:                      
Final Score =
(TextScore × Weight1) +
(Popularity × Weight2) -
(FreshnessDecay × Weight3)
                            
---
This ensures:
- Relevant jobs rank higher
- Popular jobs are boosted
- Older jobs gradually decay

---

### Caching Strategy (Cache-Aside Pattern)

- Redis stores frequently requested search queries.
- TTL (Time-To-Live) ensures automatic expiration.
- On job updates, cache invalidation clears affected search keys.
- Autocomplete and trending searches are cached separately.

Benefits:
- Reduced MongoDB load
- Faster response times
- Improved scalability

---
## Setup Instructions

### Backend

```bash
cd backend
npm install
nodemon server.js
```
Ensure MongoDB and Redis are running locally.

Create .env file:
```bash
MONGO_URI=your_mongodb_connection_string
PORT=5001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Open:
```bash
http://localhost:3000
```
---

## Future Improvements
	1. Vector-based semantic search using embeddings
	2. Personalized recommendations based on user behavior
	3. Authentication and saved jobs feature
	4. Deployment with Docker and cloud hosting
	5. Advanced analytics dashboard
