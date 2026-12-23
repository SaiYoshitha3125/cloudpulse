const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    eventType: {
      type: String,
      enum: [
        'created',
        'severity_changed',
        'status_changed',
        'assigned',
        'comment_added',
        'resolved',
        'updated',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ incident: 1, createdAt: 1 });

module.exports = mongoose.model('Activity', activitySchema);
