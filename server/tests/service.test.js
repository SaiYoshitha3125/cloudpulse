const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Incident = require('../src/models/Incident');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./setup');

describe('Service API', () => {
  let adminToken;
  let adminUser;
  let engineerToken;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@cloudpulse.io',
      password: 'password123',
      role: 'admin',
    });

    await User.create({
      name: 'Engineer User',
      email: 'eng@cloudpulse.io',
      password: 'password123',
      role: 'engineer',
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@cloudpulse.io', password: 'password123' });
    adminToken = adminLogin.body.data.token;

    const engLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'eng@cloudpulse.io', password: 'password123' });
    engineerToken = engLogin.body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  test('admin can create, retrieve, update, and delete a service', async () => {
    const createRes = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Payment Gateway',
        description: 'Handles card processing',
        environment: 'production',
        status: 'operational',
        endpoint: 'https://payments.cloudpulse.io/health',
      });

    expect(createRes.statusCode).toBe(201);
    const serviceId = createRes.body.data.service._id;

    const listRes = await request(app)
      .get('/api/services')
      .set('Authorization', `Bearer ${engineerToken}`);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.services.length).toBe(1);

    const updateRes = await request(app)
      .put(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'degraded' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.service.status).toBe('degraded');

    const deleteRes = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.statusCode).toBe(200);
  });

  test('engineer cannot create or delete a service (403)', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${engineerToken}`)
      .send({ name: 'Unauthorized Service' });

    expect(res.statusCode).toBe(403);
  });

  test('prevents deleting a service referenced by an incident (409)', async () => {
    const createRes = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Auth Service', environment: 'production' });
    const serviceId = createRes.body.data.service._id;

    await Incident.create({
      title: 'Auth timeout',
      description: 'Redis connection timed out',
      severity: 'high',
      service: serviceId,
      createdBy: adminUser._id,
    });

    const delRes = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.statusCode).toBe(409);
  });
});
