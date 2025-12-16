const mongoose = require('mongoose');

const SignatureSchema = new mongoose.Schema({
  pdfId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PDF',
    required: true,
  },
  fields: [{
    type: {
      type: String,
      enum: ['signature', 'text', 'image', 'date', 'radio'],
      required: true,
    },
    value: String,
    coordinates: {
      x: {
        type: Number,
        required: true,
      },
      y: {
        type: Number,
        required: true,
      },
      width: {
        type: Number,
        required: true,
      },
      height: {
        type: Number,
        required: true,
      },
      page: {
        type: Number,
        default: 1,
      },
    },
    metadata: mongoose.Schema.Types.Mixed,
  }],
  originalHash: {
    type: String,
    required: true,
    index: true,
  },
  signedHash: {
    type: String,
    required: true,
    index: true,
  },
  signedPdfId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PDF',
  },
  signedPdfUrl: {
    type: String,
  },
  status: {
    type: String,
    enum: ['pending', 'signed', 'failed'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Signature', SignatureSchema);
