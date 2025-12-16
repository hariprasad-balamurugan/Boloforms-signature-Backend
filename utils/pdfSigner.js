const { PDFDocument, rgb } = require('pdf-lib');
const crypto = require('crypto');

class PDFSigner {
  static async injectFields(pdfBytes, fields, pageViewport) {
    try {
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const pages = pdfDoc.getPages();


      for (const field of fields) {
        if (!field.value) {
          console.warn(`⊘ Skipping ${field.type} field - no value`);
          continue;
        }

        const pageIndex = Math.min(field.coordinates.page - 1, pages.length - 1);
        const page = pages[pageIndex];
        const pageHeight = page.getHeight();
        const pageWidth = page.getWidth();

        switch (field.type) {
          case 'signature':
          case 'image':
            await this.injectImage(pdfDoc, page, field, pageHeight, pageWidth, pageViewport);
            break;
          case 'text':
          case 'date':
            this.injectText(page, field, pageHeight, pageWidth, pageViewport);
            break;
          case 'radio':
            this.injectRadio(page, field, pageHeight, pageWidth, pageViewport);
            break;
          default:
            console.warn(`Unknown field type: ${field.type}`);
        }
      }

      const result = await pdfDoc.save();
      return result;
    } catch (error) {
      console.error('Fatal error in injectFields:', error.message);
      throw error;
    }
  }

  static convertCoordinates(canvasCoords, pageHeight, pageWidth, pageViewport) {
     let scaleX = 1;
    let scaleY = 1;
    
    if (pageViewport) {
      const clientW = pageViewport.clientWidth || pageViewport.canvasWidth || pageViewport.width;
      const clientH = pageViewport.clientHeight || pageViewport.canvasHeight || pageViewport.height;

      scaleX = pageWidth / clientW;
      scaleY = pageHeight / clientH;
    }
    
    const pdfX = canvasCoords.x * scaleX;
    const pdfY = pageHeight - (canvasCoords.y * scaleY) - (canvasCoords.height * scaleY);
    const pdfWidth = canvasCoords.width * scaleX;
    const pdfHeight = canvasCoords.height * scaleY;
    
    // Clamp to page bounds
    const clampedX = Math.max(0, Math.min(pdfX, pageWidth));
    const clampedY = Math.max(0, Math.min(pdfY, pageHeight));
    const clampedW = Math.max(0, Math.min(pdfWidth, pageWidth - clampedX));
    const clampedH = Math.max(0, Math.min(pdfHeight, pageHeight - clampedY));

    return {
      x: clampedX,
      y: clampedY,
      width: clampedW,
      height: clampedH,
    };
  }

  static async injectImage(pdfDoc, page, field, pageHeight, pageWidth, pageViewport) {
    try {
      const coords = this.convertCoordinates(field.coordinates, pageHeight, pageWidth, pageViewport);

      let image;
      if (field.value.startsWith('data:')) {
        image = await this.embedImageFromDataURI(pdfDoc, field.value);
      } else {
        console.warn('Non-data URI images not supported, skipping');
        return;
      }

      if (!image) {
        console.warn('Failed to embed image');
        return;
      }

      page.drawImage(image, {
        x: coords.x,
        y: coords.y,
        width: coords.width,
        height: coords.height,
      });

    } catch (error) {
      console.error(`Error injecting ${field.type}:`, error.message);
    }
  }

  static async embedImageFromDataURI(pdfDoc, dataURI) {
    try {
      const [mimeType, base64Data] = dataURI.split(',');
      const buffer = Buffer.from(base64Data, 'base64');

      if (mimeType.includes('png')) {
     
        return await pdfDoc.embedPng(buffer);
      } else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) {
       
        return await pdfDoc.embedJpg(buffer);
      } else {
        console.error('   Unsupported image format:', mimeType);
        throw new Error(`Unsupported image format: ${mimeType}`);
      }
    } catch (error) {
      console.error('   Image embedding error:', error.message);
      console.error('  Stack:', error.stack);
      throw error;
    }
  }

  static injectText(page, field, pageHeight, pageWidth, pageViewport) {
    try {
      if (!field.value) {
        console.warn('  ⊘ Empty text field, skipping');
        return;
      }

      const coords = this.convertCoordinates(field.coordinates, pageHeight, pageWidth, pageViewport);

      const fontSize = Math.min(coords.height * 0.7, 14);
      const text = field.type === 'date' ? new Date(field.value).toLocaleDateString() : field.value;

      page.drawText(text, {
        x: coords.x + 5,
        y: coords.y + coords.height / 2 - fontSize / 2,
        size: fontSize,
        color: rgb(0, 0, 0),
      });

      
    } catch (error) {
      console.error('  Error injecting text:', error.message);
    }
  }

  static injectRadio(page, field, pageHeight, pageWidth, pageViewport) {
    try {
      const coords = this.convertCoordinates(field.coordinates, pageHeight, pageWidth, pageViewport);

      const radius = 3; // Very small radius for radio button
      const centerX = coords.x + coords.width / 2;
      const centerY = coords.y + coords.height / 2;

      page.drawCircle({
        x: centerX,
        y: centerY,
        size: radius,
        borderColor: rgb(0, 0, 0),
        borderWidth: 0.5,
      });

      if (field.metadata?.checked) {
        page.drawCircle({
          x: centerX,
          y: centerY,
          size: radius * 0.5,
          color: rgb(0, 0, 0),
        });
        
      } 
    } catch (error) {
      console.error('  Error injecting radio:', error.message);
    }
  }

  static calculateHash(pdfBytes) {
    return crypto.createHash('sha256').update(pdfBytes).digest('hex');
  }
}

module.exports = PDFSigner;
