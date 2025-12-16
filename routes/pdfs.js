const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const PDF = require('../models/PDF');
const PDFSigner = require('../utils/pdfSigner');

const router = express.Router();

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

router.post('/upload', upload.single('pdf'), async (req, res) => {
  try {
    const pdfBuffer = fs.readFileSync(req.file.path);
    const originalHash = PDFSigner.calculateHash(pdfBuffer);

    const pdf = new PDF({
      filename: req.file.originalname,
      originalHash,
      pdfData: pdfBuffer,
    });

    await pdf.save();

    res.json({
      success: true,
      pdfId: pdf._id,
      filename: pdf.filename,
      hash: originalHash,
    });

    fs.unlinkSync(req.file.path);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    res.set('Content-Type', 'application/pdf');
    res.send(pdf.pdfData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/info', async (req, res) => {
  try {
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    res.json({
      id: pdf._id,
      filename: pdf.filename,
      hash: pdf.originalHash,
      pageCount: pdf.pageCount,
      dimensions: pdf.dimensions,
      createdAt: pdf.createdAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
