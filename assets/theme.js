/**
 * Perfect Grounds Theme JavaScript
 * Handles all interactive functionality for the store
 */

(function() {
  'use strict';

  // Theme initialization
  const Theme = {
    init: function() {
      this.mobileMenu();
      this.cartDrawer();
      this.productImages();
      this.quantitySelectors();
      this.addToCart();
      this.collectionSort();
    },

    // Mobile Menu
    mobileMenu: function() {
      const menuToggle = document.querySelector('.header__menu-toggle');
      const menuClose = document.querySelector('.header__mobile-menu-close');
      const mobileMenu = document.getElementById('mobile-menu');
      const overlay = document.querySelector('.header__mobile-menu-overlay');

      if (!menuToggle || !mobileMenu) return;

      const openMenu = () => {
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      const closeMenu = () => {
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      menuToggle.addEventListener('click', openMenu);

      if (menuClose) {
        menuClose.addEventListener('click', closeMenu);
      }

      if (overlay) {
        overlay.addEventListener('click', closeMenu);
      }

      // Close on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileMenu.getAttribute('aria-hidden') === 'false') {
          closeMenu();
        }
      });
    },

    // Cart Drawer
    cartDrawer: function() {
      const cartToggle = document.querySelector('[data-cart-toggle]');
      const cartDrawer = document.getElementById('cart-drawer');
      const cartClose = document.querySelector('.cart-drawer__close');
      const overlay = document.querySelector('.cart-drawer__overlay');

      if (!cartToggle || !cartDrawer) return;

      const openCart = () => {
        cartDrawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        this.updateCartDrawer();
      };

      const closeCart = () => {
        cartDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      cartToggle.addEventListener('click', openCart);

      if (cartClose) {
        cartClose.addEventListener('click', closeCart);
      }

      if (overlay) {
        overlay.addEventListener('click', closeCart);
      }

      // Close on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartDrawer.getAttribute('aria-hidden') === 'false') {
          closeCart();
        }
      });
    },

    // Update cart drawer content
    updateCartDrawer: function() {
      fetch('/cart.js')
        .then(response => response.json())
        .then(cart => {
          const itemsContainer = document.querySelector('.cart-drawer__items');
          const subtotalPrice = document.querySelector('.cart-drawer__subtotal-price');
          const cartCount = document.querySelector('[data-cart-count]');

          if (!itemsContainer) return;

          // Update cart count
          if (cartCount) {
            cartCount.textContent = cart.item_count;
          }

          // Update subtotal
          if (subtotalPrice) {
            subtotalPrice.textContent = this.formatMoney(cart.total_price);
          }

          // Render cart items
          if (cart.items.length === 0) {
            itemsContainer.innerHTML = '<p style="text-align: center; padding: 2rem;">Your cart is empty.</p>';
            return;
          }

          let itemsHTML = '';
          cart.items.forEach((item, index) => {
            itemsHTML += `
              <div class="cart-drawer__item" data-line="${index + 1}">
                <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                  <div style="width: 80px; height: 80px; flex-shrink: 0;">
                    <img src="${item.image}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px;">
                  </div>
                  <div style="flex: 1;">
                    <a href="${item.url}" style="font-weight: 600; color: var(--color-primary); display: block; margin-bottom: 0.25rem;">${item.product_title}</a>
                    ${item.variant_title ? `<div style="font-size: 0.875rem; color: var(--color-text-secondary);">${item.variant_title}</div>` : ''}
                    <div style="font-weight: 600; margin-top: 0.5rem;">${this.formatMoney(item.final_line_price)}</div>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                      <button onclick="Theme.updateCartItem(${item.key}, ${item.quantity - 1})" style="width: 30px; height: 30px; border: 1px solid rgba(44,24,16,0.2); background: none; cursor: pointer; border-radius: 4px;">-</button>
                      <span style="min-width: 30px; text-align: center;">${item.quantity}</span>
                      <button onclick="Theme.updateCartItem(${item.key}, ${item.quantity + 1})" style="width: 30px; height: 30px; border: 1px solid rgba(44,24,16,0.2); background: none; cursor: pointer; border-radius: 4px;">+</button>
                      <button onclick="Theme.updateCartItem(${item.key}, 0)" style="margin-left: auto; background: none; border: none; cursor: pointer; color: var(--color-text-secondary);">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          });

          itemsContainer.innerHTML = itemsHTML;
        })
        .catch(error => {
          console.error('Error fetching cart:', error);
        });
    },

    // Update cart item quantity
    updateCartItem: function(key, quantity) {
      fetch('/cart/change.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: key,
          quantity: quantity
        })
      })
      .then(response => response.json())
      .then(cart => {
        this.updateCartDrawer();

        // Update cart count in header
        const cartCount = document.querySelector('[data-cart-count]');
        if (cartCount) {
          cartCount.textContent = cart.item_count;
        }
      })
      .catch(error => {
        console.error('Error updating cart:', error);
      });
    },

    // Product image switching
    productImages: function() {
      const thumbnails = document.querySelectorAll('.product-template__thumbnail');
      const mainImage = document.getElementById('ProductMainImage');

      if (!thumbnails.length || !mainImage) return;

      thumbnails.forEach(thumbnail => {
        thumbnail.addEventListener('click', function() {
          const imageSrc = this.getAttribute('data-image-src');

          // Remove active class from all thumbnails
          thumbnails.forEach(t => t.classList.remove('active'));

          // Add active class to clicked thumbnail
          this.classList.add('active');

          // Update main image
          mainImage.src = imageSrc;
        });
      });
    },

    // Quantity selectors
    quantitySelectors: function() {
      // Product page quantity
      const minusButtons = document.querySelectorAll('[data-quantity-minus]');
      const plusButtons = document.querySelectorAll('[data-quantity-plus]');

      minusButtons.forEach(button => {
        button.addEventListener('click', function() {
          const input = this.parentElement.querySelector('input[type="number"]');
          if (input && parseInt(input.value) > 1) {
            input.value = parseInt(input.value) - 1;
          }
        });
      });

      plusButtons.forEach(button => {
        button.addEventListener('click', function() {
          const input = this.parentElement.querySelector('input[type="number"]');
          if (input) {
            input.value = parseInt(input.value) + 1;
          }
        });
      });
    },

    // Add to cart functionality
    addToCart: function() {
      // Product page add to cart
      const form = document.getElementById('AddToCartForm');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();

          const formData = new FormData(form);
          const button = form.querySelector('[data-add-to-cart-button]');
          const originalText = button.textContent;

          button.textContent = 'Adding...';
          button.disabled = true;

          fetch('/cart/add.js', {
            method: 'POST',
            body: formData
          })
          .then(response => response.json())
          .then(data => {
            button.textContent = 'Added!';

            // Update cart count
            fetch('/cart.js')
              .then(response => response.json())
              .then(cart => {
                const cartCount = document.querySelector('[data-cart-count]');
                if (cartCount) {
                  cartCount.textContent = cart.item_count;
                }
              });

            // Open cart drawer if enabled
            if (window.theme && window.theme.cartType === 'drawer') {
              setTimeout(() => {
                const cartDrawer = document.getElementById('cart-drawer');
                if (cartDrawer) {
                  cartDrawer.setAttribute('aria-hidden', 'false');
                  document.body.style.overflow = 'hidden';
                  this.updateCartDrawer();
                }
              }, 500);
            }

            setTimeout(() => {
              button.textContent = originalText;
              button.disabled = false;
            }, 2000);
          })
          .catch(error => {
            console.error('Error adding to cart:', error);
            button.textContent = 'Error - Try again';

            setTimeout(() => {
              button.textContent = originalText;
              button.disabled = false;
            }, 2000);
          });
        });
      }

      // Product card quick add
      const quickAddButtons = document.querySelectorAll('[data-add-to-cart]');
      quickAddButtons.forEach(button => {
        button.addEventListener('click', function(e) {
          e.preventDefault();

          const variantId = this.getAttribute('data-variant-id');
          const originalText = this.textContent;

          this.textContent = 'Adding...';
          this.disabled = true;

          fetch('/cart/add.js', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id: variantId,
              quantity: 1
            })
          })
          .then(response => response.json())
          .then(data => {
            this.textContent = 'Added!';

            // Update cart count
            fetch('/cart.js')
              .then(response => response.json())
              .then(cart => {
                const cartCount = document.querySelector('[data-cart-count]');
                if (cartCount) {
                  cartCount.textContent = cart.item_count;
                }
              });

            setTimeout(() => {
              this.textContent = originalText;
              this.disabled = false;
            }, 2000);
          })
          .catch(error => {
            console.error('Error adding to cart:', error);
            this.textContent = 'Error';

            setTimeout(() => {
              this.textContent = originalText;
              this.disabled = false;
            }, 2000);
          });
        });
      });
    },

    // Collection sorting
    collectionSort: function() {
      const sortSelect = document.getElementById('SortBy');
      if (!sortSelect) return;

      sortSelect.addEventListener('change', function() {
        const url = new URL(window.location.href);
        url.searchParams.set('sort_by', this.value);
        window.location.href = url.toString();
      });

      // Set current sort value
      const urlParams = new URLSearchParams(window.location.search);
      const currentSort = urlParams.get('sort_by');
      if (currentSort) {
        sortSelect.value = currentSort;
      }
    },

    // Format money
    formatMoney: function(cents) {
      if (typeof cents === 'string') {
        cents = cents.replace('.', '');
      }

      let value = '';
      const placeholderRegex = /\{\{\s*(\w+)\s*\}\}/;
      const formatString = window.theme && window.theme.moneyFormat ? window.theme.moneyFormat : '${{amount}}';

      function formatWithDelimiters(number, precision, thousands, decimal) {
        precision = precision || 2;
        thousands = thousands || ',';
        decimal = decimal || '.';

        if (isNaN(number) || number == null) {
          return 0;
        }

        number = (number / 100.0).toFixed(precision);

        const parts = number.split('.');
        const dollars = parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands);
        const cents = parts[1] ? (decimal + parts[1]) : '';

        return dollars + cents;
      }

      switch (formatString.match(placeholderRegex)[1]) {
        case 'amount':
          value = formatWithDelimiters(cents, 2);
          break;
        case 'amount_no_decimals':
          value = formatWithDelimiters(cents, 0);
          break;
        case 'amount_with_comma_separator':
          value = formatWithDelimiters(cents, 2, '.', ',');
          break;
        case 'amount_no_decimals_with_comma_separator':
          value = formatWithDelimiters(cents, 0, '.', ',');
          break;
      }

      return formatString.replace(placeholderRegex, value);
    }
  };

  // Initialize theme when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Theme.init());
  } else {
    Theme.init();
  }

  // Make Theme object globally accessible
  window.Theme = Theme;

})();
