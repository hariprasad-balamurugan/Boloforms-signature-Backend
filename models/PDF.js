const mongoose = require('mongoose');
const crypto = require('crypto');

const PDFSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  originalHash: {
    type: String,
    required: true,
    index: true,
  },
  pdfData: {
    type: Buffer,
    required: true,
  },
  pageCount: {
    type: Number,
    default: 1,
  },
  dimensions: {
    width: Number,
    height: Number,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

PDFSchema.statics.calculateHash = (pdfBuffer) => {
  return crypto.createHash('sha256').update(pdfBuffer).digest('hex');
};

module.exports = mongoose.model('PDF', PDFSchema);
