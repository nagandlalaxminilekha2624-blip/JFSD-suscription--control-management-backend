const mongoose = require('mongoose');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const ALREADY = 'You already have an active subscription';

exports.subscribe = asyncHandler(async (req, res) => {
  const { planId } = req.body || {};
  if (!mongoose.isValidObjectId(planId)) throw new ApiError(400, 'Valid planId is required');

  const plan = await Plan.findOne({ _id: planId, isActive: true });
  if (!plan) throw new ApiError(404, 'Plan not available');

  await Subscription.expireOld({ user: req.user._id });

  // Check 1: friendly message for the normal case
  if (await Subscription.exists({ user: req.user._id, status: 'ACTIVE' })) throw new ApiError(409, ALREADY);

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  try {
    const subscription = await Subscription.create({
      user: req.user._id, plan: plan._id, planName: plan.name, price: plan.price, startDate, endDate,
    });
    res.status(201).json({ success: true, subscription });
  } catch (err) {
    // Check 2: the unique index caught a simultaneous request
    if (err.code === 11000) throw new ApiError(409, ALREADY);
    throw err;
  }
});

exports.myStatus = asyncHandler(async (req, res) => {
  await Subscription.expireOld({ user: req.user._id });
  const history = await Subscription.find({ user: req.user._id }).sort({ createdAt: -1 });
  const active = history.find((s) => s.status === 'ACTIVE') || null;
  res.json({ success: true, hasActiveSubscription: Boolean(active), active, history });
});

exports.cancelMine = asyncHandler(async (req, res) => {
  await Subscription.expireOld({ user: req.user._id });
  const subscription = await Subscription.findOneAndUpdate(
    { user: req.user._id, status: 'ACTIVE' }, { status: 'CANCELLED' }, { new: true }
  );
  if (!subscription) throw new ApiError(404, 'No active subscription');
  res.json({ success: true, subscription });
});

// ADMIN: all subscriptions, optional ?status=ACTIVE
exports.getAll = asyncHandler(async (req, res) => {
  await Subscription.expireOld();
  const { status } = req.query;
  const filter = ['ACTIVE', 'EXPIRED', 'CANCELLED'].includes(status) ? { status } : {};
  const subscriptions = await Subscription.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, count: subscriptions.length, subscriptions });
});
