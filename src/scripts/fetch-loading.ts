let installed = false;

export function installFetchLoading() {
  if (installed) return;
  installed = true;
  const overlay = document.createElement('div');
  overlay.className = 'fetch-overlay';
  overlay.hidden = true;
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.innerHTML = '<div class="fetch-modal"><span class="fetch-spinner" aria-hidden="true"></span><strong>Memproses permintaan…</strong><span class="fetch-message"></span></div>';
  document.body.append(overlay);
  const message = overlay.querySelector<HTMLElement>('.fetch-message')!;
  const originalFetch = window.fetch.bind(window);
  let pending = 0;
  window.fetch = async (...args) => {
    const url = String(args[0] instanceof Request ? args[0].url : args[0]);
    const method = args[1]?.method || (args[0] instanceof Request ? args[0].method : 'GET');
    message.textContent = url.includes('/api/image') ? 'Mengunggah foto…' : url.includes('/api/catalog') ? method.toUpperCase() === 'GET' ? 'Memuat katalog…' : 'Menyimpan katalog…' : 'Menghubungkan ke layanan…';
    pending++;
    overlay.hidden = false;
    try {
      return await originalFetch(...args);
    } finally {
      pending--;
      if (pending === 0) overlay.hidden = true;
    }
  };
}
