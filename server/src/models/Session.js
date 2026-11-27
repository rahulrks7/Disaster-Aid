const mongoose = require('mongoose');

// Refresh tokens are never persisted.  A session contains only one-way hashes.
const sessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenFamily: { type: String, required: true, index: true },
  refreshTokenHash: { type: String, required: true },
  csrfTokenHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  lastActivityAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true, index: true },
  revokedAt: { type: Date, default: null },
  replacedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', default: null },
  userAgent: { type: String, default: '' },
  ipHash: { type: String, default: '' },
}, { versionKey: false });

// MongoDB removes expired sessions automatically; revoked records are retained
// briefly so refresh-token reuse can be detected.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
sessionSchema.index({ user: 1, tokenFamily: 1 });

module.exports = mongoose.model('Session', sessionSchema);
