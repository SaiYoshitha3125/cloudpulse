const mongoose = require('mongoose');
const User = require('../models/User');
const Incident = require('../models/Incident');
const { sendSuccess } = require('../utils/apiResponse');

const getTeam = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const filter = {};

    if (role && ['admin', 'engineer'].includes(role)) {
      filter.role = role;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();

    const incidentCounts = await Incident.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      {
        $group: {
          _id: '$assignedTo',
          totalAssigned: { $sum: 1 },
          activeAssigned: {
            $sum: { $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0] },
          },
        },
      },
    ]);

    const countMap = {};
    incidentCounts.forEach((item) => {
      if (item._id) {
        countMap[item._id.toString()] = {
          totalAssigned: item.totalAssigned,
          activeAssigned: item.activeAssigned,
        };
      }
    });

    const members = users.map((u) => ({
      id: u._id,
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      createdAt: u.createdAt,
      assignedIncidentCount: countMap[u._id.toString()]?.totalAssigned || 0,
      activeIncidentCount: countMap[u._id.toString()]?.activeAssigned || 0,
    }));

    return sendSuccess(res, 200, 'Team members retrieved successfully', { members });
  } catch (error) {
    next(error);
  }
};

const getTeamMemberById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'Team member not found' });
    }

    const assignedIncidents = await Incident.find({ assignedTo: id })
      .populate('service', 'name environment status')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Team member retrieved successfully', {
      member: {
        ...user,
        id: user._id,
        assignedIncidentCount: assignedIncidents.length,
      },
      assignedIncidents,
    });
  } catch (error) {
    next(error);
  }
};

const updateMemberRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    if (!['admin', 'engineer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be admin or engineer' });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role',
      });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Team member not found' });
    }

    user.role = role;
    await user.save();

    return sendSuccess(res, 200, 'Team member role updated successfully', {
      member: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTeam, getTeamMemberById, updateMemberRole };
