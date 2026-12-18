const imageField = { label: 'Foto', name: 'image', widget: 'image' };

window.addEventListener('load', () => {
  const loading = document.querySelector('#loading');
  if (typeof window.initCMS !== 'function') {
    loading.textContent = 'Pengelola katalog gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.';
    return;
  }
  loading.remove();
  window.initCMS({ config: {
    backend: {
      name: 'github',
      repo: 'makbar666/kue-basah',
      branch: 'main',
      base_url: window.location.origin,
      auth_endpoint: 'api/auth'
    },
    media_folder: 'public/images',
    public_folder: '/images',
    publish: true,
    collections: [{
      name: 'catalog',
      label: 'Katalog',
      files: [{
        name: 'products',
        label: 'Daftar kue',
        file: 'src/data/catalog.json',
        fields: [{
          label: 'Produk', name: 'products', widget: 'list', summary: '{{fields.name}}',
          fields: [
            { label: 'Nama kue', name: 'name', widget: 'string' },
            { label: 'Rasa / bahan singkat', name: 'detail', widget: 'string' },
            { label: 'Deskripsi', name: 'description', widget: 'text' },
            { label: 'Kategori', name: 'kind', widget: 'select', options: ['Manis', 'Gurih'] },
            { label: 'Foto produk', name: 'images', widget: 'list', field: imageField, min: 1,
              hint: 'Unggah minimal satu foto. Foto pertama menjadi gambar utama.' }
          ]
        }]
      }]
    }]
  }});
});
