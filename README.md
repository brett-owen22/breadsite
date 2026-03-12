# Breadsite Upload Server Setup

## Prerequisites

You need Node.js installed on your computer. Check if you have it:

```bash
node --version
npm --version
```

If not installed, download from: https://nodejs.org/

## Installation

1. Open Terminal and navigate to the Breadsite directory:

```bash
cd "/Users/brettowen/Coding Bread/Breadsite"
```

2. Install the required packages:

```bash
npm install
```

This will install:
- **express** - Web server framework
- **multer** - File upload handling
- **cors** - Cross-origin resource sharing

## Running the Server

### Option 1: Start the server

```bash
npm start
```

### Option 2: Development mode (auto-restart on changes)

```bash
npm run dev
```

You should see:

```
╔═══════════════════════════════════════════════════╗
║  BREADSITE UPLOAD SERVER                          ║
║  Status: ONLINE                                   ║
║  Port: 3000                                       ║
║  URL: http://localhost:3000                       ║
║  Upload endpoint: http://localhost:3000/upload    ║
╚═══════════════════════════════════════════════════╝
```

## Using the Upload Terminal

1. Make sure the server is running (see above)
2. Open upload.html in your browser: http://localhost:3000/upload.html
3. Drag and drop files or click to browse
4. Click "UPLOAD FILES" - they will be saved to the /documents/ folder

## File Upload Limits

- **Max file size:** 100MB per file
- **Max files:** 10 files at once
- **Allowed types:**
  - Documents: PDF, DOC, DOCX, TXT
  - Videos: MP4, MOV, AVI, WEBM

## Troubleshooting

### "Cannot find module" error
Run: npm install

### Upload fails with error
1. Check the server terminal for errors
2. Check browser console (F12) for errors
3. Make sure the server is running on port 3000

## Stopping the Server

Press Ctrl + C in the terminal where the server is running.
