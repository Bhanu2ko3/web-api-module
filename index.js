const express = require('express');
const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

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

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
