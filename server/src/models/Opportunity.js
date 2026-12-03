const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 5000 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    requirements: { type: [String], default: [] },
    type: { type: String, enum: ['internship', 'entry-level', 'part-time', 'full-time', 'contract'], required: true },
    applicationDeadline: { type: Date, required: true },
    status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' },
  },
  { timestamps: true }
);

opportunitySchema.index({ title: 'text', description: 'text', category: 1, location: 1 });

module.exports = mongoose.model('Opportunity', opportunitySchema);
