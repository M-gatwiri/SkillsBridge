const mongoose = require('mongoose');

const mentorshipRequestSchema = new mongoose.Schema(
  {
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mentorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'MentorProfile', required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000, minlength: 10 },
    goals: { type: [String], default: [] },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

mentorshipRequestSchema.index({ learner: 1, mentor: 1, status: 1 });

module.exports = mongoose.model('MentorshipRequest', mentorshipRequestSchema);
