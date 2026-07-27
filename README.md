<div align="center">

# DocuForge

**AI-Powered Document Suite**

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

A modern React frontend for intelligent document processing with a glassmorphic dark UI and animated gradient backgrounds.

</div>

---

## Features

| Tool | Description |
|------|-------------|
| **AI Resume Builder** | Upload PDF/DOCX, get AI-powered parsing, section-by-section editing, live preview, ATS score checker, and PDF export |
| **PDF Merge & Split** | Drag-to-reorder file upload, merge multiple PDFs or split by page range |
| **Format Converter** | Convert between Word, PDF, Excel, and Images with compress and enhance options |
| **Image to PDF** | Upload images with optional OCR text extraction, arrange pages, export as PDF |
| **Digital Signature** | Draw signatures on a canvas pad or upload images, sign PDFs by placing the signature |

---

## Tech Stack

- **React 19** + **TypeScript** — Type-safe component architecture
- **Vite** — Fast dev server and build tool
- **Tailwind CSS** — Utility-first styling with glassmorphic design
- **Framer Motion** — Smooth page and element animations
- **jsPDF** — Client-side PDF generation
- **Signature Pad** — Canvas-based signature drawing

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

The app runs at `http://localhost:5173`.

A backend at `http://localhost:8000` is expected for AI features (resume parsing, ATS scoring). The app falls back to **mock mode** when the backend is unavailable.

---

## Project Structure

```
src/
├── components/common/    # Reusable glassmorphic UI components
│   ├── GlassCard
│   ├── GlassTextField
│   ├── AnimatedGradientBackground
│   ├── AnimatedUploadButton
│   ├── DocumentPreviewCard
│   ├── FloatingWrapper
│   ├── GlassLoadingSpinner
│   ├── SectionHeader
│   └── Toast
├── hooks/
│   ├── useTaskManager    # Upload-poll-complete lifecycle
│   └── useToast          # Toast notification system
├── pages/
│   ├── DashboardScreen
│   ├── ResumeBuilderScreen
│   ├── MergeSplitScreen
│   ├── FormatConverterScreen
│   ├── ImageToPdfScreen
│   └── DigitalSignatureScreen
├── services/
│   └── aiService         # AI API calls (parse, improve, ATS score)
├── types/
│   └── index.ts          # TypeScript interfaces
└── constants.ts          # Colors, config, animation values
```

---

<div align="center">

**Built with React + Vite + Tailwind CSS**

</div>
