// gallery-loader.js — Loads gallery photos from Firestore into portfolio.html

document.addEventListener('DOMContentLoaded', async function() {
    try {
        const snapshot = await db.collection('gallery').orderBy('createdAt', 'desc').get();
        if (snapshot.empty) return;

        // Group by section
        const bySection = { photos: [], books: [], travel: [] };
        snapshot.forEach(doc => {
            const data = doc.data();
            if (bySection[data.section]) {
                bySection[data.section].push(data);
            }
        });

        // ── Photos tab ────────────────────────────────────────────────
        if (bySection.photos.length > 0) {
            const grid = document.querySelector('.gallery-section[data-tab="photos"] .gallery-grid');
            if (grid) {
                grid.innerHTML = ''; // replace placeholders
                bySection.photos.forEach(item => {
                    grid.appendChild(buildGalleryItem(item));
                });
            }
        }

        // ── Books tab — photo grid above the book list ─────────────────
        const booksDynGrid = document.getElementById('books-photo-grid');
        if (booksDynGrid && bySection.books.length > 0) {
            bySection.books.forEach(item => {
                booksDynGrid.appendChild(buildGalleryItem(item));
            });
            booksDynGrid.style.display = 'grid';
        }

        // ── Travel tab — photo grid above the country list ─────────────
        const travelDynGrid = document.getElementById('travel-photo-grid');
        if (travelDynGrid && bySection.travel.length > 0) {
            bySection.travel.forEach(item => {
                travelDynGrid.appendChild(buildGalleryItem(item));
            });
            travelDynGrid.style.display = 'grid';
        }

    } catch (err) {
        console.error('Failed to load gallery:', err);
    }
});

function buildGalleryItem(item) {
    const el = document.createElement('div');
    el.className = 'gallery-item';
    el.innerHTML = `
        <div class="gallery-image">
            <img src="${item.url}" alt="${item.caption || ''}" loading="lazy">
        </div>
        ${item.caption ? `<p class="gallery-caption">${item.caption}</p>` : ''}
    `;
    return el;
}
