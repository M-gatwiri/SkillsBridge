const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    industry: { type: String, trim: true, maxlength: 100, default: '' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    website: { type: String, trim: true, maxlength: 300, default: '' },
    size: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '501+'], default: '1-10' },
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Organization', organizationSchema);
