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

describe('Limit integration: cumulative expense trigger', () => {
  let token;
  let userId;
  let catId;
  let limitId;

  beforeAll(async () => {
    await truncate();
    // register & login user
    await request(app).post('/api/auth/register').send({ name: 'Integr', email: 'integr@example.com', password: 'pass' });
    const loginRes = await request(app).post('/api/auth/login').send({ email: 'integr@example.com', password: 'pass' });
    token = loginRes.body.token;
    const profile = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${token}`);
    userId = profile.body.user.id;

    // create category
    const catRes = await request(app).post('/api/categories').set('Authorization', `Bearer ${token}`).send({ name: 'Dining', type: 'expense' });
    catId = catRes.body.category.id;

    // create limit
    const limitRes = await request(app).post('/api/limits').set('Authorization', `Bearer ${token}`).send({ categoryId: catId, limitAmount: 100 });
    limitId = limitRes.body.limit.id;

    // first transaction below threshold
    await request(app).post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50, description: 'First', transactionType: 'expense', categoryId: catId, paymentMethodId: null, date: '2023-02-01' });
  });

  test('second transaction triggers notification after exceeding 80% threshold', async () => {
    const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});

    const res = await request(app).post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 40, description: 'Second', transactionType: 'expense', categoryId: catId, paymentMethodId: null, date: '2023-02-02' });

    expect(res.status).toBe(201);
    expect(consoleLog).toHaveBeenCalled();
    const msg = consoleLog.mock.calls[0][0];
    expect(msg).toContain('exceeded');
    expect(msg).toContain('90'); // cumulative total
    consoleLog.mockRestore();
  });
});