require('dotenv').config();
const express = require('express');
const { connectDB } = require('./db');
const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

// Accept & Content-Type validation middleware
app.use((req, res, next) => {
  if (req.get('Accept') && !req.accepts('json')) {
    return res.status(406).json({ error: 'Not Acceptable: Accept header must support application/json' });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    const contentType = req.get('Content-Type');
    if (!contentType || !req.is('json')) {
      return res.status(415).json({ error: 'Unsupported Media Type: Content-Type must be application/json' });
    }
  }
  
  next();
});

// Basic Auth middleware for GET routes
app.use((req, res, next) => {
  if (req.method === 'GET') {
    const authHeader = req.get('Authorization');
    if (!authHeader) {
      res.set('WWW-Authenticate', 'Basic realm="Police API"');
      return res.status(401).json({ error: 'Unauthorized: Basic authentication required' });
    }

    const match = authHeader.match(/^basic\s+(\S+)/i);
    if (!match) {
      res.set('WWW-Authenticate', 'Basic realm="Police API"');
      return res.status(401).json({ error: 'Unauthorized: Invalid authentication format' });
    }

    const credentials = Buffer.from(match[1], 'base64').toString('utf8');
    const parts = credentials.split(':');
    const username = parts[0];
    const password = parts.slice(1).join(':');

    if (username !== process.env.API_USERNAME || password !== process.env.API_PASSWORD) {
      return res.status(403).json({ error: 'Forbidden: Access denied' });
    }
  }
  next();
});

// Import routes
const provincesRouter = require('./routes/provinces');
const districtsRouter = require('./routes/districts');
const stationsRouter = require('./routes/stations');
const vehiclesRouter = require('./routes/vehicles');

// Root endpoint
app.get('/', (req, res) => {
  res.json({ status: 'ok', session: 'NB6007CEM s2' });
});

// Register routers
app.use('/provinces', provincesRouter);
app.use('/districts', districtsRouter);
app.use('/stations', stationsRouter);
app.use('/vehicles', vehiclesRouter);

// Connect database and start server
connectDB().then(() => {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}).catch(err => {
  console.error("Database connection failed:", err);
  process.exit(1);
});
