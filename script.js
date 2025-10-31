// Theme handling (saved to localStorage)
const themeToggle = document.getElementById('themeToggle');
const current = localStorage.getItem('silicio_theme') || 'dark';
document.documentElement.setAttribute('data-theme', current);

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('silicio_theme', next);
});

// File upload and local posts
const filesInput = document.getElementById('files');
const filesPreview = document.getElementById('filesPreview');
const postsEl = document.getElementById('posts');
let staged = [];

filesInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  for (const f of files) {
    const data = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(f); });
    staged.push({ type: f.type.startsWith('video') ? 'video' : 'image', data });
  }
  renderPreview();
});

function renderPreview() {
  filesPreview.innerHTML = '';
  staged.forEach((f, i) => {
    const d = document.createElement('div'); d.className = 'thumb';
    const el = f.type === 'image' ? document.createElement('img') : document.createElement('video');
    el.src = f.data; if (f.type === 'video') { el.muted = true; el.loop = true; el.autoplay = true; }
    const rm = document.createElement('button'); rm.className = 'remove'; rm.textContent = '✕';
    rm.onclick = () => { staged.splice(i, 1); renderPreview(); };
    d.append(el, rm); filesPreview.append(d);
  });
}

// Publish local
document.getElementById('publish').addEventListener('click', () => {
  const title = document.getElementById('title').value.trim();
  const body = document.getElementById('body').value.trim();
  if (!title && !body && staged.length === 0) { alert('Adicione conteúdo ou arquivos.'); return; }
  const posts = JSON.parse(localStorage.getItem('silicio_posts') || '[]');
  posts.unshift({ id: Date.now(), title, body, media: staged });
  localStorage.setItem('silicio_posts', JSON.stringify(posts));
  document.getElementById('title').value = '';
  document.getElementById('body').value = '';
  staged = []; renderPreview(); renderPosts();
});

// Clear all
document.getElementById('clearAll').addEventListener('click', () => {
  if (!confirm('Deseja excluir todas as publicações locais?')) return;
  localStorage.removeItem('silicio_posts'); renderPosts();
});

function renderPosts() {
  const posts = JSON.parse(localStorage.getItem('silicio_posts') || '[]');
  postsEl.innerHTML = '';
  if (!posts.length) { postsEl.innerHTML = '<p style="color:#bfaedb;text-align:center;">Nenhuma publicação.</p>'; return; }
  posts.forEach(p => {
    const d = document.createElement('div'); d.className = 'post';
    d.innerHTML = `<h3 class="post-title">${p.title || 'Sem título'}</h3>
                   <div class="post-meta">${new Date(p.id).toLocaleString()}</div>
                   <p>${p.body || ''}</p>`;
    if (p.media?.length) {
      const g = document.createElement('div'); g.className = 'grid-media';
      p.media.forEach(m => {
        const el = m.type === 'image' ? document.createElement('img') : document.createElement('video');
        el.src = m.data; if (m.type === 'video') el.controls = true;
        g.appendChild(el);
      });
      d.appendChild(g);
    }
    postsEl.appendChild(d);
  });
}
renderPosts();
