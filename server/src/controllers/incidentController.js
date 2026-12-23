const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const Service = require('../models/Service');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Activity = require('../models/Activity');
const { sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');

const populateIncidentQuery = (query) =>
  query
    .populate('service', 'name environment status')
    .populate('assignedTo', 'name email role avatar')
    .populate('createdBy', 'name email role avatar');

const canModifyIncident = (user, incident) => {
  if (user.role === 'admin') return true;
  const userId = user._id.toString();
  const isCreator = incident.createdBy && incident.createdBy.toString() === userId;
  const isAssignee = incident.assignedTo && incident.assignedTo.toString() === userId;
  return isCreator || isAssignee;
};

const getIncidents = async (req, res, next) => {
  try {
    const {
      search,
      severity,
      status,
      service,
      assignedTo,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }
    if (severity && ['critical', 'high', 'medium', 'low'].includes(severity)) {
      filter.severity = severity;
    }
    if (status && ['open', 'investigating', 'resolved'].includes(status)) {
      filter.status = status;
    }
    if (service && mongoose.Types.ObjectId.isValid(service)) {
      filter.service = service;
    }
    if (assignedTo) {
      if (assignedTo === 'unassigned') {
        filter.assignedTo = null;
      } else if (mongoose.Types.ObjectId.isValid(assignedTo)) {
        filter.assignedTo = assignedTo;
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;
    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const [incidents, total] = await Promise.all([
      populateIncidentQuery(Incident.find(filter).sort(sortOption).skip(skip).limit(limitNum)).lean(),
      Incident.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Incidents retrieved successfully', {
      incidents,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const { title, description, severity, service, assignedTo } = req.body;

    const serviceDoc = await Service.findById(service);
    if (!serviceDoc) {
      return res.status(404).json({ success: false, message: 'Referenced service not found' });
    }

    let assigneeDoc = null;
    if (assignedTo) {
      assigneeDoc = await User.findById(assignedTo);
      if (!assigneeDoc) {
        return res.status(404).json({ success: false, message: 'Assigned engineer not found' });
      }
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      severity,
      status: 'open',
      service: serviceDoc._id,
      assignedTo: assigneeDoc ? assigneeDoc._id : null,
      createdBy: req.user._id,
    });

    await Activity.create({
      incident: incident._id,
      user: req.user._id,
      eventType: 'created',
      description: `Incident created with ${severity} severity for ${serviceDoc.name}`,
    });

    if (assigneeDoc) {
      await Activity.create({
        incident: incident._id,
        user: req.user._id,
        eventType: 'assigned',
        description: `Assigned to ${assigneeDoc.name}`,
      });
      if (assigneeDoc._id.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: assigneeDoc._id,
          incident: incident._id,
          type: 'incident_assigned',
          message: `You were assigned to incident "${incident.title}"`,
        });
      }
    }

    const populated = await populateIncidentQuery(Incident.findById(incident._id)).lean();

    return sendSuccess(res, 201, 'Incident created successfully', { incident: populated });
  } catch (error) {
    next(error);
  }
};

const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await populateIncidentQuery(Incident.findById(id)).lean();
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    const [activities, comments] = await Promise.all([
      Activity.find({ incident: id })
        .populate('user', 'name email role avatar')
        .sort({ createdAt: 1 })
        .lean(),
      Comment.find({ incident: id })
        .populate('user', 'name email role avatar')
        .sort({ createdAt: 1 })
        .lean(),
    ]);

    return sendSuccess(res, 200, 'Incident retrieved successfully', {
      incident,
      activities,
      comments,
    });
  } catch (error) {
    next(error);
  }
};

const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    if (!canModifyIncident(req.user, incident)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this incident',
      });
    }

    const { title, description, severity, status, service, assignedTo } = req.body;
    const activitiesToCreate = [];

    if (service !== undefined && service.toString() !== incident.service.toString()) {
      const serviceDoc = await Service.findById(service);
      if (!serviceDoc) {
        return res.status(404).json({ success: false, message: 'Referenced service not found' });
      }
      incident.service = serviceDoc._id;
    }

    if (title !== undefined) incident.title = title.trim();
    if (description !== undefined) incident.description = description.trim();

    if (severity !== undefined && severity !== incident.severity) {
      const prevSeverity = incident.severity;
      incident.severity = severity;
      activitiesToCreate.push({
        incident: incident._id,
        user: req.user._id,
        eventType: 'severity_changed',
        description: `Severity changed from ${prevSeverity} to ${severity}`,
      });
      if (incident.assignedTo && incident.assignedTo.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: incident.assignedTo,
          incident: incident._id,
          type: 'severity_changed',
          message: `Severity for "${incident.title}" changed to ${severity}`,
        });
      }
    }

    if (status !== undefined && status !== incident.status) {
      const prevStatus = incident.status;
      incident.status = status;
      if (status === 'resolved') {
        incident.resolvedAt = new Date();
        activitiesToCreate.push({
          incident: incident._id,
          user: req.user._id,
          eventType: 'resolved',
          description: `Incident marked as resolved (from ${prevStatus})`,
        });
        if (incident.createdBy && incident.createdBy.toString() !== req.user._id.toString()) {
          await createNotification({
            recipient: incident.createdBy,
            incident: incident._id,
            type: 'incident_resolved',
            message: `Incident "${incident.title}" has been resolved`,
          });
        }
      } else {
        if (prevStatus === 'resolved') {
          incident.resolvedAt = null;
        }
        activitiesToCreate.push({
          incident: incident._id,
          user: req.user._id,
          eventType: 'status_changed',
          description: `Status changed from ${prevStatus} to ${status}`,
        });
      }
    }

    if (assignedTo !== undefined) {
      const prevAssignee = incident.assignedTo ? incident.assignedTo.toString() : null;
      const nextAssignee = assignedTo ? assignedTo.toString() : null;

      if (prevAssignee !== nextAssignee) {
        if (req.user.role !== 'admin') {
          return res.status(403).json({
            success: false,
            message: 'Only admins can reassign incidents',
          });
        }
        if (nextAssignee) {
          const assigneeDoc = await User.findById(nextAssignee);
          if (!assigneeDoc) {
            return res.status(404).json({ success: false, message: 'Assigned engineer not found' });
          }
          incident.assignedTo = assigneeDoc._id;
          activitiesToCreate.push({
            incident: incident._id,
            user: req.user._id,
            eventType: 'assigned',
            description: `Assigned to ${assigneeDoc.name}`,
          });
          if (assigneeDoc._id.toString() !== req.user._id.toString()) {
            await createNotification({
              recipient: assigneeDoc._id,
              incident: incident._id,
              type: 'incident_assigned',
              message: `You were assigned to incident "${incident.title}"`,
            });
          }
        } else {
          incident.assignedTo = null;
          activitiesToCreate.push({
            incident: incident._id,
            user: req.user._id,
            eventType: 'assigned',
            description: 'Incident unassigned',
          });
        }
      }
    }

    await incident.save();

    if (activitiesToCreate.length === 0) {
      activitiesToCreate.push({
        incident: incident._id,
        user: req.user._id,
        eventType: 'updated',
        description: 'Incident details updated',
      });
    }
    await Activity.insertMany(activitiesToCreate);

    const populated = await populateIncidentQuery(Incident.findById(incident._id)).lean();
    return sendSuccess(res, 200, 'Incident updated successfully', { incident: populated });
  } catch (error) {
    next(error);
  }
};

const updateIncidentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    if (!canModifyIncident(req.user, incident)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update the status of this incident',
      });
    }

    const prevStatus = incident.status;
    if (prevStatus !== status) {
      incident.status = status;
      if (status === 'resolved') {
        incident.resolvedAt = new Date();
      } else if (prevStatus === 'resolved') {
        incident.resolvedAt = null;
      }
      await incident.save();

      await Activity.create({
        incident: incident._id,
        user: req.user._id,
        eventType: status === 'resolved' ? 'resolved' : 'status_changed',
        description:
          status === 'resolved'
            ? `Incident marked as resolved (from ${prevStatus})`
            : `Status changed from ${prevStatus} to ${status}`,
      });

      if (status === 'resolved' && incident.createdBy && incident.createdBy.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: incident.createdBy,
          incident: incident._id,
          type: 'incident_resolved',
          message: `Incident "${incident.title}" has been resolved`,
        });
      }
    }

    const populated = await populateIncidentQuery(Incident.findById(incident._id)).lean();
    return sendSuccess(res, 200, 'Incident status updated successfully', { incident: populated });
  } catch (error) {
    next(error);
  }
};

const assignIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    if (assignedTo) {
      const engineer = await User.findById(assignedTo);
      if (!engineer) {
        return res.status(404).json({ success: false, message: 'Engineer not found' });
      }
      incident.assignedTo = engineer._id;
      await incident.save();

      await Activity.create({
        incident: incident._id,
        user: req.user._id,
        eventType: 'assigned',
        description: `Assigned to ${engineer.name}`,
      });

      if (engineer._id.toString() !== req.user._id.toString()) {
        await createNotification({
          recipient: engineer._id,
          incident: incident._id,
          type: 'incident_assigned',
          message: `You were assigned to incident "${incident.title}"`,
        });
      }
    } else {
      incident.assignedTo = null;
      await incident.save();
      await Activity.create({
        incident: incident._id,
        user: req.user._id,
        eventType: 'assigned',
        description: 'Incident unassigned',
      });
    }

    const populated = await populateIncidentQuery(Incident.findById(incident._id)).lean();
    return sendSuccess(res, 200, 'Incident assignment updated successfully', { incident: populated });
  } catch (error) {
    next(error);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    await Promise.all([
      Comment.deleteMany({ incident: id }),
      Activity.deleteMany({ incident: id }),
      incident.deleteOne(),
    ]);

    return sendSuccess(res, 200, 'Incident deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  assignIncident,
  deleteIncident,
};
