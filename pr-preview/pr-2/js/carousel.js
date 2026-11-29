document.addEventListener('DOMContentLoaded', function() {
  // Regular carousel initialization
  var carousels = document.querySelectorAll('.property-carousel');
  var flickityInstances = new Map();
  
  carousels.forEach(function(carousel, index) {
    // Skip carousels that are explicitly marked as non-carousel (unavailable listings)
    if (carousel.closest('.property-image-container') && carousel.closest('.property-image-container').classList.contains('no-carousel')) {
      return;
    }
    
    var flickity = new Flickity(carousel, {
      cellAlign: 'left',
      contain: true,
      pageDots: false,
      prevNextButtons: false,
      adaptiveHeight: true
    });

    // Store the flickity instance for later reference
    flickityInstances.set(carousel, flickity);

    var nav = carousel.closest('.property-image-container').querySelector('.carousel-nav');
    if (nav) {
      var prevButton = nav.querySelector('.carousel-prev');
      var nextButton = nav.querySelector('.carousel-next');

      if (prevButton) {
        prevButton.addEventListener('click', function() {
          flickity.previous();
        });
      }

      if (nextButton) {
        nextButton.addEventListener('click', function() {
          flickity.next();
        });
      }
    }

    // Add click handlers for lightbox functionality
    carousel.addEventListener('click', function(e) {
      if (e.target.tagName === 'IMG') {
        e.preventDefault();
        openLightbox(carousel, flickity.selectedIndex);
      }
    });
  });

  // Lightbox functionality
  function openLightbox(carousel, initialIndex) {
    var images = carousel.querySelectorAll('img');
    if (images.length === 0) return;

    // Create lightbox HTML
    var imageElements = Array.from(images).map(img => `
      <div class="xandria-lightbox-cell">
        <img src="${img.src}" alt="${img.alt}">
      </div>
    `).join('');

    var lightboxHtml = `
      <div class="xandria-lightbox-overlay" id="xandria-lightbox">
        <div class="xandria-lightbox-content">
          <button class="xandria-lightbox-close" id="lightbox-close" aria-label="Sluiten"><svg class="icon"><use href="#i-close"/></svg></button>
          <div class="xandria-lightbox-carousel" id="lightbox-carousel">
            ${imageElements}
          </div>
          <button class="xandria-lightbox-nav xandria-lightbox-prev" id="lightbox-prev" aria-label="Vorige foto"><svg class="icon"><use href="#i-chevron-left"/></svg></button>
          <button class="xandria-lightbox-nav xandria-lightbox-next" id="lightbox-next" aria-label="Volgende foto"><svg class="icon"><use href="#i-chevron-right"/></svg></button>
          <div class="xandria-lightbox-info">
            <span id="lightbox-counter"></span>
          </div>
        </div>
      </div>
    `;

    // Add lightbox to body
    document.body.insertAdjacentHTML('beforeend', lightboxHtml);
    
    var lightbox = document.getElementById('xandria-lightbox');
    var lightboxCarousel = document.getElementById('lightbox-carousel');
    var counter = document.getElementById('lightbox-counter');
    
    // Show lightbox first
    lightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Wait a moment for the DOM to be ready, then initialize Flickity
    setTimeout(function() {
      // Initialize lightbox carousel
      var lightboxFlickity = new Flickity(lightboxCarousel, {
        cellAlign: 'center',
        contain: true,
        pageDots: true,
        prevNextButtons: false,
        initialIndex: initialIndex,
        adaptiveHeight: false,
        resize: true
      });

      // Update counter
      function updateCounter() {
        counter.textContent = `${lightboxFlickity.selectedIndex + 1} / ${images.length}`;
      }
      
      updateCounter();
      lightboxFlickity.on('change', updateCounter);

      // Event handlers for navigation
      document.getElementById('lightbox-prev').addEventListener('click', function() {
        lightboxFlickity.previous();
      });
      document.getElementById('lightbox-next').addEventListener('click', function() {
        lightboxFlickity.next();
      });
      
      // Resize the flickity instance after initialization
      lightboxFlickity.resize();
    }, 50);

    // Event handlers for closing
    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    
    // Close on overlay click
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Close on escape key
    function handleEscape(e) {
      if (e.key === 'Escape') {
        closeLightbox();
        document.removeEventListener('keydown', handleEscape);
      }
    }
    document.addEventListener('keydown', handleEscape);

    function closeLightbox() {
      lightbox.remove();
      document.body.style.overflow = '';
    }
  }
});
