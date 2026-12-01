import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const TOKEN_VERSION = 2;

export function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.replace('Bearer ', '').trim();
    if (!token) {
      return res.status(401).json({ error: 'Sign in required.' });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (decoded.v !== TOKEN_VERSION) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Sign in required.' });
  }
}

export default auth;

