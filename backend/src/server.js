const { port } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const User = require('./models/User');
const Plan = require('./models/Plan');
const Subscription = require('./models/Subscription');

(async () => {
  try {
    await connectDB();
    // Make sure unique indexes exist before accepting any request
    await Promise.all([User.init(), Plan.init(), Subscription.init()]);
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
})();
