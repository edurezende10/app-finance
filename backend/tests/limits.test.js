const request = require('supertest');
const app = require('../server');
const db = require('../config/database');

async function truncate() {
  await db.query('DELETE FROM transaction_participants');
  await db.query('DELETE FROM transactions');
  await db.query('DELETE FROM payment_methods');
  await db.query('DELETE FROM group_members');
  await db.query('DELETE FROM groups');
  await db.query('DELETE FROM limit_categories');
  await db.query('DELETE FROM categories');
  await db.query('DELETE FROM users');
}

describe('Limit functionality', () => {
  let userToken;
  let userId;
  let categoryId;
  let limitId;

  beforeAll(async () => {
    await truncate();
    // register user
    await request(app).post('/api/auth/register').send({ name: 'Alice', email: 'alice@example.com', password: 'password' });
    const loginRes = await request(app).post('/api/auth/login').send({ email: 'alice@example.com', password: 'password' });
    userToken = loginRes.body.token;
    const profileRes = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${userToken}`);
    userId = profileRes.body.user.id;

    // create category
    const catRes = await request(app).post('/api/categories').set('Authorization', `Bearer ${userToken}`).send({ name: 'Groceries', type: 'expense' });
    categoryId = catRes.body.category.id;

    // create limit
    const limitRes = await request(app).post('/api/limits').set('Authorization', `Bearer ${userToken}`).send({ categoryId, limitAmount: 100 });
    limitId = limitRes.body.limit.id;
  });

  test('GET limits returns created limit with defaults', async () => {
    const res = await request(app).get('/api/limits').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    const limits = res.body.limits;
    expect(limits).toBeInstanceOf(Array);
    const found = limits.find(l => l.id === limitId);
    expect(found).toBeDefined();
    expect(found.period).toBe('monthly');
    expect(found.notifyAt).toBe(80);
  });

  test('creating a transaction that reaches notify threshold logs message', async () => {
    const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    const res = await request(app).post('/api/transactions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ amount: 100, description: 'Shopping', transactionType: 'expense', categoryId, paymentMethodId: null, date: '2023-01-01' });
    expect(res.status).toBe(201);
    const transaction = res.body.transaction;
    expect(transaction).toBeDefined();
    const message = `User ${userId}: Category ${categoryId} exceeded 80% of limit (100). Spent so far: 100`; // approximate
    expect(consoleLog).toHaveBeenCalledWith(expect.stringContaining('exceeded'));
    consoleLog.mockRestore();
  });
});
