const request = require('supertest');
const app = require('../server');
const db = require('../config/database');

beforeAll(async () => {
  await db.query('DELETE FROM users');
});

test('register user', async () => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test', email: 'test@example.com', password: 'pass123' });
  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('token');
});

test('login user', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@example.com', password: 'pass123' });
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('token');
});
