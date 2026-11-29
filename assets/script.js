document.addEventListener('DOMContentLoaded', () => {

    const toggle = document.querySelector('.theme-toggle');
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    updateToggleIcon(saved);

    if (toggle) {
        toggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            updateToggleIcon(next);
        });
    }

    function updateToggleIcon(theme) {
        const moon = document.querySelector('.icon-moon');
        const sun = document.querySelector('.icon-sun');
        if (!moon || !sun) return;
        if (theme === 'dark') {
            moon.style.display = 'none';
            sun.style.display = 'block';
        } else {
            moon.style.display = 'block';
            sun.style.display = 'none';
        }
    }

    const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');
    const currentPath = window.location.pathname.replace(/\/$/, '') || '/';

    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname.replace(/\/$/, '') || '/';
        if (linkPath === currentPath) {
            link.classList.add('active');
        }
    });

    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    const closeBtn = document.querySelector('.mobile-menu-close');

    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
        closeBtn.addEventListener('click', () => mobileMenu.classList.remove('open'));
    }
});

// ----- photos: pulled live from a public google drive folder, newest first by date taken -----
// only runs on pages that have a <div id="photos">
(() => {
    const grid = document.getElementById('photos');
    if (!grid) return;

    const DRIVE_FOLDER = '1iwqxLPfx0acTE1Swoa8pQjOPz3PYN97d';   // the long id at the end of the folder's URL
    const DRIVE_KEY    = 'AIzaSyC4tEd9nYK9htHNy1jevaqKPwWOL_ESA8k';   // drive api key, restricted to shlokabhattacharyya.github.io/*

    fetch(`https://www.googleapis.com/drive/v3/files?q='${DRIVE_FOLDER}'+in+parents+and+mimeType+contains+'image/'+and+trashed=false&fields=files(id,createdTime,imageMediaMetadata(time,width,height,rotation))&pageSize=200&key=${DRIVE_KEY}`)
        .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(d => {
            // EXIF time looks like "2026:11:08 14:32:10"; fall back to upload time if a photo has none
            const when = f => f.imageMediaMetadata && f.imageMediaMetadata.time
                ? new Date(f.imageMediaMetadata.time.replace(/^(\d{4}):(\d{2}):(\d{2})/, '$1-$2-$3'))
                : new Date(f.createdTime);
            // width/height go on each <img> so the grid is laid out before anything downloads (no jumping)
            const size = f => {
                const m = f.imageMediaMetadata || {};
                const turned = m.rotation === 1 || m.rotation === 3;
                return { w: (turned ? m.height : m.width) || 4, h: (turned ? m.width : m.height) || 3 };
            };
            const files = (d.files || []).map(f => ({ id: f.id, date: when(f), ...size(f) })).sort((a, b) => b.date - a.date);
            if (!files.length) { grid.textContent = 'no photos yet.'; return; }
            grid.innerHTML = files
                .map(f => `<img src="https://drive.google.com/thumbnail?id=${f.id}&sz=w800" width="${f.w}" height="${f.h}" alt="" loading="lazy" decoding="async">`).join('');
            grid.querySelectorAll('img').forEach(img => {
                const done = () => img.classList.add('loaded');
                img.complete ? done() : img.addEventListener('load', done);
            });
        })
        .catch(() => { grid.textContent = 'photos are taking a nap.'; });
})();