// blog-loader.js — Loads published blog posts from localStorage into blog.html

document.addEventListener('DOMContentLoaded', function() {
    const posts     = JSON.parse(localStorage.getItem('breadsite_posts') || '[]');
    const published = posts.filter(p => p.status === 'published');

    if (published.length === 0) return;

    const blogGrid = document.querySelector('.blog-grid');
    if (!blogGrid) return;

    blogGrid.innerHTML = '';

    published.forEach(post => {
        const date = post.date
            ? new Date(post.date + 'T00:00:00').toLocaleDateString('en-US', {
                year: 'numeric', month: 'long', day: 'numeric'
              })
            : '';

        const preview = post.content
            ? post.content.substring(0, 150) + (post.content.length > 150 ? '...' : '')
            : '';

        const article = document.createElement('article');
        article.className = 'blog-post';
        article.innerHTML = `
            <h3>${post.title}</h3>
            <p class="post-meta">Posted on ${date}</p>
            <p>${preview}</p>
            <a href="post.html?id=${post.id}" class="read-more">Read More <i class="fa-solid fa-arrow-right"></i></a>
        `;
        blogGrid.appendChild(article);
    });
});
