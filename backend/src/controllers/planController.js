const Plan = require('../models/Plan');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Only these fields may be set by the client
const pick = (body = {}) =>
  Object.fromEntries(
    ['name', 'description', 'price', 'durationDays', 'isActive']
      .filter((k) => body[k] !== undefined)
      .map((k) => [k, body[k]])
  );

exports.createPlan = asyncHandler(async (req, res) => {
  const plan = await Plan.create({ ...pick(req.body), createdBy: req.user._id });
  res.status(201).json({ success: true, plan });
});

// USER sees only available plans; ADMIN sees all
exports.getPlans = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { isActive: true };
  const plans = await Plan.find(filter).sort({ price: 1 });
  res.json({ success: true, count: plans.length, plans });
});

exports.updatePlan = asyncHandler(async (req, res) => {
  const plan = await Plan.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!plan) throw new ApiError(404, 'Plan not found');
  res.json({ success: true, plan });
});

// Soft delete keeps existing subscription history valid
exports.deletePlan = asyncHandler(async (req, res) => {
  const plan = await Plan.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!plan) throw new ApiError(404, 'Plan not found');
  res.json({ success: true, message: 'Plan deactivated', plan });
});
