// Product page logic for LUXE
function getProductFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return {
        name: params.get('name') || 'Modern Lounge Chair',
        price: params.get('price') || '1299',
        image: params.get('image') || 'http://static.photos/furniture/640x360/10',
        desc: params.get('desc') || 'Handcrafted leather seating'
    };
}
const product = getProductFromUrl();
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('main-product-image').src = product.image;
    document.getElementById('main-product-image').alt = product.name;
    document.getElementById('product-title').textContent = product.name;
    document.getElementById('product-desc').textContent = product.desc;
    document.getElementById('product-price').textContent = `$${product.price}`;
    // Add to Cart
    if(document.getElementById('add-to-cart')) {
        document.getElementById('add-to-cart').onclick = function() {
            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            let idx = cart.findIndex(item => item.name === product.name);
            if (idx > -1) { cart[idx].quantity += 1; }
            else { cart.push({ name: product.name, price: product.price, image: product.image, quantity: 1 }); }
            localStorage.setItem('cart', JSON.stringify(cart));
            if(window.updateCartCount) updateCartCount();
        };
    }
});
