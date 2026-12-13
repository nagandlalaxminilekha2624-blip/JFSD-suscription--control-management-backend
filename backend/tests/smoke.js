// End-to-end check of the rules. Start the server first, then: npm test
require('dotenv').config();
const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
let failed = 0;

const call = async (method, path, body, token) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};
const check = (label, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`); if (!ok) failed++; };

(async () => {
  const id = Date.now();
  const signup = (role) => call('POST', '/api/auth/register', {
    name: `Test ${role}`, email: `${role}${id}@test.com`, password: 'secret123', role,
    adminKey: process.env.ADMIN_SECRET,
  });
  const admin = (await signup('ADMIN')).data.token;
  const user = (await signup('USER')).data.token;

  const plan = await call('POST', '/api/plans', { name: `Plan ${id}`, price: 199, durationDays: 30 }, admin);
  check('Admin creates plan', plan.status === 201);
  check('User cannot create plan (403)', (await call('POST', '/api/plans', {}, user)).status === 403);
  check('No token is rejected (401)', (await call('GET', '/api/plans')).status === 401);

  const body = { planId: plan.data.plan._id };
  const results = await Promise.all(Array.from({ length: 5 }, () => call('POST', '/api/subscriptions', body, user)));
  check('5 parallel requests: only 1 succeeds', results.filter((r) => r.status === 201).length === 1);
  check('Second subscription rejected (409)', (await call('POST', '/api/subscriptions', body, user)).status === 409);
  check('Admin sees all subscriptions', (await call('GET', '/api/subscriptions', null, admin)).status === 200);

  // Retire the test plan so it does not show up for real users
  await call('DELETE', `/api/plans/${body.planId}`, null, admin);
  process.exit(failed ? 1 : 0);
})();
