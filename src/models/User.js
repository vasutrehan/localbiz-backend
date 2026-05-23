const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
      select: false,
    },
    avatar: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ['customer', 'owner', 'admin'],
      default: 'customer',
    },
    savedBusinessIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Business' },
    ],
    googleId: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    isActive: { type: Boolean, default: true },
    lastLogin: Date,
  },
  { timestamps: true }
);

// Encrypt password
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Sign JWT
UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Match password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;

  const stored = String(this.password);
  const bcryptLooksLikeHash = stored.startsWith('$2');

  // Normal path: stored password is a bcrypt hash
  if (bcryptLooksLikeHash) {
    return await bcrypt.compare(enteredPassword, stored);
  }

  // Legacy path: stored password might be plaintext (from older seeds/versions).
  // If it matches, re-save so it becomes bcrypt-hashed going forward.
  if (stored === enteredPassword) {
    this.password = enteredPassword; // triggers pre('save') hashing
    await this.save({ validateBeforeSave: false });
    return true;
  }

  return false;
};

module.exports = mongoose.model('User', UserSchema);
