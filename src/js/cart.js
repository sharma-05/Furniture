// Cart logic for LUXE - clean ES module
const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');

const setCart = (cart) => localStorage.setItem('cart', JSON.stringify(cart));

// Normalize cart: merge items by id, or by normalized name, or by image URL. Return normalized array and persist.
const normalizeCart = () => {
    const raw = getCart();
    const result = [];
    const normalizeName = (n) => (n || '').toString().trim().toLowerCase();
    raw.forEach(item => {
        if (!item) return;
        const id = item.id !== undefined && item.id !== null ? String(item.id) : null;
        const nameKey = normalizeName(item.name);
        const imageKey = item.image ? String(item.image) : null;

        // Try to find an existing match
        let found = null;
        if (id) found = result.find(r => String(r.id) === id);
        if (!found && nameKey) found = result.find(r => normalizeName(r.name) === nameKey);
        if (!found && imageKey) found = result.find(r => r.image === imageKey);

        const qty = Number(item.quantity) || 0;
        if (found) {
            found.quantity = (Number(found.quantity) || 0) + qty;
            // prefer a non-empty image if current doesn't have one
            if ((!found.image || found.image === '') && item.image) found.image = item.image;
            // prefer latest price if different and valid
            if (item.price !== undefined && !isNaN(Number(item.price))) found.price = Number(item.price);
        } else {
            result.push({
                id: id || nameKey || imageKey || String(Date.now()),
                name: item.name || 'Product',
                price: item.price !== undefined ? Number(item.price) : 0,
                image: item.image || '',
                quantity: qty
            });
        }
    });

    setCart(result);
    return result;
};

// Run a migration once on load to normalize any legacy cart entries
const runInitialNormalization = () => {
    try {
        normalizeCart();
    } catch (e) {
        // ignore
        console.warn('normalizeCart initial run failed', e);
    }
};

const formatPrice = (price) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

const showNotification = (message) => {
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-4 right-4 bg-[#D4AF37] text-black px-6 py-3 rounded-lg transform translate-y-4 opacity-0 transition-all duration-300 z-50';
    notification.textContent = message;
    document.body.appendChild(notification);
    requestAnimationFrame(() => notification.classList.remove('translate-y-4', 'opacity-0'));
    setTimeout(() => {
        notification.classList.add('translate-y-4', 'opacity-0');
        setTimeout(() => notification.remove(), 300);
    }, 2000);
};

const updateCartDisplay = () => {
    const cart = normalizeCart();
    const cartItems = document.getElementById('cart-items');
    const subtotalElement = document.getElementById('cart-subtotal');
    if (!cartItems) return;
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="text-center py-8"><p class="text-gray-400">Your cart is empty</p></div>';
        if (subtotalElement) subtotalElement.textContent = formatPrice(0);
        return;
    }
    let subtotal = 0;
    cartItems.innerHTML = cart.map(item => {
        const total = item.price * item.quantity;
        subtotal += total;
        return `
            <div class="flex gap-4 items-center py-3 border-b border-gray-800">
                <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg">
                <div class="flex-1">
                    <h4 class="font-semibold">${item.name}</h4>
                    <p class="text-sm text-gray-400">Quantity: ${item.quantity}</p>
                    <p class="font-semibold gold-accent">${formatPrice(total)}</p>
                </div>
                <div class="flex flex-col gap-2 items-center">
                    <button data-increase="${item.id}" class="text-gray-400 hover:text-white">+</button>
                    <button data-decrease="${item.id}" class="text-gray-400 hover:text-white">-</button>
                </div>
            </div>`;
    }).join('');
    if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
    if (window.feather) window.feather.replace();
};

const updateCartCount = () => {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const count = normalizeCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    cartCountElements.forEach(el => {
        el.textContent = count;
        el.classList.toggle('hidden', count === 0);
    });
};

const showCart = () => {
    const cartModal = document.getElementById('cart-modal');
    if (!cartModal) return;
    cartModal.classList.remove('hidden', 'opacity-0');
    document.body.style.overflow = 'hidden';
    updateCartDisplay();
};

const hideCart = () => {
    const cartModal = document.getElementById('cart-modal');
    if (!cartModal) return;
    cartModal.classList.add('opacity-0');
    setTimeout(() => {
        cartModal.classList.add('hidden');
        document.body.style.overflow = '';
    }, 300);
};

const updateQuantity = (productId, newQuantity) => {
    const cart = getCart();
    const index = cart.findIndex(i => i.id === productId);
    if (index === -1) return;
    if (newQuantity <= 0) cart.splice(index, 1);
    else cart[index].quantity = newQuantity;
    setCart(cart);
    updateCartDisplay();
    updateCartCount();
};

const addToCart = (product) => {
    const cart = getCart();
    // ensure id is a string and present
    const pid = (product.id !== undefined && product.id !== null) ? String(product.id) : String(product.name || Date.now());
    // try to find existing item by id first, fallback to name
    const idx = cart.findIndex(i => String(i.id) === pid || (i.name && product.name && i.name === product.name));
    if (idx > -1) cart[idx].quantity = (Number(cart[idx].quantity) || 0) + 1;
    else cart.push({ ...product, id: pid, quantity: 1 });
    setCart(cart);
    updateCartCount();
    updateCartDisplay();
    showNotification('Item added to cart');
    showCart();
};

// Initialize cart UI interactions
const initCart = () => {
    // wire cart icon buttons
    document.querySelectorAll('[data-feather="shopping-bag"]').forEach(icon => {
        const btn = icon.closest('button') || icon.parentElement;
        if (btn) btn.addEventListener('click', showCart);
    });

    // delegate increase/decrease inside cart
    const cartItems = document.getElementById('cart-items');
    if (cartItems) {
        cartItems.addEventListener('click', (e) => {
            const increase = e.target.closest('[data-increase]');
            const decrease = e.target.closest('[data-decrease]');
            if (increase) {
                const id = increase.getAttribute('data-increase');
                const cart = getCart();
                const item = cart.find(i => i.id === id);
                if (item) updateQuantity(id, item.quantity + 1);
            } else if (decrease) {
                const id = decrease.getAttribute('data-decrease');
                const cart = getCart();
                const item = cart.find(i => i.id === id);
                if (item) updateQuantity(id, item.quantity - 1);
            }
        });
    }

    // close and clear buttons
    const closeBtn = document.getElementById('close-cart');
    if (closeBtn) closeBtn.addEventListener('click', hideCart);
    const clearBtn = document.getElementById('clear-cart');
    if (clearBtn) clearBtn.addEventListener('click', () => { setCart([]); updateCartCount(); updateCartDisplay(); });

    updateCartCount();
};

// Expose functions globally for non-module usage
window.addToCart = addToCart;
window.showCart = showCart;
window.hideCart = hideCart;
window.updateQuantity = updateQuantity;

// Expose useful formatters for pages that reference them directly
window.formatPrice = formatPrice;
window.showNotification = showNotification;

// Note: functions are exposed on window for non-module usage. No named exports to avoid import-analysis issues.

// Auto-init when DOM is ready
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCart);
else initCart();

// Expose utility accessors
window.getCart = getCart;
window.setCart = setCart;
window.normalizeCart = normalizeCart;
// refreshCart: re-run normalization and update UI
window.refreshCart = () => { normalizeCart(); updateCartCount(); updateCartDisplay(); };

// Keep cart in sync across tabs and when page regains focus
window.addEventListener('storage', (e) => {
    if (e.key === 'cart') {
        updateCartCount();
        updateCartDisplay();
    }
});
window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        try { normalizeCart(); updateCartCount(); updateCartDisplay(); } catch (e) {}
    }
});

// initial normalization
runInitialNormalization();

// expose utilities for other modules/pages
window.formatPrice = formatPrice;
window.showNotification = (msg) => showNotification(msg);
