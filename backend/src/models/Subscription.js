const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    // Snapshot: later plan edits must not change what the user bought
    planName: { type: String, required: true },
    price: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['ACTIVE', 'EXPIRED', 'CANCELLED'], default: 'ACTIVE' },
  },
  { timestamps: true }
);

/*
 * CRITICAL BUSINESS RULE: one ACTIVE subscription per user.
 * A partial unique index makes MongoDB itself reject a second ACTIVE record,
 * even when two requests arrive at the same moment.
 */
subscriptionSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { status: 'ACTIVE' } });

// Marks past-due subscriptions as EXPIRED so the user can subscribe again
subscriptionSchema.statics.expireOld = function (filter = {}) {
  return this.updateMany({ ...filter, status: 'ACTIVE', endDate: { $lte: new Date() } }, { status: 'EXPIRED' });
};

module.exports = mongoose.model('Subscription', subscriptionSchema);
