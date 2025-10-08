// Product page logic for LUXE
function getProductFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
        id: params.get('id') || Date.now().toString(),
        name: params.get('name') || 'Modern Lounge Chair',
        price: Number(params.get('price') || 1299),
        image: params.get('image') || 'https://images.unsplash.com/photo-1549187774-b4e9b0445b7f?q=80&w=1200&auto=format&fit=crop&crop=entropy',
        desc: params.get('desc') || 'Handcrafted leather seating'
    };
}

const product = getProductFromUrl();

document.addEventListener('DOMContentLoaded', function() {
    const imgEl = document.getElementById('main-product-image');
    if (imgEl) {
        imgEl.alt = product.name;
        imgEl.width = 1200; imgEl.height = 675;
        try {
            const url = new URL(product.image);
            const src1 = product.image;
            url.searchParams.set('w', '1200');
            const src2 = url.toString();
            imgEl.src = src1;
            imgEl.srcset = `${src1} 1x, ${src2} 2x`;
        } catch (e) {
            imgEl.src = product.image;
        }
    }
    const title = document.getElementById('product-title'); if (title) title.textContent = product.name;
    const desc = document.getElementById('product-desc'); if (desc) desc.textContent = product.desc;
    const priceEl = document.getElementById('product-price'); if (priceEl) priceEl.textContent = `$${product.price}`;

    // Add to Cart — use global addToCart if available
    const addBtn = document.getElementById('add-to-cart');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const item = { id: product.id, name: product.name, price: product.price, image: product.image };
            if (window.addToCart) {
                window.addToCart(item);
            } else {
                // fallback: simple localStorage update
                let cart = JSON.parse(localStorage.getItem('cart') || '[]');
                const idx = cart.findIndex(i => i.id === item.id || i.name === item.name);
                if (idx > -1) cart[idx].quantity += 1;
                else cart.push({ ...item, quantity: 1 });
                localStorage.setItem('cart', JSON.stringify(cart));
                if (window.updateCartCount) window.updateCartCount();
            }
        });
    }
});
