const express = require('express');
const cors = require('cors');
require('dotenv').config();
// Server restart trigger

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const { ensureSuperAdminExists } = require('./controllers/authController');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SportVerse AI API',
    database: 'MongoDB Atlas',
    timestamp: new Date().toISOString(),
  });
});

// Connect Database & Start Server
const startServer = async () => {
  const isConnected = await connectDB();
  if (isConnected) {
    await ensureSuperAdminExists();
  }

  app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`⚡ SportVerse AI Backend Running`);
    console.log(`🌐 Server URL: http://localhost:${PORT}`);
    console.log(`🗄️  Database: MongoDB Atlas`);
    console.log(`=================================`);
  });
};

startServer();
