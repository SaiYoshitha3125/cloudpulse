const Incident = require('../models/Incident');
const Service = require('../models/Service');
const { sendSuccess } = require('../utils/apiResponse');

const getDateFilter = (daysParam) => {
  if (!daysParam || daysParam === 'all') return {};
  const days = parseInt(daysParam, 10);
  if (Number.isNaN(days) || days <= 0) return {};
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return { createdAt: { $gte: start } };
};

const getStats = async (req, res, next) => {
  try {
    const dateFilter = getDateFilter(req.query.days);

    const [
      totalIncidents,
      openIncidents,
      investigatingIncidents,
      criticalIncidents,
      resolvedIncidents,
      operationalServices,
      degradedServices,
      downServices,
      totalServices,
    ] = await Promise.all([
      Incident.countDocuments(dateFilter),
      Incident.countDocuments({ ...dateFilter, status: 'open' }),
      Incident.countDocuments({ ...dateFilter, status: 'investigating' }),
      Incident.countDocuments({ ...dateFilter, severity: 'critical' }),
      Incident.countDocuments({ ...dateFilter, status: 'resolved' }),
      Service.countDocuments({ status: 'operational' }),
      Service.countDocuments({ status: 'degraded' }),
      Service.countDocuments({ status: 'down' }),
      Service.countDocuments(),
    ]);

    return sendSuccess(res, 200, 'Dashboard statistics retrieved', {
      stats: {
        totalIncidents,
        openIncidents,
        investigatingIncidents,
        activeIncidents: openIncidents + investigatingIncidents,
        criticalIncidents,
        resolvedIncidents,
        operationalServices,
        degradedServices,
        downServices,
        totalServices,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, parseInt(req.query.days, 10) || 14));
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (days - 1));

    const dateFilter = { createdAt: { $gte: startDate } };

    const [trendRaw, severityRaw, statusRaw, services, activeByService] = await Promise.all([
      Incident.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
            },
            unresolved: {
              $sum: { $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Incident.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
      Incident.aggregate([
        { $match: dateFilter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Service.find().sort({ name: 1 }).lean(),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$service', count: { $sum: 1 } } },
      ]),
    ]);

    // Build continuous daily date series
    const trendMap = {};
    trendRaw.forEach((item) => {
      trendMap[item._id] = item;
    });

    const trends = [];
    for (let i = 0; i < days; i += 1) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const isoDate = d.toISOString().slice(0, 10);
      const entry = trendMap[isoDate];
      trends.push({
        date: isoDate,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total: entry ? entry.total : 0,
        resolved: entry ? entry.resolved : 0,
        unresolved: entry ? entry.unresolved : 0,
      });
    }

    const severityOrder = ['critical', 'high', 'medium', 'low'];
    const severityMap = {};
    severityRaw.forEach((s) => {
      severityMap[s._id] = s.count;
    });
    const bySeverity = severityOrder.map((sev) => ({
      name: sev.charAt(0).toUpperCase() + sev.slice(1),
      key: sev,
      value: severityMap[sev] || 0,
    }));

    const statusOrder = ['open', 'investigating', 'resolved'];
    const statusMap = {};
    statusRaw.forEach((s) => {
      statusMap[s._id] = s.count;
    });
    const byStatus = statusOrder.map((st) => ({
      name: st.charAt(0).toUpperCase() + st.slice(1),
      key: st,
      value: statusMap[st] || 0,
    }));

    const activeServiceMap = {};
    activeByService.forEach((item) => {
      if (item._id) activeServiceMap[item._id.toString()] = item.count;
    });

    const serviceHealth = services.map((svc) => ({
      _id: svc._id,
      name: svc.name,
      environment: svc.environment,
      status: svc.status,
      activeIncidents: activeServiceMap[svc._id.toString()] || 0,
      updatedAt: svc.updatedAt,
    }));

    return sendSuccess(res, 200, 'Dashboard analytics retrieved', {
      trends,
      bySeverity,
      byStatus,
      serviceHealth,
    });
  } catch (error) {
    next(error);
  }
};

const getRecentIncidents = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));

    const incidents = await Incident.find()
      .populate('service', 'name environment status')
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return sendSuccess(res, 200, 'Recent incidents retrieved', { incidents });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getAnalytics, getRecentIncidents };
