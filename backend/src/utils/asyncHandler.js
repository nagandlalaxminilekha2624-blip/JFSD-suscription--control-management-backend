// Forwards errors from async controllers to the central error handler
module.exports = (fn) => (req, res, next) => fn(req, res, next).catch(next);
