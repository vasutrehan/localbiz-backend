const mongoose = require('mongoose');
const slugify = require('slugify');

const OpeningHoursSchema = new mongoose.Schema({
  open: Boolean,
  from: String,
  to: String,
}, { _id: false });

const BusinessSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please add a business name'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    slug: String,
    description: {
      type: String,
      required: [true, 'Please add a description'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: true,
      enum: ['food', 'health', 'shopping', 'services', 'education', 'sports', 'other'],
    },
    subcategory: String,
    address: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },

    // GeoJSON Point — enables 2dsphere index for $near queries
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        index: '2dsphere',
      },
      formattedAddress: String,
    },

    phone: { type: String, required: true },
    whatsapp: { type: String },
    email: String,
    website: String,

    images: [String],
    coverImage: { type: String, default: '' },
    logo: String,

    openingHours: {
      monday:    OpeningHoursSchema,
      tuesday:   OpeningHoursSchema,
      wednesday: OpeningHoursSchema,
      thursday:  OpeningHoursSchema,
      friday:    OpeningHoursSchema,
      saturday:  OpeningHoursSchema,
      sunday:    OpeningHoursSchema,
    },

    tags: [String],

    // Computed/aggregated — updated by review hooks
    rating: { type: Number, min: 0, max: 5, default: 0 },
    totalReviews: { type: Number, default: 0 },

    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    priceRange: {
      type: Number,
      enum: [1, 2, 3, 4],
      default: 2,
    },

    features: [String],

    viewCount: { type: Number, default: 0 },
    whatsappClickCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Create slug from name
BusinessSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true });
  }
  next();
});

// Virtual: reviews
BusinessSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'business',
  justOne: false,
});

// 2dsphere index for geo queries
BusinessSchema.index({ location: '2dsphere' });
BusinessSchema.index({ category: 1, isActive: 1 });
BusinessSchema.index({ rating: -1 });
BusinessSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Business', BusinessSchema);
