const mongoose = require('mongoose');

const mentorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    expertise: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    experience: { type: String, trim: true, maxlength: 2000, default: '' },
    availability: { type: String, trim: true, maxlength: 500, default: '' },
    yearsOfExperience: { type: Number, min: 0, max: 80, default: 0 },
  },
  { timestamps: true }
);

mentorProfileSchema.index({ expertise: 'text', skills: 'text' });

module.exports = mongoose.model('MentorProfile', mentorProfileSchema);
