const mongoose = require('mongoose');

const mentorshipSessionSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'MentorshipRequest', required: true },
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, required: true, min: 15, max: 240 },
    meetingLink: { type: String, trim: true, maxlength: 500, default: '' },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  },
  { timestamps: true }
);

mentorshipSessionSchema.index({ mentor: 1, scheduledAt: 1 });
mentorshipSessionSchema.index({ learner: 1, scheduledAt: 1 });

module.exports = mongoose.model('MentorshipSession', mentorshipSessionSchema);
