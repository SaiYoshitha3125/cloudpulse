const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Service = require('../src/models/Service');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./setup');

describe('Incident API', () => {
  let adminToken;
  let eng1Token;
  let eng2Token;
  let eng1User;
  let serviceDoc;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@cloudpulse.io',
      password: 'password123',
      role: 'admin',
    });

    eng1User = await User.create({
      name: 'Engineer One',
      email: 'eng1@cloudpulse.io',
      password: 'password123',
      role: 'engineer',
    });

    await User.create({
      name: 'Engineer Two',
      email: 'eng2@cloudpulse.io',
      password: 'password123',
      role: 'engineer',
    });

    serviceDoc = await Service.create({
      name: 'Core API',
      environment: 'production',
      status: 'operational',
      createdBy: adminUser._id,
    });

    adminToken = (
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@cloudpulse.io', password: 'password123' })
    ).body.data.token;

    eng1Token = (
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'eng1@cloudpulse.io', password: 'password123' })
    ).body.data.token;

    eng2Token = (
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'eng2@cloudpulse.io', password: 'password123' })
    ).body.data.token;
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  test('creates, retrieves, updates, assigns, and resolves an incident with activity logs', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${eng1Token}`)
      .send({
        title: 'Database connection pool exhausted',
        description: 'Max connections reached on primary cluster',
        severity: 'critical',
        service: serviceDoc._id,
      });

    expect(createRes.statusCode).toBe(201);
    const incidentId = createRes.body.data.incident._id;
    expect(createRes.body.data.incident.status).toBe('open');

    const listRes = await request(app)
      .get('/api/incidents?severity=critical')
      .set('Authorization', `Bearer ${eng1Token}`);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.incidents.length).toBe(1);

    const assignRes = await request(app)
      .patch(`/api/incidents/${incidentId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignedTo: eng1User._id });
    expect(assignRes.statusCode).toBe(200);
    expect(assignRes.body.data.incident.assignedTo.email).toBe('eng1@cloudpulse.io');

    const resolveRes = await request(app)
      .patch(`/api/incidents/${incidentId}/status`)
      .set('Authorization', `Bearer ${eng1Token}`)
      .send({ status: 'resolved' });
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.body.data.incident.resolvedAt).toBeTruthy();

    const detailRes = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${eng1Token}`);
    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.body.data.activities.length).toBe(3);
  });

  test('rejects invalid incident payload with 400', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${eng1Token}`)
      .send({
        title: '',
        severity: 'invalid_severity',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('rejects unauthorized incident modification by unrelated engineer (403)', async () => {
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${eng1Token}`)
      .send({
        title: 'Memory spike on worker',
        description: 'OOM killer triggered',
        severity: 'high',
        service: serviceDoc._id,
      });
    const incidentId = createRes.body.data.incident._id;

    const unauthUpdate = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${eng2Token}`)
      .send({ title: 'Hijacked title' });

    expect(unauthUpdate.statusCode).toBe(403);
  });
});
