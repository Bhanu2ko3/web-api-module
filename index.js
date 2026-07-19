require('dotenv').config();
const express = require('express');
const { connectDB } = require('./db');
const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

const validationMiddleware = require('./middlewares/validation');
app.use(validationMiddleware);

const authRouter = require('./routes/auth');
const provincesRouter = require('./routes/provinces');
const districtsRouter = require('./routes/districts');
const stationsRouter = require('./routes/stations');
const vehiclesRouter = require('./routes/vehicles');

app.get('/', (req, res) => {
  res.json({ status: 'ok', session: 'NB6007CEM s2' });
});

app.use('/auth', authRouter);
app.use('/provinces', provincesRouter);
app.use('/districts', districtsRouter);
app.use('/stations', stationsRouter);
app.use('/vehicles', vehiclesRouter);

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}).catch(err => {
  console.error("Database connection failed:", err);
  process.exit(1);
});
