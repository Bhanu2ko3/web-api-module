module.exports = (req, res, next) => {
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
};
