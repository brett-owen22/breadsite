// Admin Dashboard JavaScript

// ── localStorage helpers ───────────────────────────────────────────────────

const POSTS_KEY = 'breadsite_posts';

function getPosts() {
    return JSON.parse(localStorage.getItem(POSTS_KEY) || '[]');
}

function savePosts(posts) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Load existing posts into the table ────────────────────────────────────

function loadAdminPosts() {
    const posts = getPosts();
    if (posts.length === 0) return;

    const tbody = document.querySelector('#blog-section .data-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    posts.forEach(post => {
        const tr = createPostRow(post.id, post.title, post.category, post.status, post.date);
        tbody.appendChild(tr);
    });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function createPostRow(postId, title, category, status, date) {
    const tr = document.createElement('tr');
    tr.dataset.postId = postId;
    tr.innerHTML = `
        <td>${title}</td>
        <td>${category}</td>
        <td><span class="badge ${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
        <td>${date}</td>
        <td>
            <button class="action-btn edit">Edit</button>
            <button class="action-btn delete">Delete</button>
        </td>
    `;
    bindRowActions(tr);
    return tr;
}

// ── Row actions (edit / delete) ───────────────────────────────────────────

function bindRowActions(row) {
    const editBtn   = row.querySelector('.action-btn.edit');
    const deleteBtn = row.querySelector('.action-btn.delete');

    if (editBtn) {
        editBtn.addEventListener('click', () => {
            const newPostModal = document.getElementById('newPostModal');
            const savePostBtn  = document.getElementById('savePostBtn');
            const postId       = row.dataset.postId;
            const post         = getPosts().find(p => p.id === postId);

            document.getElementById('postTitle').value    = post ? post.title   : '';
            document.getElementById('postContent').value  = post ? post.content : '';
            document.getElementById('postCategory').value = post ? post.category : 'All Posts';
            document.getElementById('postStatus').value   = post ? post.status  : 'published';
            newPostModal.classList.add('active');

            savePostBtn.onclick = () => {
                const newTitle   = document.getElementById('postTitle').value.trim();
                const newCat     = document.getElementById('postCategory').value;
                const newContent = document.getElementById('postContent').value.trim();
                const newStatus  = document.getElementById('postStatus').value;
                if (!newTitle) return;

                const posts = getPosts();
                const idx   = posts.findIndex(p => p.id === postId);
                if (idx !== -1) {
                    posts[idx] = { ...posts[idx], title: newTitle, category: newCat, content: newContent, status: newStatus };
                    savePosts(posts);
                }

                row.querySelector('td:first-child').textContent = newTitle;
                row.querySelector('td:nth-child(2)').textContent = newCat;
                row.querySelector('.badge').className   = `badge ${newStatus}`;
                row.querySelector('.badge').textContent = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
                newPostModal.classList.remove('active');
                savePostBtn.onclick = null;
            };
        });
    }

    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            const name   = row.querySelector('td:first-child')?.textContent || 'this item';
            const postId = row.dataset.postId;
            if (confirm(`Delete "${name}"?`)) {
                savePosts(getPosts().filter(p => p.id !== postId));
                row.style.transition = 'opacity 0.3s ease';
                row.style.opacity    = '0';
                setTimeout(() => row.remove(), 300);
            }
        });
    }
}

// ── Main init ──────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', function() {

    loadAdminPosts();

    // ── Menu card navigation ──────────────────────────────────────────
    const menuCards       = document.querySelectorAll('.menu-card');
    const adminMenu       = document.getElementById('adminMenu');
    const adminSections   = document.getElementById('adminSections');
    const sectionContents = document.querySelectorAll('.section-content');
    const backBtn         = document.getElementById('backBtn');

    menuCards.forEach(card => {
        card.addEventListener('click', () => {
            const targetSection = card.getAttribute('data-section');
            adminMenu.style.display     = 'none';
            adminSections.style.display = 'block';
            sectionContents.forEach(c => c.classList.remove('active'));
            document.getElementById(`${targetSection}-section`).classList.add('active');
        });
    });

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            adminMenu.style.display     = 'block';
            adminSections.style.display = 'none';
            sectionContents.forEach(c => c.classList.remove('active'));
        });
    }

    // ── Gallery admin tabs ────────────────────────────────────────────
    const galleryTabBtns  = document.querySelectorAll('.gallery-tab-btn');
    const galleryContents = document.querySelectorAll('.gallery-admin-content');

    galleryTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-gallery');
            galleryTabBtns.forEach(b => b.classList.remove('active'));
            galleryContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.querySelector(`.gallery-admin-content[data-gallery="${target}"]`).classList.add('active');
        });
    });

    // ── Blog Post Modal ───────────────────────────────────────────────
    const newPostModal   = document.getElementById('newPostModal');
    const newPostBtn     = document.getElementById('newPostBtn');
    const closePostModal = document.getElementById('closePostModal');
    const cancelPostBtn  = document.getElementById('cancelPostBtn');
    const savePostBtn    = document.getElementById('savePostBtn');

    function openPostModal() {
        document.getElementById('postTitle').value    = '';
        document.getElementById('postContent').value  = '';
        document.getElementById('postCategory').value = 'All Posts';
        document.getElementById('postStatus').value   = 'published';
        newPostModal.classList.add('active');
    }

    function closePost() {
        newPostModal.classList.remove('active');
        savePostBtn.onclick = null;
    }

    if (newPostBtn)     newPostBtn.addEventListener('click', openPostModal);
    if (closePostModal) closePostModal.addEventListener('click', closePost);
    if (cancelPostBtn)  cancelPostBtn.addEventListener('click', closePost);

    newPostModal.addEventListener('click', e => {
        if (e.target === newPostModal) closePost();
    });

    if (savePostBtn) {
        savePostBtn.addEventListener('click', () => {
            if (savePostBtn.onclick) return; // edit handler takes priority

            const title    = document.getElementById('postTitle').value.trim();
            const category = document.getElementById('postCategory').value;
            const content  = document.getElementById('postContent').value.trim();
            const status   = document.getElementById('postStatus').value;

            if (!title) {
                document.getElementById('postTitle').classList.add('input-error');
                document.getElementById('postTitle').focus();
                return;
            }

            const today = new Date().toISOString().split('T')[0];
            const id    = generateId();
            const posts = getPosts();
            posts.unshift({ id, title, category, content, status, date: today });
            savePosts(posts);

            const tbody = document.querySelector('#blog-section .data-table tbody');
            tbody.prepend(createPostRow(id, title, category, status, today));
            closePost();
        });
    }

    // ── File view / delete buttons ────────────────────────────────────
    document.querySelectorAll('.file-item .action-btn.view').forEach(btn => {
        btn.addEventListener('click', e => {
            const fileName = e.target.closest('.file-item').querySelector('.file-name').textContent;
            alert(`Opening: ${fileName}`);
        });
    });

    document.querySelectorAll('.file-item .action-btn.delete').forEach(btn => {
        btn.addEventListener('click', e => {
            const fileItem = e.target.closest('.file-item');
            const fileName = fileItem.querySelector('.file-name').textContent;
            if (confirm(`Delete "${fileName}"?`)) {
                fileItem.style.transition = 'opacity 0.3s ease';
                fileItem.style.opacity    = '0';
                setTimeout(() => fileItem.remove(), 300);
            }
        });
    });

    // ── Settings save ─────────────────────────────────────────────────
    const settingsSaveBtn = document.querySelector('.settings-form .admin-btn.primary');
    if (settingsSaveBtn) {
        settingsSaveBtn.addEventListener('click', e => {
            e.preventDefault();
            const original = settingsSaveBtn.textContent;
            settingsSaveBtn.textContent = 'Saving...';
            settingsSaveBtn.disabled    = true;
            setTimeout(() => {
                settingsSaveBtn.textContent = original;
                settingsSaveBtn.disabled    = false;
                alert('Settings saved!');
            }, 800);
        });
    }

    // ── Logout ────────────────────────────────────────────────────────
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', e => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                window.location.href = 'index.html';
            }
        });
    }

    // ── Terminal typing effect ────────────────────────────────────────
    const systemStatus = document.querySelector('.system-status');
    if (systemStatus) {
        const statusIndicator = systemStatus.querySelector('.status-indicator');
        const originalText    = ' All Systems Operational';
        const span            = document.createElement('span');
        systemStatus.innerHTML = '';
        if (statusIndicator) systemStatus.appendChild(statusIndicator);
        systemStatus.appendChild(span);

        let i = 0;
        setTimeout(function type() {
            if (i < originalText.length) {
                span.textContent += originalText[i++];
                setTimeout(type, 45);
            }
        }, 500);
    }
});
