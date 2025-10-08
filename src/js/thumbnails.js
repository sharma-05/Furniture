// Thumbnail selection for product page
const thumbnails = document.querySelectorAll('.thumbnail');
const mainImage = document.querySelector('.product-image-main');
thumbnails.forEach(thumbnail => {
    thumbnail.addEventListener('click', function() {
        const newSrc = this.querySelector('img').src.replace('320x240', '640x360');
        mainImage.src = newSrc;
        thumbnails.forEach(t => t.classList.remove('border-gold-border'));
        this.classList.add('border-gold-border');
    });
});
