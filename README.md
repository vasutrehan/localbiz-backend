# 🚀 LocalBiz Backend — Node.js + MongoDB + Python ML

## Stack
| Layer | Tech |
|-------|------|
| Runtime | Node.js 18 |
| Framework | Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT + bcrypt |
| Real-time | Socket.io |
| Caching | Redis |
| ML Service | Python 3.11 + FastAPI + Scikit-learn |
| Containerisation | Docker + Docker Compose |

---

## 🗂 Project Structure
```
LocalBiz-Backend/
├── src/
│   ├── server.js              ← Entry point (Express + Socket.io)
│   ├── config/db.js           ← MongoDB connection
│   ├── models/
│   │   ├── User.js            ← Users (JWT methods, bcrypt)
│   │   ├── Business.js        ← Businesses (2dsphere geo index, text index)
│   │   ├── Review.js          ← Reviews (auto avg-rating aggregation)
│   │   └── Notification.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── businessController.js
│   │   ├── reviewController.js
│   │   ├── notificationController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── businesses.js
│   │   ├── reviews.js
│   │   ├── notifications.js
│   │   ├── recommendations.js ← Calls Python ML service
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js            ← JWT protect + role authorize
│   │   ├── error.js           ← Global error handler
│   │   └── advancedResults.js ← Filter/sort/paginate any model
│   └── utils/
│       ├── asyncHandler.js
│       ├── errorResponse.js
│       └── seeder.js          ← DB seed script

LocalBiz-ML/
├── main.py                    ← FastAPI app (recommend, similar endpoints)
├── requirements.txt
└── Dockerfile
```

---

## ⚡ Quick Start

### 1. Clone and install
```bash
cd LocalBiz-Backend
cp .env.example .env
# Fill in your MONGO_URI and JWT_SECRET
npm install
```

### 2. Seed the database
```bash
npm run seed          # import data
npm run seed -- -d    # destroy data
```

### 3. Start the server
```bash
npm run dev     # development (nodemon)
npm start       # production
```

### 4. Start the ML service
```bash
cd LocalBiz-ML
cp .env.example .env
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 5. Or run everything with Docker
```bash
cp .env.example .env   # fill in MONGO_URI + JWT_SECRET
docker-compose up --build
```

---

## 📡 API Reference

### Auth  `POST /api/auth/...`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ✗ | Register new user |
| POST | `/login` | ✗ | Login, returns JWT |
| GET | `/me` | ✓ | Current user profile |
| PUT | `/updateprofile` | ✓ | Update name/phone |
| PUT | `/updatepassword` | ✓ | Change password |
| PUT | `/saved/:businessId` | ✓ | Toggle save/unsave |
| GET | `/logout` | ✓ | Clear auth cookie |

### Businesses  `GET/POST /api/businesses/...`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ✗ | All businesses (filter/sort/paginate) |
| GET | `/nearby?lat=&lng=&distance=5` | ✗ | **Geospatial near query** |
| GET | `/search?q=dal+makhani` | ✗ | Full-text search |
| GET | `/:id` | ✗ | Single business |
| POST | `/` | owner/admin | Create business |
| PUT | `/:id` | owner/admin | Update business |
| DELETE | `/:id` | owner/admin | Delete business |
| POST | `/:id/whatsapp-click` | ✗ | Track WhatsApp click |
| PUT | `/:id/verify` | admin | Verify business |

### Reviews  `GET/POST /api/businesses/:id/reviews`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/businesses/:id/reviews` | ✗ | Get all reviews |
| POST | `/businesses/:id/reviews` | ✓ | Add review |
| PUT | `/reviews/:id` | ✓ | Update review |
| DELETE | `/reviews/:id` | ✓ | Delete review |
| PUT | `/reviews/:id/reply` | owner | Owner reply |
| PUT | `/reviews/:id/helpful` | ✓ | Mark helpful |

### Recommendations  `GET /api/recommendations`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/?lat=&lng=` | ✓ | AI-powered recommendations |

### Admin  `GET/PUT /api/admin/...`
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/stats` | admin | Dashboard stats |
| GET | `/users` | admin | All users |
| PUT | `/users/:id` | admin | Update user role |
| GET | `/businesses` | admin | All businesses |
| PUT | `/reviews/:id` | admin | Moderate review |

### ML Service  `http://localhost:8000`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommend?userId=&lat=&lng=` | Personalised recommendations |
| GET | `/similar/:businessId?lat=&lng=` | Similar businesses |
| GET | `/health` | Health check |

---

## 🔌 Connecting to the React Native App

In `LocalBiz/src/store/authStore.ts`, replace mock calls:
```ts
import axios from 'axios';
const API = axios.create({ baseURL: 'http://YOUR_IP:5000/api' });

login: async (email, password) => {
  const res = await API.post('/auth/login', { email, password });
  const { user, token } = res.data;
  await SecureStore.setItemAsync('token', token);
  set({ user, token, isAuthenticated: true });
}
```

In `LocalBiz/src/store/businessStore.ts`:
```ts
fetchBusinesses: async () => {
  const { userLocation } = get();
  const res = await API.get('/businesses/nearby', {
    params: { lat: userLocation.latitude, lng: userLocation.longitude, distance: 5 }
  });
  set({ businesses: res.data.data });
}
```

---

## 🔒 Security Features
- JWT authentication with expiry
- bcrypt password hashing (salt rounds: 10)
- Rate limiting (100 req/15min globally, 20 req/15min on auth)
- Helmet HTTP headers
- MongoDB query sanitisation (prevent NoSQL injection)
- Input validation with express-validator
- CORS configured
- Compression middleware

## 🌐 Deployment (Railway)
1. Push `LocalBiz-Backend` to GitHub
2. Create new Railway project → "Deploy from GitHub"
3. Add environment variables from `.env.example`
4. Railway auto-detects Node.js and deploys

Same process for `LocalBiz-ML` (Railway supports Python/Uvicorn).
