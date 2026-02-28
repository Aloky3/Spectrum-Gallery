document.addEventListener('DOMContentLoaded', () => {
    
    // --- DOM Elements ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCategory = document.getElementById('lightbox-category');
    const closeBtn = document.querySelector('.close-btn');
    const prevBtn = document.querySelector('.prev');
    const nextBtn = document.querySelector('.next');

    let currentImages = []; // Stores currently visible (filtered) images
    let currentIndex = 0;   // Index of the image currently open in lightbox

    // --- Filter Functionality ---
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // 1. Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // 2. Add active class to clicked button
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            // 3. Filter the gallery items
            galleryItems.forEach(item => {
                const category = item.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    item.classList.remove('hide');
                    // Re-trigger animation
                    item.style.animation = 'none';
                    item.offsetHeight; // Trigger reflow
                    item.style.animation = 'popIn 0.5s forwards';
                } else {
                    item.classList.add('hide');
                }
            });

            // 4. Update the array of currently visible images
            updateVisibleImages();
        });
    });

    function updateVisibleImages() {
        currentImages = Array.from(document.querySelectorAll('.gallery-item:not(.hide)'));
    }

    // Initial load
    updateVisibleImages();

    // --- Lightbox Functionality ---

    // Open Lightbox
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            // Find the index of the clicked item within the filtered array
            const visibleIndex = currentImages.indexOf(item);
            if (visibleIndex !== -1) {
                openLightbox(visibleIndex);
            }
        });
    });

    function openLightbox(index) {
        const item = currentImages[index];
        const img = item.querySelector('img');
        
        currentIndex = index;
        
        // Set content
        lightboxImg.src = img.src;
        lightboxTitle.textContent = item.querySelector('h3').textContent;
        lightboxCategory.textContent = item.querySelector('p').textContent;
        
        // Show lightbox
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Disable background scrolling
    }

    // Close Lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; // Enable background scrolling
    }

    closeBtn.addEventListener('click', closeLightbox);

    // Close when clicking outside the image
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Navigation Functions (Global scope for HTML onclick access)
    window.changeSlide = function(n) {
        currentIndex += n;

        // Loop navigation
        if (currentIndex >= currentImages.length) {
            currentIndex = 0;
        } else if (currentIndex < 0) {
            currentIndex = currentImages.length - 1;
        }

        openLightbox(currentIndex);
    };

    // --- Keyboard Navigation ---
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            changeSlide(1);
        } else if (e.key === 'ArrowLeft') {
            changeSlide(-1);
        }
    });

});