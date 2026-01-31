const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());  
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'SANGAM Backend API is running',
    timestamp: new Date().toISOString(),
  });
});

// ✅ ROUTES (THIS WAS THE MISSING PART)
app.use('/api/assets', require('./routes/assets'));
app.use('/api/events', require('./routes/events')); // 🔥 REQUIRED

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(3000, "0.0.0.0", () => {
  console.log(`🚀 Backend running on http://localhost:3000`);
});

module.exports = app; 


