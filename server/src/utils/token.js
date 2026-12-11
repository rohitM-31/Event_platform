import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/** role is "org" or "admin" */
export function signToken(id, role) {
  return jwt.sign({ id: String(id), role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
