const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./setup');

describe('Authentication API', () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  test('registers a new user with engineer role and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice DevOps',
      email: 'alice@cloudpulse.io',
      password: 'password123',
      confirmPassword: 'password123',
      role: 'admin', // must be ignored on public registration
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alice@cloudpulse.io');
    expect(res.body.data.user.role).toBe('engineer');
    expect(res.body.data.token).toBeDefined();
  });

  test('rejects duplicate email registration with 409', async () => {
    const payload = {
      name: 'Alice DevOps',
      email: 'alice@cloudpulse.io',
      password: 'password123',
      confirmPassword: 'password123',
    };

    await request(app).post('/api/auth/register').send(payload);
    const dupRes = await request(app).post('/api/auth/register').send(payload);

    expect(dupRes.statusCode).toBe(409);
    expect(dupRes.body.success).toBe(false);
  });

  test('logs in an existing user with valid credentials', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob SRE',
      email: 'bob@cloudpulse.io',
      password: 'password123',
      confirmPassword: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'bob@cloudpulse.io',
      password: 'password123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('bob@cloudpulse.io');
  });

  test('rejects invalid password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob SRE',
      email: 'bob@cloudpulse.io',
      password: 'password123',
      confirmPassword: 'password123',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'bob@cloudpulse.io',
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('rejects weak password without a number with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak Pass',
      email: 'weak@cloudpulse.io',
      password: 'onlyletters',
      confirmPassword: 'onlyletters',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('rejects unauthenticated access to protected /api/auth/me with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
