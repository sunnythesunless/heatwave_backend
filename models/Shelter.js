const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'India' }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  contact: {
    phone: { type: String, required: true },
    email: { type: String },
    website: { type: String }
  },
  facilities: [{
    type: String,
    enum: ['AC', 'Water', 'Food', 'Medical', 'Beds', 'Shower', 'Toilet', 'WiFi', 'Parking']
  }],
  capacity: {
    total: { type: Number, required: true },
    current: { type: Number, default: 0 }
  },
  operatingHours: {
    open: { type: String, required: true }, // "06:00"
    close: { type: String, required: true }, // "22:00"
    is24Hours: { type: Boolean, default: false }
  },
  status: {
    type: String,
    enum: ['Open', 'Full', 'Closed', 'Maintenance'],
    default: 'Open'
  },
  description: { type: String },
  images: [{ type: String }], // URLs to images
  adminNotes: { type: String }, // Internal notes
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

// Create 2dsphere index for geospatial queries
shelterSchema.index({ location: '2dsphere' });
shelterSchema.index({ 'address.city': 1 });
shelterSchema.index({ status: 1 });

module.exports = mongoose.model('Shelter', shelterSchema);
