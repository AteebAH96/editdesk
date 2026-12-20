const mongoose = require('mongoose');

// Persistent failed-login tracking for account lockout. Stored in MongoDB
// (not process memory) so the limit holds across Vercel serverless
// instances, which each have their own memory. One document per email —
// recorded whether or not the account exists, so lockout behaviour never
// reveals whether an email is registered. `expiresAt` carries a TTL index
// so stale records delete themselves; a lock therefore always auto-expires.
const loginAttemptSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    ip: { type: String, default: '' },
    failedCount: { type: Number, default: 0 },
    lastFailedAt: { type: Date, default: null },
    lockedUntil: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

loginAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('LoginAttempt', loginAttemptSchema);
