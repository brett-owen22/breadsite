// Simple Node.js server for file uploads
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Enable CORS for local development
app.use(cors());

// Serve static files
app.use(express.static(__dirname));

// Configure multer for file storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, 'documents');

        // Create documents directory if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + '-' + uniqueSuffix + ext);
    }
});

// File filter to only accept certain file types
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'video/mp4',
        'video/quicktime',
        'video/x-msvideo',
        'video/webm'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only documents and videos are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB max file size
    }
});

// Upload endpoint
app.post('/upload', upload.array('files', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const uploadedFiles = req.files.map(file => ({
            originalName: file.originalname,
            filename: file.filename,
            size: file.size,
            mimetype: file.mimetype,
            path: `/documents/${file.filename}`
        }));

        res.json({
            success: true,
            message: `Successfully uploaded ${req.files.length} file(s)`,
            files: uploadedFiles
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed', message: error.message });
    }
});

// Get list of uploaded files
app.get('/api/files', (req, res) => {
    const documentsPath = path.join(__dirname, 'documents');

    if (!fs.existsSync(documentsPath)) {
        return res.json({ files: [] });
    }

    fs.readdir(documentsPath, (err, files) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read files' });
        }

        const fileList = files.map(filename => {
            const filePath = path.join(documentsPath, filename);
            const stats = fs.statSync(filePath);

            return {
                filename,
                size: stats.size,
                uploadDate: stats.birthtime,
                path: `/documents/${filename}`
            };
        });

        res.json({ files: fileList });
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Max size is 100MB.' });
        }
        return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║  BREADSITE UPLOAD SERVER                          ║
║  Status: ONLINE                                   ║
║  Port: ${PORT}                                         ║
║  URL: http://localhost:${PORT}                        ║
║  Upload endpoint: http://localhost:${PORT}/upload     ║
╚═══════════════════════════════════════════════════╝
    `);
});
