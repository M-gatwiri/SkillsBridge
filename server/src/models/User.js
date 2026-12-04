const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSkillSchema = new mongoose.Schema(
  {
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Beginner',
    },
    isLearning: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },

    role: {
      type: String,
      enum: ['learner', 'mentor', 'employer', 'admin'],
      default: 'learner',
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    bio: {
  type: String,
  trim: true,
  maxlength: [500, 'Bio cannot exceed 500 characters'],
  default: '',
},

headline: {
  type: String,
  trim: true,
  maxlength: [120, 'Headline cannot exceed 120 characters'],
  default: '',
},

profilePicture: {
  type: String,
  trim: true,
  default: '',
},

location: {
  type: String,
  trim: true,
  maxlength: [100, 'Location cannot exceed 100 characters'],
  default: '',
},

education: {
  type: String,
  trim: true,
  maxlength: [200, 'Education cannot exceed 200 characters'],
  default: '',
},

careerInterests: {
  type: [String],
  default: [],
},

skills: {
  type: [userSkillSchema],
  default: [],
},
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
