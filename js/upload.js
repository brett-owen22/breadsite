// Terminal Upload System
class TerminalUpload {
    constructor() {
        this.files = [];
        this.uploadZone = document.getElementById('uploadZone');
        this.fileInput = document.getElementById('fileInput');
        this.fileList = document.getElementById('fileList');
        this.uploadBtn = document.getElementById('uploadBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.terminalLog = document.getElementById('terminalLog');

        this.init();
    }

    init() {
        // Click to browse
        this.uploadZone.addEventListener('click', () => {
            this.fileInput.click();
        });

        // File input change
        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });

        // Drag and drop events
        this.uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadZone.classList.add('drag-over');
        });

        this.uploadZone.addEventListener('dragleave', () => {
            this.uploadZone.classList.remove('drag-over');
        });

        this.uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadZone.classList.remove('drag-over');
            this.handleFiles(e.dataTransfer.files);
        });

        // Button events
        this.uploadBtn.addEventListener('click', () => {
            this.uploadFiles();
        });

        this.clearBtn.addEventListener('click', () => {
            this.clearQueue();
        });

        this.log('SYSTEM INITIALIZED', 'success');
    }

    handleFiles(fileList) {
        const newFiles = Array.from(fileList);

        newFiles.forEach(file => {
            // Check if file type is allowed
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

            if (allowedTypes.includes(file.type) || this.isAllowedExtension(file.name)) {
                this.files.push({
                    file: file,
                    id: Date.now() + Math.random(),
                    status: 'pending'
                });
                this.log(`FILE ADDED: ${file.name} (${this.formatFileSize(file.size)})`, 'info');
            } else {
                this.log(`ERROR: ${file.name} - UNSUPPORTED FILE TYPE`, 'error');
            }
        });

        this.renderFileList();
        this.updateUploadButton();
    }

    isAllowedExtension(filename) {
        const allowedExtensions = ['.pdf', '.doc', '.docx', '.txt', '.mp4', '.mov', '.avi', '.webm'];
        return allowedExtensions.some(ext => filename.toLowerCase().endsWith(ext));
    }

    renderFileList() {
        this.fileList.innerHTML = '';

        this.files.forEach(fileObj => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';

            const fileIcon = this.getFileIcon(fileObj.file.type, fileObj.file.name);

            fileItem.innerHTML = `
                <div class="file-info">
                    <div class="file-icon">${fileIcon}</div>
                    <div class="file-details">
                        <h4>${fileObj.file.name}</h4>
                        <p>${this.formatFileSize(fileObj.file.size)} | ${this.getFileType(fileObj.file.type, fileObj.file.name)}</p>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="file-remove" data-id="${fileObj.id}">✕ REMOVE</button>
                </div>
            `;

            // Add remove event listener
            const removeBtn = fileItem.querySelector('.file-remove');
            removeBtn.addEventListener('click', () => {
                this.removeFile(fileObj.id);
            });

            this.fileList.appendChild(fileItem);
        });
    }

    getFileIcon(type, filename) {
        if (type.startsWith('video/') || filename.toLowerCase().match(/\.(mp4|mov|avi|webm)$/)) {
            return '▶';
        } else if (type.includes('pdf') || filename.toLowerCase().endsWith('.pdf')) {
            return '📄';
        } else if (type.includes('word') || filename.toLowerCase().match(/\.(doc|docx)$/)) {
            return '📝';
        } else if (type.includes('text') || filename.toLowerCase().endsWith('.txt')) {
            return '📃';
        }
        return '📁';
    }

    getFileType(type, filename) {
        if (type.startsWith('video/') || filename.toLowerCase().match(/\.(mp4|mov|avi|webm)$/)) {
            return 'VIDEO';
        } else if (type.includes('pdf') || filename.toLowerCase().endsWith('.pdf')) {
            return 'PDF DOCUMENT';
        } else if (type.includes('word') || filename.toLowerCase().match(/\.(doc|docx)$/)) {
            return 'WORD DOCUMENT';
        } else if (type.includes('text') || filename.toLowerCase().endsWith('.txt')) {
            return 'TEXT FILE';
        }
        return 'DOCUMENT';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    removeFile(id) {
        const file = this.files.find(f => f.id === id);
        if (file) {
            this.log(`FILE REMOVED: ${file.file.name}`, 'info');
            this.files = this.files.filter(f => f.id !== id);
            this.renderFileList();
            this.updateUploadButton();
        }
    }

    clearQueue() {
        if (this.files.length === 0) {
            this.log('NO FILES IN QUEUE', 'info');
            return;
        }

        const count = this.files.length;
        this.files = [];
        this.renderFileList();
        this.updateUploadButton();
        this.log(`CLEARED ${count} FILE(S) FROM QUEUE`, 'success');
    }

    updateUploadButton() {
        this.uploadBtn.disabled = this.files.length === 0;
    }

    async uploadFiles() {
        if (this.files.length === 0) return;

        this.uploadBtn.disabled = true;
        this.log(`STARTING UPLOAD OF ${this.files.length} FILE(S)...`, 'info');

        const formData = new FormData();

        // Add all files to FormData
        this.files.forEach(fileObj => {
            formData.append('files', fileObj.file);
        });

        try {
            // Upload to server
            this.log(`TRANSMITTING FILES TO SERVER...`, 'info');

            const response = await fetch('http://localhost:3000/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();

                // Log each uploaded file
                result.files.forEach(file => {
                    this.log(`✓ UPLOADED: ${file.originalName}`, 'success');
                });

                this.log(`ALL FILES UPLOADED SUCCESSFULLY`, 'success');
                this.log(`FILES SAVED TO: /documents/`, 'info');

                // Clear the queue after successful upload
                setTimeout(() => {
                    this.clearQueue();
                    this.uploadBtn.disabled = false;
                }, 1500);
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Upload failed');
            }
        } catch (error) {
            this.log(`ERROR: ${error.message}`, 'error');
            this.log(`Make sure the server is running (npm start)`, 'error');
            this.uploadBtn.disabled = false;
        }
    }

    // Alternative: Upload files one by one with progress
    async uploadFileIndividually(file, onProgress) {
        const formData = new FormData();
        formData.append('files', file);

        try {
            const response = await fetch('http://localhost:3000/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Upload failed');
            }
        } catch (error) {
            throw error;
        }
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;

        let prefix = '';
        switch(type) {
            case 'success':
                prefix = '[OK]';
                break;
            case 'error':
                prefix = '[ERROR]';
                break;
            case 'info':
                prefix = '[INFO]';
                break;
        }

        logEntry.textContent = `[${timestamp}] ${prefix} ${message}`;
        this.terminalLog.appendChild(logEntry);

        // Auto-scroll to bottom
        this.terminalLog.scrollTop = this.terminalLog.scrollHeight;
    }
}

// Initialize the upload system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TerminalUpload();
});
