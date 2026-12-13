const express = require('express');
const cors = require('cors');
const { clientUrl } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => res.json({ success: true, message: 'Subscription API running' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/plans', require('./routes/planRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));

app.use(notFound);
app.use(errorHandler);
module.exports = app;
