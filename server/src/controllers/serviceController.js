const mongoose = require('mongoose');
const Service = require('../models/Service');
const Incident = require('../models/Incident');
const { sendSuccess } = require('../utils/apiResponse');

const getServices = async (req, res, next) => {
  try {
    const { environment, status, search } = req.query;
    const filter = {};

    if (environment && ['production', 'staging', 'development'].includes(environment)) {
      filter.environment = environment;
    }
    if (status && ['operational', 'degraded', 'down'].includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const services = await Service.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    const activeCounts = await Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$service', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    activeCounts.forEach((item) => {
      if (item._id) countMap[item._id.toString()] = item.count;
    });

    const enriched = services.map((svc) => ({
      ...svc,
      activeIncidentCount: countMap[svc._id.toString()] || 0,
    }));

    return sendSuccess(res, 200, 'Services retrieved successfully', { services: enriched });
  } catch (error) {
    next(error);
  }
};

const createService = async (req, res, next) => {
  try {
    const { name, description, environment, status, endpoint } = req.body;

    const existing = await Service.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A service with this name already exists',
      });
    }

    const service = await Service.create({
      name: name.trim(),
      description: description || '',
      environment: environment || 'production',
      status: status || 'operational',
      endpoint: endpoint || '',
      createdBy: req.user._id,
    });

    const populated = await Service.findById(service._id).populate('createdBy', 'name email role').lean();

    return sendSuccess(res, 201, 'Service created successfully', {
      service: { ...populated, activeIncidentCount: 0 },
    });
  } catch (error) {
    next(error);
  }
};

const getServiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid service ID' });
    }

    const service = await Service.findById(id).populate('createdBy', 'name email role').lean();
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const [activeIncidentCount, recentIncidents] = await Promise.all([
      Incident.countDocuments({ service: id, status: { $ne: 'resolved' } }),
      Incident.find({ service: id })
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    return sendSuccess(res, 200, 'Service retrieved successfully', {
      service: { ...service, activeIncidentCount },
      recentIncidents,
    });
  } catch (error) {
    next(error);
  }
};

const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid service ID' });
    }

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const { name, description, environment, status, endpoint } = req.body;

    if (name && name.trim().toLowerCase() !== service.name.toLowerCase()) {
      const duplicate = await Service.findOne({
        _id: { $ne: id },
        name: new RegExp(`^${name.trim()}$`, 'i'),
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: 'Another service with this name already exists',
        });
      }
      service.name = name.trim();
    }

    if (description !== undefined) service.description = description;
    if (environment !== undefined) service.environment = environment;
    if (status !== undefined) service.status = status;
    if (endpoint !== undefined) service.endpoint = endpoint;

    await service.save();

    const populated = await Service.findById(service._id).populate('createdBy', 'name email role').lean();
    const activeIncidentCount = await Incident.countDocuments({
      service: id,
      status: { $ne: 'resolved' },
    });

    return sendSuccess(res, 200, 'Service updated successfully', {
      service: { ...populated, activeIncidentCount },
    });
  } catch (error) {
    next(error);
  }
};

const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid service ID' });
    }

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const dependentCount = await Incident.countDocuments({ service: id });
    if (dependentCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete service because ${dependentCount} incident(s) reference it`,
      });
    }

    await service.deleteOne();
    return sendSuccess(res, 200, 'Service deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  createService,
  getServiceById,
  updateService,
  deleteService,
};
