const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  // User role: 'farmer' or 'admin'
  role: {
    type: String,
    enum: ['farmer', 'admin'],
    default: 'farmer'
  },
  // Farmer details
  phone: {
    type: String,
    default: ''
  },
  farmName: {
    type: String,
    default: ''
  },
  farmLocation: {
    type: String,
    default: ''
  },
  farmSize: {
    type: String,
    default: ''
  },
  crops: {
    type: String,
    default: ''
  },
  // Certification status
  certificationStatus: {
    type: String,
    enum: ['Pending', 'Certified', 'Declined'],
    default: 'Pending'
  },
  // Status history tracking
  statusHistory: [{
    status: {
      type: String,
      enum: ['Pending', 'Certified', 'Declined']
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: {
      type: String,
      default: ''
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
