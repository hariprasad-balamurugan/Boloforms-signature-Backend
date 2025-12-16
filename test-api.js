const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const API_BASE = 'http://localhost:5000';
const TEST_RESULTS = {
  passed: 0,
  failed: 0,
  tests: [],
};

async function test(name, fn) {
  try {
    await fn();
    
    TEST_RESULTS.passed++;
    TEST_RESULTS.tests.push({ name, status: 'PASS' });
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(`  Error: ${error.message}`);
    TEST_RESULTS.failed++;
    TEST_RESULTS.tests.push({ name, status: 'FAIL', error: error.message });
  }
}

async function runTests() {

  let pdfId, signatureId;

  await test('1. Upload PDF', async () => {
    const pdfPath = path.join(__dirname, 'test-sample.pdf');
    if (!fs.existsSync(pdfPath)) {
      throw new Error('test-sample.pdf not found. Run: npm run generate-pdf');
    }

    const formData = new FormData();
    formData.append('pdf', fs.createReadStream(pdfPath));

    const response = await axios.post(`${API_BASE}/api/pdfs/upload`, formData, {
      headers: formData.getHeaders(),
    });

    if (!response.data.success || !response.data.pdfId) {
      throw new Error('PDF upload failed');
    }
    pdfId = response.data.pdfId;
   
  });

  await test('2. Get PDF Info', async () => {
    if (!pdfId) throw new Error('pdfId not set');
    const response = await axios.get(`${API_BASE}/api/pdfs/${pdfId}/info`);
    if (!response.data.id || !response.data.hash) {
      throw new Error('PDF info missing');
    }
   
  });

  await test('3. Sign PDF with Text Field', async () => {
    if (!pdfId) throw new Error('pdfId not set');

    const payload = {
      pdfId,
      fields: [
        {
          type: 'text',
          value: 'John Doe',
          coordinates: {
            x: 100,
            y: 100,
            width: 150,
            height: 50,
            page: 1,
          },
        },
      ],
    };

    const response = await axios.post(`${API_BASE}/api/signatures/sign-pdf`, payload);

    if (!response.data.success || !response.data.signatureId) {
      throw new Error('Signature creation failed');
    }
    signatureId = response.data.signatureId;
  
  });

  await test('4. Verify Hashes are Different', async () => {
    if (!signatureId) throw new Error('signatureId not set');

    const response = await axios.get(`${API_BASE}/api/signatures/${signatureId}`);
    const { originalHash, signedHash } = response.data.signature;

    if (originalHash === signedHash) {
      throw new Error('Hashes should be different');
    }
    
  });

  await test('5. Sign PDF with Image/Signature', async () => {
    if (!pdfId) throw new Error('pdfId not set');

    const minimalPNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

    const payload = {
      pdfId,
      fields: [
        {
          type: 'signature',
          value: minimalPNG,
          coordinates: { x: 100, y: 500, width: 150, height: 60, page: 1 },
        },
      ],
    };

    const response = await axios.post(`${API_BASE}/api/signatures/sign-pdf`, payload);

    if (!response.data.success) {
      throw new Error('Signature injection failed');
    }
    
  });

  await test('5B. Sign PDF with Multiple Fields', async () => {
    if (!pdfId) throw new Error('pdfId not set');

    const payload = {
      pdfId,
      fields: [
        {
          type: 'text',
          value: 'Jane Smith',
          coordinates: { x: 100, y: 200, width: 150, height: 50, page: 1 },
        },
        {
          type: 'text',
          value: '2024-12-15',
          coordinates: { x: 350, y: 200, width: 100, height: 50, page: 1 },
        },
        {
          type: 'radio',
          value: 'checked',
          coordinates: { x: 100, y: 300, width: 30, height: 30, page: 1 },
          metadata: { checked: true },
        },
      ],
    };

    const response = await axios.post(`${API_BASE}/api/signatures/sign-pdf`, payload);

    if (!response.data.success) {
      throw new Error('Multi-field signing failed');
    }
   
  });

  await test('6. Get Audit History', async () => {
    if (!pdfId) throw new Error('pdfId not set');

    const response = await axios.get(`${API_BASE}/api/signatures/history/${pdfId}`);

    if (!Array.isArray(response.data.audit)) {
      throw new Error('Audit array not returned');
    }
   
  });

  await test('7. Download Signed PDF', async () => {
    if (!pdfId) throw new Error('pdfId not set');

    const payload = {
      pdfId,
      fields: [
        {
          type: 'text',
          value: 'Download Test',
          coordinates: { x: 50, y: 50, width: 200, height: 60, page: 1 },
        },
      ],
    };

    const signResponse = await axios.post(`${API_BASE}/api/signatures/sign-pdf`, payload);
    const signedPdfId = signResponse.data.signedPdfId;

    const pdfResponse = await axios.get(`${API_BASE}/api/pdfs/${signedPdfId}`, {
      responseType: 'arraybuffer',
    });

    if (!pdfResponse.data || pdfResponse.data.length === 0) {
      throw new Error('PDF data empty');
    }
    
  });

  TEST_RESULTS.tests.forEach((t) => {
    const icon = t.status === 'PASS' ? '✓' : '✗';
   
   
  });

  if (TEST_RESULTS.failed === 0) {
    
    process.exit(0);
  } else {
   
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error('Test runner error:', error.message);
  process.exit(1);
});
