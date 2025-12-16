const express = require('express');
const path = require('path');
const fs = require('fs');
const PDF = require('../models/PDF');
const Signature = require('../models/Signature');
const PDFSigner = require('../utils/pdfSigner');

const router = express.Router();

const signedUploadsDir = path.join(__dirname, '../signed-pdfs');
if (!fs.existsSync(signedUploadsDir)) {
  fs.mkdirSync(signedUploadsDir, { recursive: true });
}

router.post('/sign-pdf', async (req, res) => {
  try {
    const { pdfId, fields, pageViewport } = req.body;
    const pdf = await PDF.findById(pdfId);
    if (!pdf) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    const originalHash = pdf.originalHash;
    const originalPdfBytes = pdf.pdfData;

    const signedPdfBytes = await PDFSigner.injectFields(originalPdfBytes, fields, pageViewport);
    const signedHash = PDFSigner.calculateHash(signedPdfBytes);

    const filename = `signed-${Date.now()}.pdf`;
    const filepath = path.join(signedUploadsDir, filename);
    fs.writeFileSync(filepath, signedPdfBytes);

    const pdfBuffer = Buffer.isBuffer(signedPdfBytes) ? signedPdfBytes : Buffer.from(signedPdfBytes);

    const signedPdf = new PDF({
      filename,
      originalHash: signedHash,
      pdfData: pdfBuffer,
    });
    await signedPdf.save();

    const signature = new Signature({
      pdfId,
      fields,
      originalHash,
      signedHash,
      signedPdfId: signedPdf._id,
      signedPdfUrl: `/api/pdfs/${signedPdf._id}`,
      status: 'signed',
    });
    await signature.save();

    res.json({
      success: true,
      signatureId: signature._id,
      signedPdfId: signedPdf._id,
      signedPdfUrl: `/api/pdfs/${signedPdf._id}`,
      originalHash,
      signedHash,
      auditTrail: {
        originalHash,
        signedHash,
        timestamp: signature.createdAt,
      },
    });
  } catch (error) {
    console.error('Signature error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/history/:pdfId', async (req, res) => {
  try {
    const signatures = await Signature.find({ pdfId: req.params.pdfId })
      .select('originalHash signedHash status createdAt');

    res.json({
      success: true,
      audit: signatures,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const signature = await Signature.findById(req.params.id)
      .populate('pdfId', 'filename originalHash')
      .populate('signedPdfId', 'filename originalHash');

    if (!signature) {
      return res.status(404).json({ error: 'Signature not found' });
    }

    res.json({
      success: true,
      signature,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
