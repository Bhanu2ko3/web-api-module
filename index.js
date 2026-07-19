require('dotenv').config();
const express = require('express');
const { connectDB } = require('./db');
const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

const validationMiddleware = require('./middlewares/validation');
const basicAuthMiddleware = require('./middlewares/basicAuth');

app.use(validationMiddleware);
app.use(basicAuthMiddleware);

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
