const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Incident = require('../models/Incident');
const Activity = require('../models/Activity');
const { sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('../utils/notificationHelper');

const getComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    const comments = await Comment.find({ incident: id })
      .populate('user', 'name email role avatar')
      .sort({ createdAt: 1 })
      .lean();

    return sendSuccess(res, 200, 'Comments retrieved successfully', { comments });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid incident ID' });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    const comment = await Comment.create({
      incident: id,
      user: req.user._id,
      message: message.trim(),
    });

    await Activity.create({
      incident: id,
      user: req.user._id,
      eventType: 'comment_added',
      description: `${req.user.name} added a comment`,
    });

    const recipientSet = new Set();
    if (incident.assignedTo) recipientSet.add(incident.assignedTo.toString());
    if (incident.createdBy) recipientSet.add(incident.createdBy.toString());
    recipientSet.delete(req.user._id.toString());

    await Promise.all(
      Array.from(recipientSet).map((recipientId) =>
        createNotification({
          recipient: recipientId,
          incident: incident._id,
          type: 'comment_added',
          message: `${req.user.name} commented on "${incident.title}"`,
        })
      )
    );

    const populated = await Comment.findById(comment._id)
      .populate('user', 'name email role avatar')
      .lean();

    return sendSuccess(res, 201, 'Comment added successfully', { comment: populated });
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, addComment };
