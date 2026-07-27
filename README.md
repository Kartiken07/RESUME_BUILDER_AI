
DocuForge — AI-Powered Document Suite
A modern React frontend for intelligent document processing, built with a glassmorphic dark UI and animated gradient backgrounds.
Features
- AI Resume Builder — Upload a PDF/DOCX, get AI-powered parsing, section-by-section editing, live preview, ATS score checker, and PDF export
- PDF Merge & Split — Drag-to-reorder file upload, merge multiple PDFs or split by page range
- Format Converter — Convert between Word, PDF, Excel, and Images with compress and enhance options
- Image to PDF — Upload images with optional OCR text extraction, arrange pages, export as PDF
- Digital Signature — Draw signatures on a canvas pad or upload images, sign PDFs by placing the signature
Tech Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion (animations)
- jsPDF (client-side PDF generation)
- Signature Pad (canvas drawing)
Getting Started
npm install
npm run dev
The app runs at http://localhost:5173. A backend at http://localhost:8000 is expected for AI features (resume parsing, ATS scoring). The app falls back to mock mode when the backend is unavailable.
Project Structure
src/
├── components/common/    # Reusable glassmorphic UI components
├── hooks/                # useTaskManager, useToast
├── pages/                # 6 screen components
├── services/             # AI API calls
├── types/                # TypeScript interfaces
└── constants.ts          # Colors, config, animation values
