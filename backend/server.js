const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectToDatabase, getIsFallbackMode } = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const positionRoutes = require('./routes/positionRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`[Request] ${req.method} ${req.url} - Body:`, req.body);
  next();
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/positions', positionRoutes);
app.use('/api/reports', reportRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date(), fallbackMode: getIsFallbackMode() });
});

// Start database and server
async function startServer() {
  await connectToDatabase();
  try {
    const fallback = getIsFallbackMode();
    console.log(`\x1b[33m[Database Mode] fallbackMode=${fallback}\x1b[0m`);
  } catch (e) {
    console.error('[Database Mode] could not determine fallback status', e.message);
  }
  app.listen(PORT, () => {
    console.log(`\x1b[36m[Server] HRMS backend running on http://localhost:${PORT}\x1b[0m`);
  });
}

startServer();
