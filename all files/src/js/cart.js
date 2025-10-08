// Cart logic for LUXE
function getCart() { return JSON.parse(localStorage.getItem('cart') || '[]'); }
function setCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)); }
function updateCartCount() {
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
    let cartIcon = document.getElementById('cart-icon-count');
    if (!cartIcon) {
        const nav = document.querySelector('.flex.items-center.space-x-4');
        const icon = document.createElement('div');
        icon.innerHTML = `<span id="cart-icon-count" class="absolute -top-2 -right-2 bg-gold-bg text-black text-xs rounded-full px-2 py-0.5">${count}</span>`;
        nav.querySelector('[data-feather="shopping-bag"]').parentElement.style.position = 'relative';
        nav.querySelector('[data-feather="shopping-bag"]').parentElement.appendChild(icon.firstChild);
    } else {
        cartIcon.textContent = count;
    }
}
function renderCart() {
    const cart = getCart();
    const cartItems = document.getElementById('cart-items');
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-gray-400">Your cart is empty.</p>';
        return;
    }
    cartItems.innerHTML = cart.map((item, idx) => `
        <div class="flex items-center mb-4">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded mr-4">
            <div class="flex-1">
                <div class="font-bold">${item.name}</div>
                <div class="text-gray-400">Qty: ${item.quantity}</div>
                <div class="text-gray-400">$${item.price}</div>
            </div>
            <button data-remove="${idx}" class="ml-4 text-red-400 hover:text-red-600">Remove</button>
        </div>
    `).join('');
}
function showCart() { renderCart(); document.getElementById('cart-modal').classList.remove('hidden'); }
function hideCart() { document.getElementById('cart-modal').classList.add('hidden'); }
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    document.querySelectorAll('[data-feather="shopping-bag"]').forEach(icon => {
        icon.parentElement.addEventListener('click', showCart);
    });
    if(document.getElementById('close-cart')) document.getElementById('close-cart').onclick = hideCart;
    if(document.getElementById('clear-cart')) document.getElementById('clear-cart').onclick = function() { setCart([]); updateCartCount(); renderCart(); };
    if(document.getElementById('cart-items')) document.getElementById('cart-items').onclick = function(e) {
        if (e.target.dataset.remove !== undefined) {
            let cart = getCart();
            cart.splice(Number(e.target.dataset.remove), 1);
            setCart(cart); updateCartCount(); renderCart();
        }
    };
});
