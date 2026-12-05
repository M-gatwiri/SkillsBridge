const mongoose = require('mongoose');

const employerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
    title: { type: String, trim: true, maxlength: 100, default: '' },
    department: { type: String, trim: true, maxlength: 100, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmployerProfile', employerProfileSchema);
