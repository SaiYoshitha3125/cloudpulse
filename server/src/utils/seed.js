require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Incident.deleteMany({}),
    Comment.deleteMany({}),
    Activity.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@cloudpulse.io',
    password: 'password123',
    role: 'admin',
  });

  const eng1 = await User.create({
    name: 'Marcus Chen',
    email: 'marcus@cloudpulse.io',
    password: 'password123',
    role: 'engineer',
  });

  const eng2 = await User.create({
    name: 'Priya Nair',
    email: 'priya@cloudpulse.io',
    password: 'password123',
    role: 'engineer',
  });

  const services = await Service.insertMany([
    {
      name: 'Auth Gateway API',
      description: 'Handles JWT issuance, OAuth callbacks, and session validation.',
      environment: 'production',
      status: 'operational',
      endpoint: 'https://auth.cloudpulse.io/health',
      createdBy: admin._id,
    },
    {
      name: 'Billing & Webhooks',
      description: 'Processes subscription invoices and payment provider webhooks.',
      environment: 'production',
      status: 'degraded',
      endpoint: 'https://billing.cloudpulse.io/health',
      createdBy: admin._id,
    },
    {
      name: 'Telemetry Ingestor',
      description: 'Streams high-volume logs and metrics into time-series storage.',
      environment: 'production',
      status: 'operational',
      endpoint: 'https://ingest.cloudpulse.io/health',
      createdBy: admin._id,
    },
    {
      name: 'Staging Notification Worker',
      description: 'Asynchronous email and webhook dispatcher in staging.',
      environment: 'staging',
      status: 'down',
      endpoint: 'https://staging-notify.cloudpulse.io/health',
      createdBy: admin._id,
    },
  ]);

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const inc1 = await Incident.create({
    title: 'Elevated 502 Bad Gateway rate on Billing Webhooks',
    description: 'Webhook consumer pool exhausted during peak invoice batch processing.',
    severity: 'critical',
    status: 'investigating',
    service: services[1]._id,
    assignedTo: eng1._id,
    createdBy: admin._id,
    createdAt: new Date(now - 1 * dayMs),
  });

  const inc2 = await Incident.create({
    title: 'Staging Notification Worker Redis connection refused',
    description: 'Worker pods failing readiness probes after Redis TLS rotation.',
    severity: 'high',
    status: 'open',
    service: services[3]._id,
    assignedTo: eng2._id,
    createdBy: eng1._id,
    createdAt: new Date(now - 2 * dayMs),
  });

  const inc3 = await Incident.create({
    title: 'Intermittent latency spike on Auth token refresh',
    description: 'p99 latency rose to 1.8s due to missing index on refresh tokens.',
    severity: 'medium',
    status: 'resolved',
    service: services[0]._id,
    assignedTo: eng1._id,
    createdBy: admin._id,
    createdAt: new Date(now - 5 * dayMs),
    resolvedAt: new Date(now - 4 * dayMs),
  });

  await Activity.insertMany([
    {
      incident: inc1._id,
      user: admin._id,
      eventType: 'created',
      description: 'Incident created with critical severity for Billing & Webhooks',
    },
    {
      incident: inc1._id,
      user: admin._id,
      eventType: 'assigned',
      description: `Assigned to ${eng1.name}`,
    },
    {
      incident: inc1._id,
      user: eng1._id,
      eventType: 'status_changed',
      description: 'Status changed from open to investigating',
    },
    {
      incident: inc2._id,
      user: eng1._id,
      eventType: 'created',
      description: 'Incident created with high severity for Staging Notification Worker',
    },
    {
      incident: inc3._id,
      user: admin._id,
      eventType: 'resolved',
      description: 'Incident marked as resolved (from investigating)',
    },
  ]);

  await Comment.create({
    incident: inc1._id,
    user: eng1._id,
    message: 'Scaling worker replicas from 4 to 8 and inspecting dead-letter queue depth.',
  });

  await Notification.create({
    recipient: eng1._id,
    incident: inc1._id,
    type: 'incident_assigned',
    message: `You were assigned to incident "${inc1.title}"`,
  });

  console.log('Seed complete!');
  console.log('Demo accounts:');
  console.log('  Admin:    admin@cloudpulse.io / password123');
  console.log('  Engineer: marcus@cloudpulse.io / password123');
  console.log('  Engineer: priya@cloudpulse.io / password123');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
