const { PDFDocument, PDFPage, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

async function generateSamplePDF() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);

  const { height, width } = page.getSize();

  page.drawText('SAMPLE CONTRACT', {
    x: 50,
    y: height - 50,
    size: 24,
    color: rgb(0, 0, 0),
  });

  page.drawText('Date: _______________', {
    x: 50,
    y: height - 100,
    size: 12,
    color: rgb(0, 0, 0),
  });

  page.drawText('This is a sample contract document for testing the BoloForms Signature Injection Engine.', {
    x: 50,
    y: height - 150,
    size: 11,
    color: rgb(0, 0, 0),
  });

  let yPos = height - 200;
  const textContent = [
    'TERMS AND CONDITIONS',
    '',
    '1. This document is a test sample.',
    '2. All parties agree to the terms outlined herein.',
    '3. Signatures must be placed at the designated locations.',
    '4. This contract is legally binding once signed.',
    '5. Any modifications require written consent from all parties.',
    '',
    'SIGNATURE BLOCK',
    '',
    'Signatory 1: ___________________________     Date: __________',
    '',
    'Signatory 2: ___________________________     Date: __________',
    '',
    'Signatory 3: ___________________________     Date: __________',
  ];

  for (const line of textContent) {
    if (yPos < 50) break;
    page.drawText(line, {
      x: 50,
      y: yPos,
      size: 10,
      color: rgb(0, 0, 0),
    });
    yPos -= 20;
  }

  page.drawRectangle({
    x: 50,
    y: 50,
    width: width - 100,
    height: yPos - 30,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });

  const pdfBytes = await pdfDoc.save();
  const outputPath = path.join(__dirname, '../test-sample.pdf');
  fs.writeFileSync(outputPath, pdfBytes);
  return outputPath;
}

if (require.main === module) {
  generateSamplePDF().catch(console.error);
}

module.exports = generateSamplePDF;
