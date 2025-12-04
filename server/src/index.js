// Import config FIRST to load environment variables
import './config.js';

import express from 'express';
import cors from 'cors';

// Import routes (these will now have access to env vars)
import environmentRoutes from './routes/environment.js';
import llmRoutes from './routes/llm.js';
import userRoutes from './routes/user.js';
import checklistRoutes from './routes/checklist.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/environment', environmentRoutes);
app.use('/api/llm', llmRoutes);
app.use('/api/user', userRoutes);
app.use('/api/checklist', checklistRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ 
    error: 'Internal server error', 
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌍 GeoHelp server running on http://localhost:${PORT}`);
  console.log(`📊 Environment data: http://localhost:${PORT}/api/environment?lat=12.97&lon=77.59`);
});
