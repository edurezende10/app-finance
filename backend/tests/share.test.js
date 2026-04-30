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

describe('Transaction sharing', () => {
  let user1Token, user2Token;
  let user1Id, user2Id;
  let groupId;
  let transactionId;

  beforeAll(async () => {
    await truncate();
    // register user1
    await request(app).post('/api/auth/register').send({ name: 'U1', email: 'u1@example.com', password: 'pass' });
    const loginRes1 = await request(app).post('/api/auth/login').send({ email: 'u1@example.com', password: 'pass' });
    user1Token = loginRes1.body.token;
    const profile1 = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${user1Token}`);
    user1Id = profile1.body.user.id;
    // register user2
    await request(app).post('/api/auth/register').send({ name: 'U2', email: 'u2@example.com', password: 'pass' });
    const loginRes2 = await request(app).post('/api/auth/login').send({ email: 'u2@example.com', password: 'pass' });
    user2Token = loginRes2.body.token;
    const profile2 = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${user2Token}`);
    user2Id = profile2.body.user.id;

    // create category for transaction
    const catRes = await request(app).post('/api/categories').set('Authorization', `Bearer ${user1Token}`).send({ name: 'Food', type: 'expense' });
    const catId = catRes.body.category.id;

    // create transaction by user1
    const trRes = await request(app).post('/api/transactions')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ amount: 50, description: 'Dinner', transactionType: 'expense', categoryId: catId, paymentMethodId: null, date: '2023-01-01' });
    transactionId = trRes.body.transaction.id;

    // create group and add User2 as member
    const grpRes = await request(app).post('/api/groups').set('Authorization', `Bearer ${user1Token}`).send({ name: 'Friends' });
    groupId = grpRes.body.group.id;
    await request(app).post(`/api/groups/${groupId}/members`).set('Authorization', `Bearer ${user1Token}`).send({ userId: user2Id, role: 'member' });
  });

  test('share transaction with individual user', async () => {
    const res = await request(app).post(`/api/transactions/${transactionId}/share`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ userIds: [user2Id] });
    expect(res.status).toBe(201);
    const participants = res.body.participants;
    expect(participants).toBeInstanceOf(Array);
    expect(participants.length).toBe(1);
    expect(Number(participants[0].amount_owed)).toBeCloseTo(50);
  });

  test('share transaction with group', async () => {
    const res = await request(app).post(`/api/transactions/${transactionId}/share`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ groupId });
    expect(res.status).toBe(201);
    const participants = res.body.participants;
    expect(participants).toBeInstanceOf(Array);
    expect(participants.length).toBe(2);
    participants.forEach(p => {
      expect(Number(p.amount_owed)).toBeCloseTo(25);
    });
  });
});