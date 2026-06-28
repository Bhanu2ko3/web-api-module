const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({ status: 'ok', session: 'NB6007CEM s2' });
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
