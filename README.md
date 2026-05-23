# 🏪 LocalBiz Backend

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18-green?style=for-the-badge&logo=nodedotjs" />
  <img src="https://img.shields.io/badge/Express.js-4.x-black?style=for-the-badge&logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-brightgreen?style=for-the-badge&logo=mongodb" />
  <img src="https://img.shields.io/badge/Socket.io-4.x-010101?style=for-the-badge&logo=socketdotio" />
  <img src="https://img.shields.io/badge/Redis-7-red?style=for-the-badge&logo=redis" />
  <img src="https://img.shields.io/badge/Docker-Compose-blue?style=for-the-badge&logo=docker" />
  <img src="https://img.shields.io/badge/Deployed-Render-46E3B7?style=for-the-badge&logo=render" />
</p>

> **REST API** for LocalBiz — a smart hyperlocal business discovery platform. Handles authentication, geospatial search, reviews, real-time notifications and routes requests to the Python ML service.

🔗 **Live API:** `https://localbiz-backend.onrender.com/api`  
📱 **Mobile App:** [LocalBiz React Native](https://github.com/vasutrehan/localbiz)  
🤖 **ML Service:** [LocalBiz ML](https://github.com/vasutrehan/localbiz-ml)

---

## ✨ Features

- 🔐 **JWT Authentication** with bcrypt password hashing
- 📍 **Geospatial Search** — find businesses within X km using MongoDB 2dsphere index
- 🔍 **Full-text Search** across business names, tags and categories
- ⭐ **Reviews & Ratings** with auto-aggregation via Mongoose hooks
- 🔔 **Real-time Notifications** via Socket.io
- 🤖 **AI Recommendations** — proxies requests to Python FastAPI ML service
- 🛡️ **Multi-layer Security** — Helmet, rate limiting, XSS clean, mongo-sanitize
- 👥 **Role-based Access Control** — customer / owner / admin

---

## 🗂 Architecture

```
📱 React Native App
       ↓  HTTP/REST
🖥️  Node.js + Express  (this repo — port 5000)
       ↓  Internal HTTP
🤖  Python FastAPI ML  (port 8000)
       ↓  Both read/write
🗄️  MongoDB Atlas (Cloud)
       ↕
🔴  Redis Cache (port 6379)
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free)
- Redis (optional)

```bash
# 1. Clone and install
git clone https://github.com/vasutrehan/localbiz-backend
cd localbiz-backend
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and fill in MONGO_URI and JWT_SECRET

# 3. Seed the database with sample data
npm run seed

# 4. Start the server
npm run dev        # development (nodemon, hot reload)
npm start          # production
```

Server starts at: `http://localhost:5000`

### Run with Docker Compose (Recommended)
```bash
cp .env.example .env
docker-compose up --build
```
Starts backend + ML service + Redis in one command.

---

## 📡 API Reference

### Auth — `/api/auth`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ✗ | Register new user |
| POST | `/login` | ✗ | Login, get JWT token |
| GET | `/me` | ✓ | Get current user profile |
| PUT | `/updateprofile` | ✓ | Update name / phone |
| PUT | `/updatepassword` | ✓ | Change password |
| PUT | `/saved/:businessId` | ✓ | Toggle save/unsave business |
| GET | `/logout` | ✓ | Clear auth cookie |

### Businesses — `/api/businesses`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✗ | List all (filter / sort / paginate) |
| GET | `/nearby?lat=&lng=&distance=5` | ✗ | **Geospatial proximity search** |
| GET | `/search?q=pizza` | ✗ | Full-text search |
| GET | `/:id` | ✗ | Single business details |
| POST | `/` | owner/admin | Create business listing |
| PUT | `/:id` | owner/admin | Update business |
| DELETE | `/:id` | owner/admin | Delete business |
| PUT | `/:id/verify` | admin | Verify business |

### Reviews — `/api/businesses/:id/reviews`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/businesses/:id/reviews` | ✗ | Get all reviews |
| POST | `/businesses/:id/reviews` | ✓ | Add review |
| PUT | `/reviews/:id` | ✓ | Update review |
| DELETE | `/reviews/:id` | ✓ | Delete review |
| PUT | `/reviews/:id/reply` | owner | Owner reply |
| PUT | `/reviews/:id/helpful` | ✓ | Mark helpful |

### Recommendations — `/api/recommendations`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/?lat=&lng=` | ✓ | AI-powered personalised recommendations |

### Admin — `/api/admin`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/stats` | admin | Dashboard stats |
| GET | `/users` | admin | All users |
| PUT | `/users/:id` | admin | Update user role |

---

## 🔒 Security

| Layer | Implementation |
|-------|---------------|
| Password hashing | bcryptjs (10 rounds) |
| Authentication | JWT (30d expiry) |
| HTTP headers | Helmet |
| Rate limiting | 100 req / 15 min globally |
| NoSQL injection | express-mongo-sanitize |
| XSS protection | xss-clean |
| CORS | Configured for mobile |

---

## 🌐 Deployment

Deployed on **Render** (free tier). See [`render.yaml`](./render.yaml) for full configuration.

**Environment Variables required in Render dashboard:**
| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Auto-generated by Render |
| `ML_SERVICE_URL` | URL of the deployed ML service |

---

## 👨‍💻 Author

**Vasu Trehan** | B.Tech CSE | Dr. ADGIPS (2022–26)  
Major Project under Ms. Apurva Jain

[![GitHub](https://img.shields.io/badge/GitHub-vasutrehan-black?style=flat&logo=github)](https://github.com/vasutrehan)
