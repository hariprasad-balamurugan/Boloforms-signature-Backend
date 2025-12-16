const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const API_BASE = 'http://localhost:5000';

async function verify() {
  try {
  
    const pdfPath = path.join(__dirname, 'test-sample.pdf');
    const formData = new FormData();
    formData.append('pdf', fs.createReadStream(pdfPath));

    const uploadRes = await axios.post(`${API_BASE}/api/pdfs/upload`, formData, {
      headers: formData.getHeaders(),
    });

    const pdfId = uploadRes.data.pdfId;
    

   
    const minimalPNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    const signRes = await axios.post(`${API_BASE}/api/signatures/sign-pdf`, {
      pdfId,
      fields: [
        {
          type: 'signature',
          value: minimalPNG,
          coordinates: { x: 50, y: 650, width: 200, height: 100, page: 1 },
        },
      ],
    });

    const signedPdfId = signRes.data.signedPdfId;
  
    const pdfRes = await axios.get(`${API_BASE}/api/pdfs/${signedPdfId}`, {
      responseType: 'arraybuffer',
    });

    const outputPath = path.join(__dirname, 'signed-output.pdf');
    fs.writeFileSync(outputPath, pdfRes.data);
   
  } catch (error) {
    console.error(' Error:', error.message);
    process.exit(1);
  }
}

verify();
