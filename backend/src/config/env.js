// Loads environment variables and stops the app early if a required one is missing
require('dotenv').config();

const required = ['MONGODB_URI', 'JWT_SECRET', 'ADMIN_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  adminSecret: process.env.ADMIN_SECRET,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
