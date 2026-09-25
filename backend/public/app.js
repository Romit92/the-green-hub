/**
 * GREENLY PURE VEG GROCERY — WEB CLIENT JAVASCRIPT
 * Live API Synchronization with Express Backend (/api/*)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  const state = {
    categories: [],
    products: [],
    selectedCategoryId: 'all',
    selectedSubcategory: 'all',
    searchQuery: '',
    sortOrder: 'default',
    cart: {
      items: [],
      recycleBottles: false,
      appliedCoupon: null,
      tipINR: 20,
      totals: {
        mrpTotalINR: 0,
        subtotalINR: 0,
        discountINR: 0,
        deliveryFeeINR: 25,
        packagingFeeINR: 4,
        bottleCreditINR: 0,
        couponDiscountINR: 0,
        tipINR: 20,
        grandTotalINR: 0,
        freeDeliveryGoalINR: 299,
        amountNeededForFreeDelivery: 299,
        isFreeDelivery: false
      }
    }
  };

  // DOM Element References
  const categoryPillsBar = document.getElementById('categoryPillsBar');
  const subcatPillsBar = document.getElementById('subcatPillsBar');
  const productsGrid = document.getElementById('productsGrid');
  const emptyProductsState = document.getElementById('emptyProductsState');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const sortSelect = document.getElementById('sortSelect');
  const productCount = document.getElementById('productCount');
  const resetCategoryFilterBtn = document.getElementById('resetCategoryFilterBtn');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  
  // Cart & Drawer DOM
  const cartTriggerBtn = document.getElementById('cartTriggerBtn');
  const cartBadgeCount = document.getElementById('cartBadgeCount');
  const cartTotalPrice = document.getElementById('cartTotalPrice');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartDrawer = document.getElementById('cartDrawer');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartItemsList = document.getElementById('cartItemsList');
  const emptyCartView = document.getElementById('emptyCartView');
  const cartExtrasSection = document.getElementById('cartExtrasSection');
  const drawerFooter = document.getElementById('drawerFooter');
  const drawerItemCount = document.getElementById('drawerItemCount');
  const startShoppingBtn = document.getElementById('startShoppingBtn');

  // Cart Calculation & Extras
  const progressText = document.getElementById('progressText');
  const progressBarFill = document.getElementById('progressBarFill');
  const recycleBottlesCheckbox = document.getElementById('recycleBottlesCheckbox');
  const couponInput = document.getElementById('couponInput');
  const applyCouponBtn = document.getElementById('applyCouponBtn');
  const appliedCouponBadge = document.getElementById('appliedCouponBadge');
  const removeCouponBtn = document.getElementById('removeCouponBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const checkoutAmount = document.getElementById('checkoutAmount');

  // Bill Summary
  const billMrpTotal = document.getElementById('billMrpTotal');
  const billDiscountTotal = document.getElementById('billDiscountTotal');
  const billDeliveryFee = document.getElementById('billDeliveryFee');
  const billBottleReturnRow = document.getElementById('billBottleReturnRow');
  const billCouponRow = document.getElementById('billCouponRow');
  const billTipVal = document.getElementById('billTipVal');
  const billGrandTotal = document.getElementById('billGrandTotal');

  // Order Success Modal
  const orderModalOverlay = document.getElementById('orderModalOverlay');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalOrderNum = document.getElementById('modalOrderNum');
  const modalItemCount = document.getElementById('modalItemCount');
  const modalTotalPaid = document.getElementById('modalTotalPaid');

  // Toast Container
  const toastContainer = document.getElementById('toastContainer');

  // Helper: Toast Notifications
  function showToast(message, icon = 'fa-circle-check') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-100%)';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // API Call Helpers
  async function fetchAPI(endpoint, options = {}) {
    try {
      const response = await fetch(endpoint, {
        headers: { 'Content-Type': 'application/json' },
        ...options
      });
      const data = await response.json();
      return data;
    } catch (err) {
      console.warn(`API Error [${endpoint}]:`, err.message);
      return null;
    }
  }

  // Initialize App Data
  async function initApp() {
    await Promise.all([loadCategories(), loadProducts(), loadCart()]);
    setupEventListeners();
  }

  // 1. Load Categories
  async function loadCategories() {
    const res = await fetchAPI('/api/categories');
    if (res && res.success) {
      state.categories = res.data || [];
    } else {
      // Fallback categories if server starting
      state.categories = [
        { categoryId: 'cat_fruits_veg', name: 'Fruits & Veggies', icon: 'fa-apple-whole' },
        { categoryId: 'cat_dairy_breakfast', name: 'Dairy & Breakfast', icon: 'fa-cow' },
        { categoryId: 'cat_grocery_grains', name: 'Grocery & Atta', icon: 'fa-wheat-awn' },
        { categoryId: 'cat_oils_ghee', name: 'Oils & A2 Ghee', icon: 'fa-bottle-droplet' },
        { categoryId: 'cat_snacks_munchies', name: 'Snacks & Bites', icon: 'fa-cookie' },
        { categoryId: 'cat_beverages', name: 'Beverages & Teas', icon: 'fa-mug-hot' }
      ];
    }
    renderCategoriesPills();
  }

  // Render Category Pills
  function renderCategoriesPills() {
    let html = `
      <div class="cat-pill ${state.selectedCategoryId === 'all' ? 'active' : ''}" data-cat-id="all">
        <i class="fa-solid fa-border-all"></i>
        <span class="cat-name">All Items</span>
      </div>
    `;

    state.categories.forEach((cat) => {
      const isActive = state.selectedCategoryId === cat.categoryId;
      const imgSrc = cat.image || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w';
      html += `
        <div class="cat-pill ${isActive ? 'active' : ''}" data-cat-id="${cat.categoryId}">
          <img src="${imgSrc}" alt="${cat.name}" onerror="this.src='https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w'">
          <span class="cat-name">${cat.name}</span>
        </div>
      `;
    });

    categoryPillsBar.innerHTML = html;

    // Attach Click Handlers
    categoryPillsBar.querySelectorAll('.cat-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.selectedCategoryId = pill.dataset.catId;
        state.selectedSubcategory = 'all';
        renderCategoriesPills();
        renderSubcategoryPills();
        loadProducts();
      });
    });
  }

  // Render Subcategory Chips
  function renderSubcategoryPills() {
    if (state.selectedCategoryId === 'all') {
      subcatPillsBar.style.display = 'none';
      return;
    }

    const category = state.categories.find((c) => c.categoryId === state.selectedCategoryId);
    if (!category || !category.subcategories || category.subcategories.length === 0) {
      subcatPillsBar.style.display = 'none';
      return;
    }

    subcatPillsBar.style.display = 'flex';
    let html = `
      <div class="subcat-chip ${state.selectedSubcategory === 'all' ? 'active' : ''}" data-subcat="all">
        All ${category.name}
      </div>
    `;

    category.subcategories.forEach((sub) => {
      const isActive = state.selectedSubcategory === sub;
      html += `
        <div class="subcat-chip ${isActive ? 'active' : ''}" data-subcat="${sub}">
          ${sub}
        </div>
      `;
    });

    subcatPillsBar.innerHTML = html;

    subcatPillsBar.querySelectorAll('.subcat-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.selectedSubcategory = chip.dataset.subcat;
        renderSubcategoryPills();
        loadProducts();
      });
    });
  }

  // 2. Load Products with Filters
  async function loadProducts() {
    let queryParams = [];
    if (state.selectedCategoryId !== 'all') {
      queryParams.push(`category=${encodeURIComponent(state.selectedCategoryId)}`);
    }
    if (state.selectedSubcategory !== 'all') {
      queryParams.push(`subcategory=${encodeURIComponent(state.selectedSubcategory)}`);
    }
    if (state.searchQuery.trim() !== '') {
      queryParams.push(`search=${encodeURIComponent(state.searchQuery.trim())}`);
    }
    if (state.sortOrder !== 'default') {
      queryParams.push(`sort=${encodeURIComponent(state.sortOrder)}`);
    }

    const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
    const res = await fetchAPI(`/api/products${queryString}`);

    if (res && res.success) {
      state.products = res.data.products || [];
    } else {
      state.products = [];
    }

    renderProductsGrid();
  }

  // Render Products Grid
  function renderProductsGrid() {
    productCount.textContent = state.products.length;

    if (state.products.length === 0) {
      productsGrid.style.display = 'none';
      emptyProductsState.style.display = 'block';
      return;
    }

    productsGrid.style.display = 'grid';
    emptyProductsState.style.display = 'none';

    productsGrid.innerHTML = state.products
      .map((p) => {
        const cartItem = state.cart.items.find((item) => item.productId === p.productId || item.productId === p._id);
        const qtyInCart = cartItem ? cartItem.quantity : 0;
        const discountPercent = p.mrpINR > p.sellingPriceINR ? Math.round(((p.mrpINR - p.sellingPriceINR) / p.mrpINR) * 100) : 0;

        return `
        <div class="product-card">
          <div class="card-top-badges">
            ${discountPercent > 0 ? `<span class="discount-tag">${discountPercent}% OFF</span>` : '<span></span>'}
            ${p.badge ? `<span class="badge-tag">${p.badge}</span>` : ''}
          </div>

          <div class="product-img-wrapper">
            <img src="${p.thumbnail || (p.images && p.images[0]) || ''}" alt="${p.name}" loading="lazy" onerror="this.src='https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w'">
          </div>

          <div class="product-info">
            <div class="product-meta">
              <span class="veg-symbol"><span class="veg-dot"></span></span>
              <span class="brand-name-tag">${p.brand || 'Greenly'}</span>
              ${p.rating ? `<span class="rating-badge"><i class="fa-solid fa-star"></i> ${p.rating}</span>` : ''}
            </div>
            <h3 class="product-name">${p.name}</h3>
            <span class="product-weight">${p.quantity || p.unit || ''}</span>
          </div>

          <div class="product-card-footer">
            <div class="price-box">
              <span class="selling-price">₹${p.sellingPriceINR}</span>
              ${p.mrpINR > p.sellingPriceINR ? `<span class="mrp-price">₹${p.mrpINR}</span>` : ''}
            </div>

            <div class="action-box">
              ${
                qtyInCart > 0
                  ? `
                <div class="qty-control-btn">
                  <button class="qty-btn btn-minus" data-id="${p.productId}">-</button>
                  <span class="qty-val">${qtyInCart}</span>
                  <button class="qty-btn btn-plus" data-id="${p.productId}">+</button>
                </div>
              `
                  : `
                <button class="add-cart-btn" data-id="${p.productId}">ADD</button>
              `
              }
            </div>
          </div>
        </div>
      `;
      })
      .join('');

    // Attach Product Card Event Listeners
    productsGrid.querySelectorAll('.add-cart-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleAddToCart(btn.dataset.id, 1));
    });

    productsGrid.querySelectorAll('.btn-plus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.cart.items.find((i) => i.productId === btn.dataset.id);
        const currentQty = item ? item.quantity : 0;
        handleUpdateCartQuantity(btn.dataset.id, currentQty + 1);
      });
    });

    productsGrid.querySelectorAll('.btn-minus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.cart.items.find((i) => i.productId === btn.dataset.id);
        const currentQty = item ? item.quantity : 0;
        handleUpdateCartQuantity(btn.dataset.id, currentQty - 1);
      });
    });
  }

  // 3. Cart Synchronization & Management
  async function loadCart() {
    const res = await fetchAPI('/api/cart');
    if (res && res.success) {
      state.cart.items = res.data.items || [];
      state.cart.appliedCoupon = res.data.appliedCoupon || null;
      state.cart.recycleBottles = res.data.recycleBottles || false;
      state.cart.tipINR = res.data.tipINR !== undefined ? res.data.tipINR : 20;
      if (res.data.totals) {
        state.cart.totals = res.data.totals;
      }
    }
    updateCartUI();
  }

  async function handleAddToCart(productId, quantity) {
    const res = await fetchAPI('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity })
    });

    if (res && res.success) {
      showToast('Added to cart!');
      await loadCart();
      renderProductsGrid();
    }
  }

  async function handleUpdateCartQuantity(productId, newQty) {
    if (newQty <= 0) {
      const res = await fetchAPI(`/api/cart/items/${productId}`, { method: 'DELETE' });
      if (res && res.success) {
        showToast('Item removed from cart', 'fa-trash');
        await loadCart();
        renderProductsGrid();
      }
    } else {
      const res = await fetchAPI(`/api/cart/items/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: newQty })
      });
      if (res && res.success) {
        await loadCart();
        renderProductsGrid();
      }
    }
  }

  // Update Cart Drawer & Navbar Badges
  function updateCartUI() {
    const totalCount = state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    const totals = state.cart.totals;

    // Navbar trigger
    cartBadgeCount.textContent = totalCount;
    cartTotalPrice.textContent = `₹${totals.grandTotalINR || 0}`;

    // Drawer header
    drawerItemCount.textContent = `${totalCount} item${totalCount === 1 ? '' : 's'}`;

    if (totalCount === 0) {
      cartItemsList.innerHTML = '';
      emptyCartView.style.display = 'block';
      cartExtrasSection.style.display = 'none';
      drawerFooter.style.display = 'none';
    } else {
      emptyCartView.style.display = 'none';
      cartExtrasSection.style.display = 'block';
      drawerFooter.style.display = 'block';

      // Render items list
      cartItemsList.innerHTML = state.cart.items
        .map(
          (item) => `
        <div class="cart-item-card">
          <img src="${item.thumbnail || ''}" class="cart-item-img" alt="${item.name}" onerror="this.src='https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w'">
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.name}</h4>
            <span class="cart-item-unit">${item.unit || ''}</span>
            <div class="cart-item-price">₹${item.unitPriceINR * item.quantity}</div>
          </div>
          <div class="qty-control-btn">
            <button class="qty-btn drawer-minus" data-id="${item.productId}">-</button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn drawer-plus" data-id="${item.productId}">+</button>
          </div>
        </div>
      `
        )
        .join('');

      // Drawer Qty Event Listeners
      cartItemsList.querySelectorAll('.drawer-plus').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.cart.items.find((i) => i.productId === btn.dataset.id);
          handleUpdateCartQuantity(btn.dataset.id, item.quantity + 1);
        });
      });

      cartItemsList.querySelectorAll('.drawer-minus').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.cart.items.find((i) => i.productId === btn.dataset.id);
          handleUpdateCartQuantity(btn.dataset.id, item.quantity - 1);
        });
      });
    }

    // Delivery Progress Bar
    const needed = totals.amountNeededForFreeDelivery || 0;
    if (needed === 0 || totals.isFreeDelivery) {
      progressText.innerHTML = `<i class="fa-solid fa-circle-check"></i> Yay! You unlocked <strong>FREE Delivery</strong>`;
      progressBarFill.style.width = '100%';
    } else {
      const percentage = Math.min(100, Math.round(((299 - needed) / 299) * 100));
      progressText.innerHTML = `Add <strong>₹${needed}</strong> more to unlock FREE Delivery`;
      progressBarFill.style.width = `${percentage}%`;
    }

    // Checkboxes & Inputs
    recycleBottlesCheckbox.checked = state.cart.recycleBottles;

    if (state.cart.appliedCoupon) {
      couponInput.parentElement.style.display = 'none';
      appliedCouponBadge.style.display = 'flex';
    } else {
      couponInput.parentElement.style.display = 'flex';
      appliedCouponBadge.style.display = 'none';
    }

    // Bill Details
    billMrpTotal.textContent = `₹${totals.mrpTotalINR || 0}`;
    billDiscountTotal.textContent = `-₹${totals.discountINR || 0}`;
    billDeliveryFee.textContent = totals.isFreeDelivery ? 'FREE' : `₹${totals.deliveryFeeINR}`;

    if (totals.bottleCreditINR > 0) {
      billBottleReturnRow.style.display = 'flex';
    } else {
      billBottleReturnRow.style.display = 'none';
    }

    if (totals.couponDiscountINR > 0) {
      billCouponRow.style.display = 'flex';
    } else {
      billCouponRow.style.display = 'none';
    }

    billTipVal.textContent = `₹${totals.tipINR || 0}`;
    billGrandTotal.textContent = `₹${totals.grandTotalINR || 0}`;
    checkoutAmount.innerHTML = `₹${totals.grandTotalINR || 0} <i class="fa-solid fa-arrow-right"></i>`;
  }

  // 4. Setup Event Listeners
  function setupEventListeners() {
    // Drawer Toggles
    cartTriggerBtn.addEventListener('click', openCartDrawer);
    closeCartBtn.addEventListener('click', closeCartDrawer);
    cartOverlay.addEventListener('click', closeCartDrawer);
    startShoppingBtn.addEventListener('click', closeCartDrawer);

    function openCartDrawer() {
      cartOverlay.classList.add('active');
      cartDrawer.classList.add('active');
    }

    function closeCartDrawer() {
      cartOverlay.classList.remove('active');
      cartDrawer.classList.remove('active');
    }

    // Search Input Real-Time
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearSearchBtn.style.display = state.searchQuery.length > 0 ? 'block' : 'none';
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        loadProducts();
      }, 300);
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      clearSearchBtn.style.display = 'none';
      loadProducts();
    });

    // Sort Select
    sortSelect.addEventListener('change', (e) => {
      state.sortOrder = e.target.value;
      loadProducts();
    });

    // Reset Filter Buttons
    resetCategoryFilterBtn.addEventListener('click', () => {
      state.selectedCategoryId = 'all';
      state.selectedSubcategory = 'all';
      state.searchQuery = '';
      searchInput.value = '';
      renderCategoriesPills();
      renderSubcategoryPills();
      loadProducts();
    });

    clearFiltersBtn.addEventListener('click', () => {
      state.selectedCategoryId = 'all';
      state.selectedSubcategory = 'all';
      state.searchQuery = '';
      searchInput.value = '';
      renderCategoriesPills();
      renderSubcategoryPills();
      loadProducts();
    });

    // Recycle Bottles Toggle
    recycleBottlesCheckbox.addEventListener('change', async () => {
      const res = await fetchAPI('/api/cart/recycle-bottles', { method: 'POST' });
      if (res && res.success) {
        showToast(res.message);
        await loadCart();
      }
    });

    // Apply Coupon
    applyCouponBtn.addEventListener('click', async () => {
      const code = couponInput.value.trim();
      if (!code) {
        showToast('Please enter coupon code', 'fa-circle-exclamation');
        return;
      }
      const res = await fetchAPI('/api/cart/coupon', {
        method: 'POST',
        body: JSON.stringify({ couponCode: code })
      });
      if (res && res.success) {
        showToast('Coupon GREENFIRST applied! ₹50 OFF');
        await loadCart();
      } else {
        showToast((res && res.message) || 'Invalid coupon code. Try GREENFIRST', 'fa-triangle-exclamation');
      }
    });

    removeCouponBtn.addEventListener('click', async () => {
      const res = await fetchAPI('/api/cart/coupon', { method: 'DELETE' });
      if (res && res.success) {
        showToast('Coupon removed');
        couponInput.value = '';
        await loadCart();
      }
    });

    // Driver Tip Option Buttons
    document.querySelectorAll('.tip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        document.querySelectorAll('.tip-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tipVal = btn.dataset.tip;
        const res = await fetchAPI('/api/cart/tip', {
          method: 'POST',
          body: JSON.stringify({ tipINR: tipVal })
        });
        if (res && res.success) {
          await loadCart();
        }
      });
    });

    // Checkout & Order Placement
    checkoutBtn.addEventListener('click', async () => {
      if (state.cart.items.length === 0) return;

      const orderPayload = {
        deliveryAddress: {
          recipientName: 'Romit',
          phone: '+91 9876543210',
          streetAddress: '102, Green Palms, Indiranagar',
          city: 'Bengaluru',
          pincode: '560038'
        },
        paymentMethod: 'UPI'
      };

      const res = await fetchAPI('/api/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
      });

      if (res && res.success) {
        closeCartDrawer();
        const order = res.data;
        modalOrderNum.textContent = `#${order.orderNumber || 'GRN-98421'}`;
        modalItemCount.textContent = `${state.cart.items.length} items`;
        modalTotalPaid.textContent = `₹${order.paymentSummary ? order.paymentSummary.grandTotalINR : state.cart.totals.grandTotalINR}`;
        orderModalOverlay.classList.add('active');

        // Refresh cart
        await loadCart();
        renderProductsGrid();
      } else {
        showToast('Order creation failed. Please try again.', 'fa-triangle-exclamation');
      }
    });

    closeModalBtn.addEventListener('click', () => {
      orderModalOverlay.classList.remove('active');
    });
  }

  // Kickstart App
  initApp();
});
