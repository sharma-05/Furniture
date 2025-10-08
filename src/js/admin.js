import '/src/js/main.js';

const list = document.getElementById('list');
fetch('/src/data/products.json').then(r => r.json()).then(products => {
  const overrides = JSON.parse(localStorage.getItem('products_override') || '[]');
  const map = new Map(overrides.map(o => [String(o.id), o]));
  products.forEach(p => {
    const o = map.get(String(p.id)) || {};
    const el = document.createElement('div');
    el.className = 'bg-gray-900 p-4 mb-4 rounded';
    el.innerHTML = `
      <div class="flex items-center gap-4">
        <img src="${p.image}" class="w-24 h-24 object-cover rounded">
        <div class="flex-1">
          <div class="font-bold">${p.name}</div>
          <div class="text-sm text-gray-400">ID: ${p.id}</div>
          <div class="mt-2 grid grid-cols-2 gap-2">
            <input type="text" class="p-2 bg-black border" data-field="image" value="${o.image || p.image}">
            <input type="number" class="p-2 bg-black border" data-field="price" value="${o.price || p.price}">
          </div>
          <div class="mt-2">
            <button class="btn-primary save">Save</button>
            <button class="btn-secondary clear">Clear</button>
          </div>
        </div>
      </div>`;
    list.appendChild(el);
    el.querySelector('.save').addEventListener('click', () => {
      const image = el.querySelector('[data-field=image]').value.trim();
      const price = Number(el.querySelector('[data-field=price]').value) || p.price;
      const stored = JSON.parse(localStorage.getItem('products_override') || '[]');
      const filtered = stored.filter(s => String(s.id) !== String(p.id));
      filtered.push({ id: p.id, image, price });
      localStorage.setItem('products_override', JSON.stringify(filtered));
      alert('Saved override locally. Refresh shop to see changes.');
    });
    el.querySelector('.clear').addEventListener('click', () => {
      const stored = JSON.parse(localStorage.getItem('products_override') || '[]');
      const filtered = stored.filter(s => String(s.id) !== String(p.id));
      localStorage.setItem('products_override', JSON.stringify(filtered));
      alert('Cleared override for this product. Refresh shop.');
    });
  });
});
