import { getCart, formatPrice, showNotification } from './cart.js';

const initCheckout = () => {
    // Display cart items in checkout
    const displayCartItems = () => {
        const cart = getCart();
        const cartItemsContainer = document.getElementById('cart-items');
        const subtotalElement = document.getElementById('subtotal');
        const taxElement = document.getElementById('tax');
        const totalElement = document.getElementById('total');

        if (!cartItemsContainer) return;

        let subtotal = 0;

        cartItemsContainer.innerHTML = cart.map(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            return `
                <div class="flex justify-between items-center py-4 border-b">
                    <div class="flex items-center gap-4">
                        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover">
                        <div>
                            <h3 class="font-medium">${item.name}</h3>
                            <p class="text-sm text-gray-600">Quantity: ${item.quantity}</p>
                        </div>
                    </div>
                    <p class="font-medium">${formatPrice(itemTotal)}</p>
                </div>
            `;
        }).join('');

        const tax = subtotal * 0.1; // 10% tax
        const total = subtotal + tax;

        if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
        if (taxElement) taxElement.textContent = formatPrice(tax);
        if (totalElement) totalElement.textContent = formatPrice(total);
    };

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        const form = e.target;
        
        // Basic form validation
        const requiredFields = ['name', 'email', 'address', 'city', 'state', 'zip'];
        const missingFields = requiredFields.filter(field => !form[field].value.trim());
        
        if (missingFields.length > 0) {
            showNotification('Please fill in all required fields');
            return;
        }

        // Here you would typically send the order to a server
        // For now, we'll just show a success message and clear the cart
        localStorage.removeItem('cart');
        window.location.href = '/thank-you.html'; // Redirect to thank you page
    };

    // Initialize
    displayCartItems();
    document.getElementById('checkout-form')?.addEventListener('submit', handleSubmit);
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCheckout);
} else {
    initCheckout();
}