const User = require('../models/User');
const Session = require('../models/Session');
const { verifyAccessToken } = require('../utils/authTokens');
const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Authentication required.' });
  try {
    const decoded = verifyAccessToken(header.slice(7));
    const user = await User.findById(decoded.sub);
    const session = await Session.findOne({ _id: decoded.sid, user: decoded.sub, revokedAt: null, expiresAt: { $gt: new Date() } });
    if (!user || !user.isActive || !session) return res.status(401).json({ success: false, message: 'Session is no longer valid.' });
    session.lastActivityAt = new Date();
    session.save().catch(() => {});
    req.user = user; req.authSessionId = decoded.sid; next();
  } catch (_) { return res.status(401).json({ success: false, message: 'Invalid or expired access token.' }); }
};
module.exports = { protect };
