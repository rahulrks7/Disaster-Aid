const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const accessSecret = () => {
  if (!process.env.JWT_ACCESS_SECRET) {
    if (process.env.NODE_ENV === 'production') throw new Error('JWT_ACCESS_SECRET must be configured');
    return process.env.JWT_SECRET || 'development-only-change-this-jwt-secret-minimum-32-characters';
  }
  return process.env.JWT_ACCESS_SECRET;
};
const refreshDays = Number(process.env.REFRESH_TOKEN_DAYS || 7);
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const randomToken = () => crypto.randomBytes(48).toString('base64url');
const createAccessToken = (user, sessionId) => jwt.sign(
  { sub: user._id.toString(), sid: sessionId }, accessSecret(),
  { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m', issuer: 'disasteraid', audience: 'disasteraid-api' }
);
const verifyAccessToken = (token) => jwt.verify(token, accessSecret(), { issuer: 'disasteraid', audience: 'disasteraid-api' });
const refreshExpiry = () => new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
const refreshCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.COOKIE_SAME_SITE || 'lax',
  path: '/api/v1/auth',
  maxAge: refreshDays * 24 * 60 * 60 * 1000,
  ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
});
const csrfCookieOptions = () => ({ ...refreshCookieOptions(), httpOnly: false });

module.exports = { hash, randomToken, createAccessToken, verifyAccessToken, refreshExpiry, refreshCookieOptions, csrfCookieOptions };
