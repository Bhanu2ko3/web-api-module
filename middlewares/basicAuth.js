module.exports = (req, res, next) => {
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
};
