const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: [true, 'Please add a rating between 1 and 5'],
    },
    text: {
      type: String,
      required: [true, 'Please add review text'],
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
    },
    images: [String],
    ownerReply: {
      type: String,
      maxlength: 500,
      default: null,
    },
    helpful: { type: Number, default: 0 },
    helpfulVoters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// One review per user per business
ReviewSchema.index({ business: 1, user: 1 }, { unique: true });

// Static: recalculate avg rating on Business after save/remove
ReviewSchema.statics.getAverageRating = async function (businessId) {
  const agg = await this.aggregate([
    { $match: { business: businessId, isVisible: true } },
    { $group: { _id: '$business', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  try {
    if (agg.length > 0) {
      await mongoose.model('Business').findByIdAndUpdate(businessId, {
        rating: Math.round(agg[0].avgRating * 10) / 10,
        totalReviews: agg[0].count,
      });
    } else {
      await mongoose.model('Business').findByIdAndUpdate(businessId, { rating: 0, totalReviews: 0 });
    }
  } catch (err) {
    console.error(err);
  }
};

ReviewSchema.post('save', function () {
  this.constructor.getAverageRating(this.business);
});

ReviewSchema.post('remove', function () {
  this.constructor.getAverageRating(this.business);
});

module.exports = mongoose.model('Review', ReviewSchema);
