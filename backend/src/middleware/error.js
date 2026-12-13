// One place that turns every error into a clean JSON response
exports.notFound = (req, res) => res.status(404).json({ success: false, message: 'Route not found' });

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === 'ValidationError') status = 400;
  if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  if (err.code === 11000) { status = 409; message = 'Duplicate value: record already exists'; }
  if (status === 500) { console.error(err); message = 'Internal server error'; }

  res.status(status).json({ success: false, message });
};
