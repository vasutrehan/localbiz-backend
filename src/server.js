require('dotenv').config();
require('colors');

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const path = require('path');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const authRoutes         = require('./routes/auth');
const businessRoutes     = require('./routes/businesses');
const reviewRoutes       = require('./routes/reviews');
const notificationRoutes = require('./routes/notifications');
const recommendRoutes    = require('./routes/recommendations');
const adminRoutes        = require('./routes/admin');

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.set('io', io);
io.on('connection', socket => {
  socket.on('join', userId => socket.join(`user_${userId}`));
});

// Wide-open CORS for local dev
app.use(cors({ origin: '*', credentials: true }));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(compression());
app.use(mongoSanitize());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

app.get('/health', (req, res) => res.json({
  success: true,
  message: 'LocalBiz API running',
  mongo: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected',
  time: new Date().toISOString(),
}));

app.use('/api/auth',            authRoutes);
app.use('/api/businesses',      businessRoutes);
app.use('/api/reviews',         reviewRoutes);
app.use('/api/notifications',   notificationRoutes);
app.use('/api/recommendations', recommendRoutes);
app.use('/api/admin',           adminRoutes);

app.use((req, res) => res.status(404).json({ success: false, error: `Route ${req.originalUrl} not found` }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nLocalBiz API on port ${PORT}`.yellow.bold);
  console.log(`Health: http://localhost:${PORT}/health`.cyan);
  console.log(`Test:   http://localhost:${PORT}/api/businesses/nearby?lat=28.4089&lng=77.3178&distance=10`.cyan);
});

process.on('unhandledRejection', err => {
  console.error(`Error: ${err.message}`.red);
  server.close(() => process.exit(1));
});
