const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Service = require('../src/models/Service');
const Incident = require('../src/models/Incident');
const { connectTestDB, clearTestDB, disconnectTestDB } = require('./setup');

describe('Dashboard API', () => {
  let token;

  beforeAll(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@cloudpulse.io',
      password: 'password123',
      role: 'admin',
    });

    token = (
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@cloudpulse.io', password: 'password123' })
    ).body.data.token;

    const svc1 = await Service.create({
      name: 'API Gateway',
      environment: 'production',
      status: 'operational',
      createdBy: admin._id,
    });
    const svc2 = await Service.create({
      name: 'Billing Worker',
      environment: 'production',
      status: 'degraded',
      createdBy: admin._id,
    });

    await Incident.create([
      {
        title: 'Gateway 502 spike',
        description: 'Upstream timeout',
        severity: 'critical',
        status: 'open',
        service: svc1._id,
        createdBy: admin._id,
      },
      {
        title: 'Webhook retry delay',
        description: 'Queue backlog',
        severity: 'medium',
        status: 'resolved',
        resolvedAt: new Date(),
        service: svc2._id,
        createdBy: admin._id,
      },
    ]);
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  test('retrieves dynamic dashboard statistics', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    const { stats } = res.body.data;
    expect(stats.totalIncidents).toBe(2);
    expect(stats.openIncidents).toBe(1);
    expect(stats.criticalIncidents).toBe(1);
    expect(stats.resolvedIncidents).toBe(1);
    expect(stats.operationalServices).toBe(1);
    expect(stats.degradedServices).toBe(1);
  });

  test('retrieves analytics aggregations and recent incidents', async () => {
    const [analyticsRes, recentRes] = await Promise.all([
      request(app)
        .get('/api/dashboard/analytics?days=7')
        .set('Authorization', `Bearer ${token}`),
      request(app)
        .get('/api/dashboard/recent-incidents?limit=5')
        .set('Authorization', `Bearer ${token}`),
    ]);

    expect(analyticsRes.statusCode).toBe(200);
    expect(analyticsRes.body.data.trends.length).toBe(7);
    expect(analyticsRes.body.data.bySeverity.find((s) => s.key === 'critical').value).toBe(1);
    expect(analyticsRes.body.data.serviceHealth.length).toBe(2);

    expect(recentRes.statusCode).toBe(200);
    expect(recentRes.body.data.incidents.length).toBe(2);
  });
});
