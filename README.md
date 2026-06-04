# StudyLens AI

> **An AI-powered Chrome Extension that turns any YouTube lecture into a full study pack — with smart notes, video outlines, an AI tutor, and PDF export.**

Built with **FastAPI + Google Gemini** on the backend and **React + Vite + TailwindCSS** inside a Chrome Extension Manifest V3 sidebar.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
  - [1 · Clone the Repository](#1--clone-the-repository)
  - [2 · Backend Setup](#2--backend-setup)
  - [3 · Extension Setup](#3--extension-setup)
  - [4 · Load the Extension in Chrome](#4--load-the-extension-in-chrome)
- [Running the Project](#running-the-project)
- [API Reference](#api-reference)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

---

## Features

| Feature | Description |
|---------|-------------|
| 📄 **Smart Notes** | Generates structured study packs: overview, key concepts, definitions, detailed notes, common mistakes, revision sheet, and key takeaways |
| 🗂️ **Video Outline** | Clickable timestamped outline — jump to any section of the lecture |
| 🎓 **AI Tutor** | Ask questions about the lecture; answers grounded in the video transcript |
| 📤 **PDF Export** | Download a professionally formatted study guide with proper headings, code blocks, and checklists |
| ✨ **Markdown Rendering** | Syntax-highlighted code blocks, tables, callout boxes, and concept chips in the sidebar |

---

## Tech Stack

### Backend
- **Python 3.11+**
- **FastAPI** — REST API framework
- **Google Gemini 2.5 Flash** — Note generation and AI tutor
- **youtube-transcript-api** — Fetches YouTube captions
- **ReportLab** — PDF generation
- **Uvicorn** — ASGI server

### Extension
- **React 19** + **Vite 8**
- **TailwindCSS 3**
- **react-markdown** + **remark-gfm** + **rehype-highlight** — Rich content rendering
- **Chrome Extension Manifest V3**

---

## Project Structure

```
YoutubeNotes/
├── app/                        # FastAPI backend
│   ├── main.py                 # App entrypoint, route registration
│   ├── config.py               # Loads .env / API keys
│   ├── models/                 # Pydantic request & response models
│   ├── routes/                 # API route handlers
│   │   ├── notes.py            # POST /generate-notes
│   │   ├── outline.py          # POST /generate-outline
│   │   ├── tutor.py            # POST /ask-lecture
│   │   ├── pdf.py              # POST /export-pdf
│   │   └── search.py           # POST /search-lecture
│   └── services/
│       ├── llm_service.py      # Gemini prompts & JSON parsing
│       ├── transcript_service.py # YouTube transcript fetching
│       ├── pdf_service.py      # Markdown-aware PDF renderer
│       ├── tutor_service.py    # AI tutor logic
│       └── search_service.py   # Semantic transcript search
├── extension/                  # Chrome Extension (React)
│   ├── src/
│   │   ├── sidebar/            # Main React app (Sidebar.jsx, main.jsx)
│   │   ├── content/            # Content script injected into YouTube
│   │   ├── background/         # Service worker
│   │   ├── tabs/               # NotesTab, OutlineTab, AiTutorTab, PdfTab
│   │   ├── components/         # Shared UI (MarkdownRenderer, SidebarHeader, …)
│   │   └── services/           # api.js — all fetch calls to the backend
│   ├── manifest.json
│   ├── sidebar.html
│   ├── vite.config.js
│   └── package.json
├── generated_pdfs/             # Auto-created; stores exported PDFs
├── requirements.txt
└── README.md
```

---

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Python | 3.11+ | [python.org](https://python.org) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | Bundled with Node.js |
| Google Chrome | Latest | Extension requires Chrome / Chromium |
| Gemini API Key | — | [Get one free at Google AI Studio](https://aistudio.google.com/app/apikey) |

---

## Installation

### 1 · Clone the Repository

```bash
git clone https://github.com/your-username/StudyLensAI.git
cd StudyLensAI
```

---

### 2 · Backend Setup

#### a) Create and activate a virtual environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS / Linux:**
```bash
python -m venv venv
source venv/bin/activate
```

#### b) Install Python dependencies

```bash
pip install -r requirements.txt
```

#### c) Create the environment file

Create a file named `.env` inside the `app/` directory:

```
app/.env
```

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> **How to get a Gemini API key:**
> 1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
> 2. Sign in with your Google account
> 3. Click **"Create API key"**
> 4. Copy the key and paste it above

#### d) Start the backend server

```bash
uvicorn app.main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

Verify it works by opening [http://localhost:8000](http://localhost:8000) — you should see:
```json
{"message": "StudyLens Backend Running"}
```

---

### 3 · Extension Setup

#### a) Install Node dependencies

```bash
cd extension
npm install
```

#### b) Build the extension

```bash
npm run build
```

This creates the `extension/dist/` folder — the production-ready extension.

> **For development** (auto-rebuilds on file changes):
> ```bash
> npm run watch
> ```

---

### 4 · Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **"Load unpacked"**
4. Select the `extension/dist/` folder
5. The **StudyLens AI** extension will appear in your toolbar

> ⚠️ Every time you rebuild (`npm run build`), click the **↻ refresh icon** on the extension card in `chrome://extensions` to reload the latest build.

---

## Running the Project

Every time you want to use StudyLens AI, you need both processes running:

**Terminal 1 — Backend:**
```bash
# From the project root (YoutubeNotes/)
venv\Scripts\activate        # Windows
# or: source venv/bin/activate   (macOS/Linux)

uvicorn app.main:app --reload
```

**Terminal 2 — Extension (development only):**
```bash
cd extension
npm run watch
```

Then:
1. Open YouTube in Chrome
2. Navigate to any lecture video
3. Click the **StudyLens AI** tab button on the right edge of the screen (or the purple icon in your toolbar)
4. The sidebar will slide open

---

## API Reference

All endpoints accept and return `application/json`. The backend runs on `http://localhost:8000`.

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `GET` | `/` | — | Health check |
| `POST` | `/generate-notes` | `{"youtube_url": "..."}` | Generate full study pack |
| `POST` | `/generate-outline` | `{"youtube_url": "..."}` | Generate timestamped outline |
| `POST` | `/ask-lecture` | `{"youtube_url": "...", "question": "..."}` | AI tutor Q&A |
| `POST` | `/export-pdf` | `{"youtube_url": "..."}` | Download study pack as PDF |
| `POST` | `/search-lecture` | `{"youtube_url": "...", "query": "..."}` | Semantic transcript search |

Interactive docs available at [http://localhost:8000/docs](http://localhost:8000/docs) when the server is running.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | ✅ Yes | Google Gemini API key from [AI Studio](https://aistudio.google.com) |

---

## Troubleshooting

### ❌ `GEMINI_API_KEY not found`
The backend cannot find your API key. Make sure:
- The file is located at `app/.env` (not the project root)
- The key is set as `GEMINI_API_KEY=your_key_here` (no quotes)
- Your virtual environment is activated

### ❌ `No transcript content found`
The YouTube video either:
- Has no captions / auto-generated captions are disabled
- Is a private or age-restricted video
- Is in a language not supported by the transcript API

Try a different video with captions enabled.

### ❌ Extension not updating after a code change
1. Run `npm run build` in the `extension/` folder
2. Go to `chrome://extensions`
3. Click the **↻ refresh** icon on the StudyLens AI card
4. Hard-refresh the YouTube tab with `Ctrl+Shift+R`

### ❌ `Could not fetch YouTube transcript`
Ensure your backend is running (`uvicorn app.main:app --reload`) before using the extension.

### ❌ Sidebar not appearing
- Make sure you are on a `youtube.com/watch?v=...` URL (not the homepage)
- Click the purple **StudyLens** tab on the right edge of the YouTube page
- If it still doesn't show, go to `chrome://extensions`, refresh the extension, and reload the YouTube tab

---

## License

MIT — feel free to use, modify, and distribute.
