# BoloForms - Signature Injection Engine 🖊️

A full-stack prototype for injecting digital signatures and form fields into PDF documents with pixel-perfect accuracy across all screen sizes.

## 🎯 What It Does

- **Upload PDFs** → **Place Fields** → **Sign Documents** → **Download**
- Responsive field positioning (works on mobile & desktop)
- SHA-256 audit trail for compliance
- Aspect ratio preservation for images
- Multi-page PDF support

## 🏗️ Architecture

```
Frontend (React)              Backend (Node.js)         Database (MongoDB)
├─ PDF Viewer                ├─ Express API             ├─ PDF Documents
├─ Drag/Drop Fields          ├─ PDF Signing             ├─ Signature Records
├─ Field Editor              ├─ File Storage            └─ Audit Trail
└─ Responsive Layout         └─ SHA-256 Hashing
```

## 📋 Requirements

- **Node.js** v16+ ([download](https://nodejs.org))
- **MongoDB** running locally ([guide](https://docs.mongodb.com/manual/installation/))
- **npm** (comes with Node.js)

## 🚀 Quick Start (5 minutes)

### Terminal 1: Start MongoDB
```bash
mongod
```

### Terminal 2: Start Backend
```bash
cd backend
npm install
npm run generate-pdf    # Create test PDF
npm run dev
```
Expected: `✓ Server running on port 5000`

### Terminal 3: Start Frontend
```bash
cd frontend
npm install
npm start
```
Expected: Browser opens at `http://localhost:3000`

## 📖 Usage

### 1. Upload PDF
- Click **"Upload PDF"** button
- Select any PDF file
- Backend generates SHA-256 hash and stores in MongoDB

### 2. Add Fields
- Click field type buttons: **Text**, **Signature**, **Image**, **Date**, **Radio**
- Fields appear as draggable boxes on the PDF

### 3. Configure Fields
- **Drag** fields to position on PDF
- **Resize** by dragging blue circle (bottom-right)
- Edit values in left panel (text, dates, images)

### 4. Sign & Download
- Click **"Sign & Download"**
- Backend injects fields into PDF
- New tab opens with signed PDF

## 🧪 Testing

### Automated Tests
```bash
cd backend
npm run test
```
Runs 7 API tests verifying:
- ✓ PDF upload and hashing
- ✓ Field injection
- ✓ Coordinate transformation
- ✓ Audit trail recording
- ✓ Multi-field signing

### Manual Tests (Postman)
1. Import `postman_collection.json` into Postman
2. Set variables: `base_url`, `pdf_id`
3. Run requests sequentially

### UI Tests
See `ASSESSMENT.md` for comprehensive test scenarios including:
- Responsiveness testing (desktop → mobile)
- Aspect ratio verification
- Coordinate accuracy
- Audit trail validation

## 📁 Project Structure

```
claudesign/
├── frontend/
│   ├── src/
│   │   ├── App.js                          # Main app
│   │   ├── components/
│   │   │   ├── PDFViewer.js               # PDF rendering
│   │   │   ├── Field.js                   # Draggable field
│   │   │   └── FieldToolbar.js            # Field editor
│   │   └── index.js
│   └── package.json
├── backend/
│   ├── server.js                           # Express entry point
│   ├── models/
│   │   ├── PDF.js                         # PDF document schema
│   │   └── Signature.js                   # Signature record schema
│   ├── routes/
│   │   ├── pdfs.js                        # PDF endpoints
│   │   └── signatures.js                  # Signing endpoints
│   ├── utils/
│   │   ├── pdfSigner.js                   # Core signing logic
│   │   └── generateSamplePDF.js           # Test PDF generator
│   ├── test-api.js                         # Automated tests
│   └── package.json
├── QUICKSTART.md                           # 5-min setup guide
├── ASSESSMENT.md                           # Full test plan
└── postman_collection.json                 # API tests
```

## 🔌 API Endpoints

### Upload PDF
```http
POST /api/pdfs/upload
Content-Type: multipart/form-data

Body: pdf file
```

**Response:**
```json
{
  "success": true,
  "pdfId": "507f1f77bcf86cd799439011",
  "filename": "contract.pdf",
  "hash": "abc123def456..."
}
```

---

### Get PDF Info
```http
GET /api/pdfs/{pdfId}/info
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "filename": "contract.pdf",
  "hash": "abc123def456...",
  "pageCount": 3,
  "createdAt": "2024-12-15T..."
}
```

---

### Sign PDF
```http
POST /api/signatures/sign-pdf
Content-Type: application/json

{
  "pdfId": "507f1f77bcf86cd799439011",
  "fields": [
    {
      "type": "text",
      "value": "John Doe",
      "coordinates": {
        "x": 100,
        "y": 100,
        "width": 200,
        "height": 50,
        "page": 1
      }
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "signatureId": "507f1f77bcf86cd799439012",
  "signedPdfId": "507f1f77bcf86cd799439013",
  "originalHash": "abc123...",
  "signedHash": "def456...",
  "auditTrail": {
    "originalHash": "abc123...",
    "signedHash": "def456...",
    "timestamp": "2024-12-15T..."
  }
}
```

---

### Get Audit History
```http
GET /api/signatures/history/{pdfId}
```

**Response:**
```json
{
  "success": true,
  "audit": [
    {
      "originalHash": "abc123...",
      "signedHash": "def456...",
      "status": "signed",
      "createdAt": "2024-12-15T..."
    }
  ]
}
```

## 🔐 Security Features

### SHA-256 Hashing
- Original PDF hash calculated and stored
- Signed PDF hash calculated (proves document integrity)
- Hashes compared to detect tampering

### Audit Trail
- Every signature recorded in MongoDB
- Timestamps stored for compliance
- Field placement data preserved

### Input Validation
- PDF file type validation
- Coordinate bounds checking
- Field size limits enforced

## ⚙️ Configuration

### Backend (.env)
```
MONGO_URI=mongodb://localhost:27017/bolofoms-signer
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_BASE_URL=http://localhost:5000
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection failed | Ensure `mongod` is running |
| CORS error | Backend CORS middleware may be disabled |
| PDF not rendering | Check PDF.js worker path in console |
| Port already in use | Kill process or change PORT in .env |
| Fields not saving | Check browser console for errors |

See `ASSESSMENT.md` for more troubleshooting.

## 📚 Documentation

- **QUICKSTART.md** - 5-minute setup and basic workflow
- **ASSESSMENT.md** - Comprehensive test plan and scenarios
- **API Docs** - Full endpoint reference above

## 🛠️ Technology Stack

### Frontend
- **React** 18.2 - UI framework
- **PDF.js** - PDF rendering
- **CSS** - Styling and responsive layout
- **Axios** - HTTP client

### Backend
- **Express** 5.2 - Web server
- **MongoDB** - Document database
- **Mongoose** - MongoDB ODM
- **pdf-lib** - PDF manipulation
- **crypto** - SHA-256 hashing

## 📈 Future Enhancements

- [ ] Image signature canvas (draw instead of upload)
- [ ] Template system for repeated documents
- [ ] Batch signing for multiple documents
- [ ] Integration with cloud storage (AWS S3)
- [ ] User authentication (JWT)
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Advanced audit reporting

## 📝 License

MIT

## 🤝 Support

For issues or questions:
1. Check `ASSESSMENT.md` troubleshooting section
2. Check browser console (F12)
3. Check backend logs in terminal
4. Verify MongoDB connection: `mongo`

## ✅ Checklist for Production

- [ ] Add authentication & authorization
- [ ] Move file storage to AWS S3
- [ ] Add rate limiting
- [ ] Implement request logging
- [ ] Add error tracking (Sentry)
- [ ] Set up HTTPS/SSL
- [ ] Add database backup strategy
- [ ] Create deployment pipeline (CI/CD)
- [ ] Load test the system
- [ ] Security audit

---

**Ready to go?** Start with `QUICKSTART.md` 🚀
#   B o l o f o r m s - s i g n a t u r e - B a c k e n d  
 #   B o l o f o r m s - s i g n a t u r e - B a c k e n d  
 