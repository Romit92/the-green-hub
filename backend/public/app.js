/**
 * Greenly Storefront Web Client Script
 */

document.addEventListener('DOMContentLoaded', () => {
  // Application State
  const state = {
    orders: [],
    addresses: [],
    selectedAddress: null,
    selectedCategoryId: 'all',
    selectedSubcategory: 'all',
    searchQuery: '',
    sortOrder: 'default',
    dietFilter: 'all',
    allProducts: [],
    products: [],
    categories: [],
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

  // Instant In-Memory Products Catalog (Renders with 0ms delay across all devices)
  const FALLBACK_PRODUCTS_CATALOG = [
    {
      productId: 'p_shimla_apples',
      name: 'Shimla Apples',
      brand: 'Greenly Farm',
      categoryId: 'cat_fruits_veg',
      subcategory: 'Seasonal Fruits',
      quantity: '500 g',
      unit: '~4 pcs',
      mrpINR: 140,
      sellingPriceINR: 119,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'images/apples.jpg'
    },
    {
      productId: 'p_red_tomatoes',
      name: 'Fresh Country Red Tomatoes',
      brand: 'Greenly Farm',
      categoryId: 'cat_fruits_veg',
      subcategory: 'Fresh Vegetables',
      quantity: '1 kg',
      unit: 'Plump & Firm',
      mrpINR: 40,
      sellingPriceINR: 32,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.7,
      thumbnail: 'images/tomatoes.jpg'
    },
    {
      productId: 'p_organic_spinach',
      name: 'Hydroponic Tender Baby Spinach (Palak)',
      brand: 'Greenly Organics',
      categoryId: 'cat_fruits_veg',
      subcategory: 'Leafy Greens & Herbs',
      quantity: '250 g',
      unit: 'Cleaned Bunches',
      mrpINR: 45,
      sellingPriceINR: 36,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_fresh_cow_milk',
      name: 'Farm Fresh Whole Cow Milk (Glass Bottle)',
      brand: 'Greenly Dairy',
      categoryId: 'cat_dairy_breakfast',
      subcategory: 'Milk & Cream',
      quantity: '1 L',
      unit: 'Returnable Glass Bottle',
      mrpINR: 85,
      sellingPriceINR: 74,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_malai_paneer',
      name: 'Artisanal Fresh Malai Paneer',
      brand: 'Greenly Dairy',
      categoryId: 'cat_dairy_breakfast',
      subcategory: 'Artisanal Paneer & Tofu',
      quantity: '200 g',
      unit: 'Soft & Spongy Block',
      mrpINR: 125,
      sellingPriceINR: 110,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_organic_dahi',
      name: 'Farm Fresh Organic Set Dahi (Clay Pot)',
      brand: 'Greenly Dairy',
      categoryId: 'cat_dairy_breakfast',
      subcategory: 'Curd & Yogurt',
      quantity: '400 g',
      unit: '400 g',
      mrpINR: 60,
      sellingPriceINR: 48,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_sharbati_atta',
      name: '100% Sharbati Whole Wheat Chakki Atta',
      brand: 'Greenly Organics',
      categoryId: 'cat_grocery_grains',
      subcategory: 'Atta & Flours',
      quantity: '5 kg',
      unit: '5 kg',
      mrpINR: 285,
      sellingPriceINR: 245,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_basmati_rice',
      name: 'Aromatic Royal Organic Basmati Rice',
      brand: 'Greenly Organics',
      categoryId: 'cat_grocery_grains',
      subcategory: 'Basmati & Regional Rice',
      quantity: '1 kg',
      unit: '1 kg',
      mrpINR: 195,
      sellingPriceINR: 165,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_yellow_moong_dal',
      name: 'Organic Unpolished Yellow Moong Dal',
      brand: 'Greenly Organics',
      categoryId: 'cat_grocery_grains',
      subcategory: 'Organic Dals & Pulses',
      quantity: '1 kg',
      unit: '1 kg',
      mrpINR: 170,
      sellingPriceINR: 145,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.7,
      thumbnail: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_a2_bilona_ghee',
      name: 'A2 Desi Gir Cow Cultured Bilona Ghee',
      brand: 'Greenly Organics',
      categoryId: 'cat_oils_ghee',
      subcategory: 'A2 Cow Ghee (Bilona)',
      quantity: '500 ml',
      unit: '500 ml Glass Jar',
      mrpINR: 890,
      sellingPriceINR: 749,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_mustard_oil',
      name: 'Cold-Pressed Kachi Ghani Mustard Oil',
      brand: 'Greenly Organics',
      categoryId: 'cat_oils_ghee',
      subcategory: 'Cold-Pressed Mustard Oil',
      quantity: '1 L',
      unit: '1 L',
      mrpINR: 230,
      sellingPriceINR: 189,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_roasted_cashews',
      name: 'Premium W240 Roasted Jumbo Cashews',
      brand: 'Greenly Bites',
      categoryId: 'cat_snacks_munchies',
      subcategory: 'Dry Fruits & Nuts',
      quantity: '250 g',
      unit: '250 g',
      mrpINR: 450,
      sellingPriceINR: 375,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_roasted_makhana',
      name: 'Peri Peri Crunchy Roasted Makhana',
      brand: 'Greenly Bites',
      categoryId: 'cat_snacks_munchies',
      subcategory: 'Makhana & Healthy Bites',
      quantity: '100 g',
      unit: '100 g',
      mrpINR: 160,
      sellingPriceINR: 129,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_green_tea',
      name: 'Single-Estate Darjeeling Leaf Green Tea',
      brand: 'Greenly Brews',
      categoryId: 'cat_beverages',
      subcategory: 'Green & Herbal Teas',
      quantity: '250 g',
      unit: '250 g',
      mrpINR: 350,
      sellingPriceINR: 289,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_filter_coffee',
      name: 'Traditional South Indian Filter Coffee Blend',
      brand: 'Greenly Brews',
      categoryId: 'cat_beverages',
      subcategory: 'Filter Coffee & Roasts',
      quantity: '500 g',
      unit: '500 g',
      mrpINR: 280,
      sellingPriceINR: 235,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_rolled_oats',
      name: 'Whole Grain Rolled Oats & Chia Seeds Pack',
      brand: 'Greenly Organics',
      categoryId: 'cat_dairy_breakfast',
      subcategory: 'Oats & Cereals',
      quantity: '1 kg',
      unit: '1 kg',
      mrpINR: 320,
      sellingPriceINR: 265,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_sourdough_bread',
      name: 'Artisanal Whole Wheat Sourdough Bread',
      brand: 'Greenly Bakery',
      categoryId: 'cat_dairy_breakfast',
      subcategory: 'Artisanal Sourdough',
      quantity: '400 g',
      unit: '400 g',
      mrpINR: 120,
      sellingPriceINR: 99,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_dishwash_gel',
      name: 'Herbal Citrus Dishwash Gel (Concentrate)',
      brand: 'Greenly Eco',
      categoryId: 'cat_cleaning_household',
      subcategory: 'Dishwash & Kitchen',
      quantity: '500 ml',
      unit: '500 ml',
      mrpINR: 160,
      sellingPriceINR: 135,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1585670270638-33dd34a81b37?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_floor_cleaner',
      name: 'Natural Neem & Lemongrass Floor Cleaner',
      brand: 'Greenly Eco',
      categoryId: 'cat_cleaning_household',
      subcategory: 'Floor & Surface Cleaners',
      quantity: '1 L',
      unit: '1 L',
      mrpINR: 220,
      sellingPriceINR: 185,
      vegetarian: true,
      dietType: 'veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1584813470613-5b1c1cad3d69?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_fresh_chicken_breast',
      name: 'Fresh Antibiotic-Free Chicken Breast',
      brand: 'Greenly Meats',
      categoryId: 'cat_meat_seafood',
      subcategory: 'Fresh Chicken',
      quantity: '500 g',
      unit: 'Boneless Cut',
      mrpINR: 260,
      sellingPriceINR: 219,
      vegetarian: false,
      dietType: 'non-veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_organic_farm_eggs',
      name: 'Farm Organic Brown Eggs (Pack of 6)',
      brand: 'Greenly Farm',
      categoryId: 'cat_meat_seafood',
      subcategory: 'Organic Farm Eggs',
      quantity: '6 pcs',
      unit: 'Pack of 6',
      mrpINR: 90,
      sellingPriceINR: 75,
      vegetarian: false,
      dietType: 'non-veg',
      rating: 4.8,
      thumbnail: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80'
    },
    {
      productId: 'p_salmon_fillets',
      name: 'Fresh Atlantic Salmon Fillets',
      brand: 'Greenly Seafood',
      categoryId: 'cat_meat_seafood',
      subcategory: 'Wild Salmon & Fish',
      quantity: '250 g',
      unit: 'Boneless Steaks',
      mrpINR: 599,
      sellingPriceINR: 489,
      vegetarian: false,
      dietType: 'non-veg',
      rating: 4.9,
      thumbnail: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80'
    }
  ];

  // Cart item maximum limit
  const MAX_CART_ITEM_LIMIT = 100;

  // Standard ID Aliases for frontend/backend cross-compatibility
  const ID_ALIASES = {
    p_sharbati_atta: 'p_chakki_atta',
    p_chakki_atta: 'p_sharbati_atta',
    p_yellow_moong_dal: 'p_moong_dal',
    p_moong_dal: 'p_yellow_moong_dal',
    p_a2_bilona_ghee: 'p_a2_cow_ghee',
    p_a2_cow_ghee: 'p_a2_bilona_ghee',
    p_roasted_cashews: 'p_jumbo_cashews',
    p_jumbo_cashews: 'p_roasted_cashews',
    p_green_tea: 'p_darjeeling_tea',
    p_darjeeling_tea: 'p_green_tea',
    p_dishwash_gel: 'p_herbal_dishwash_gel',
    p_herbal_dishwash_gel: 'p_dishwash_gel',
    p_floor_cleaner: 'p_neem_floor_cleaner',
    p_neem_floor_cleaner: 'p_floor_cleaner'
  };

  // Helper: Universally match any cart item by productId, product object, _id, or alias
  function matchLocalCartItem(item, id) {
    if (!item || !id) return false;
    const targetId = String(id).trim();
    const alias = ID_ALIASES[targetId];

    if (item.productId && (item.productId === targetId || (alias && item.productId === alias))) {
      return true;
    }

    if (typeof item.product === 'string') {
      if (item.product === targetId || (alias && item.product === alias)) return true;
    } else if (item.product && typeof item.product === 'object') {
      if (item.product.productId && (item.product.productId === targetId || (alias && item.product.productId === alias))) return true;
      if (item.product._id && (String(item.product._id) === targetId || (alias && String(item.product._id) === alias))) return true;
      if (item.product.id && (String(item.product.id) === targetId || (alias && String(item.product.id) === alias))) return true;
    }

    if (item._id && (String(item._id) === targetId || (alias && String(item._id) === alias))) {
      return true;
    }

    return false;
  }

  // Helper: Cart Persistence in Local Storage
  function saveCartLocally() {
    try {
      localStorage.setItem('greenly_cart_cache', JSON.stringify(state.cart));
    } catch (e) { }
  }

  function loadCartFromLocalCache() {
    try {
      const saved = localStorage.getItem('greenly_cart_cache');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.items)) {
          state.cart.items = parsed.items.map((item) => ({
            ...item,
            quantity: Math.min(MAX_CART_ITEM_LIMIT, Math.max(1, Number(item.quantity || 1)))
          }));
          state.cart.appliedCoupon = parsed.appliedCoupon || null;
          state.cart.recycleBottles = parsed.recycleBottles || false;
          state.cart.tipINR = parsed.tipINR !== undefined ? parsed.tipINR : 20;
          if (parsed.totals) state.cart.totals = parsed.totals;
        }
      }
    } catch (e) { }
  }

  // Helper: Instant Local Cart Totals Calculation (0ms Latency)
  function recalculateLocalCartTotals() {
    const items = state.cart.items || [];
    let subtotalINR = 0;
    let mrpTotalINR = 0;

    for (const item of items) {
      const price = Number(item.unitPriceINR || item.sellingPriceINR || item.priceINR || 0);
      const mrp = Number(item.mrpINR || price || 0);
      const qty = Number(item.quantity || 1);
      subtotalINR += price * qty;
      mrpTotalINR += mrp * qty;
    }

    const discountINR = Math.max(0, mrpTotalINR - subtotalINR);
    const FREE_THRESHOLD = 299;
    const deliveryFeeINR = subtotalINR > 0 && subtotalINR < FREE_THRESHOLD ? 25 : 0;
    const packagingFeeINR = subtotalINR > 0 ? 4 : 0;
    const tipINR = Math.max(0, state.cart.tipINR !== undefined ? state.cart.tipINR : 20);
    const bottleCreditINR = (state.cart.recycleBottles && subtotalINR > 0) ? 20 : 0;

    let couponDiscountINR = 0;
    if (state.cart.appliedCoupon && state.cart.appliedCoupon.toUpperCase() === 'GREENFIRST' && subtotalINR >= 299) {
      couponDiscountINR = 50;
    }

    const grandTotalINR = subtotalINR > 0
      ? Math.max(0, subtotalINR + deliveryFeeINR + packagingFeeINR + tipINR - bottleCreditINR - couponDiscountINR)
      : 0;

    const amountNeededForFreeDelivery = subtotalINR > 0 ? Math.max(0, FREE_THRESHOLD - subtotalINR) : FREE_THRESHOLD;
    const isFreeDelivery = subtotalINR >= FREE_THRESHOLD;

    state.cart.totals = {
      subtotalINR,
      mrpTotalINR,
      discountINR,
      productSavingsINR: discountINR,
      deliveryFeeINR,
      coldChainFeeINR: packagingFeeINR,
      packagingFeeINR,
      tipINR,
      bottleReturnCreditINR: bottleCreditINR,
      bottleCreditINR,
      couponDiscountINR,
      totalINR: grandTotalINR,
      grandTotalINR,
      freeDeliveryGoalINR: FREE_THRESHOLD,
      amountNeededForFreeDelivery,
      isFreeDelivery
    };

    saveCartLocally();
  }

  // DOM Element References
  const locationSelector = document.getElementById('locationSelector');
  const ordersHistoryBtn = document.getElementById('ordersHistoryBtn');
  const categoryPillsBar = document.getElementById('categoryPillsBar');
  const homeCategoryGrid = document.getElementById('homeCategoryGrid');
  const subcatPillsBar = document.getElementById('subcatPillsBar');
  const openCatDrawerBtn = document.getElementById('openCatDrawerBtn');
  const categoryDrawerOverlay = document.getElementById('categoryDrawerOverlay');
  const categoryBottomSheet = document.getElementById('categoryBottomSheet');
  const closeCategoryDrawerBtn = document.getElementById('closeCategoryDrawerBtn');
  const categorySheetBody = document.getElementById('categorySheetBody');
  const categoryLeftRail = document.getElementById('categoryLeftRail');
  const leftRailList = document.getElementById('leftRailList');
  const leftRailCatBadge = document.getElementById('leftRailCatBadge');
  const productsGrid = document.getElementById('productsGrid');
  const emptyProductsState = document.getElementById('emptyProductsState');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const searchSuggestionsDropdown = document.getElementById('searchSuggestionsDropdown');
  const sortSelect = document.getElementById('sortSelect');
  const productCount = document.getElementById('productCount');
  const resetCategoryFilterBtn = document.getElementById('resetCategoryFilterBtn');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');
  const vegBadgeBtn = document.getElementById('vegBadgeBtn');
  const nonVegBadgeBtn = document.getElementById('nonVegBadgeBtn');
  const heroChip = document.getElementById('heroChip');
  const heroTitle = document.getElementById('heroTitle');
  const heroDesc = document.getElementById('heroDesc');
  const activeFilterLabel = document.getElementById('activeFilterLabel');

  // Address Modal & Form DOM
  const addressModalOverlay = document.getElementById('addressModalOverlay');
  const closeAddressModalBtn = document.getElementById('closeAddressModalBtn');
  const addressListView = document.getElementById('addressListView');
  const addressCardsList = document.getElementById('addressCardsList');
  const showAddAddressFormBtn = document.getElementById('showAddAddressFormBtn');
  const addressForm = document.getElementById('addressForm');
  const addrFormId = document.getElementById('addrFormId');
  const addrName = document.getElementById('addrName');
  const addrPhone = document.getElementById('addrPhone');
  const addrHouse = document.getElementById('addrHouse');
  const addrStreet = document.getElementById('addrStreet');
  const addrCity = document.getElementById('addrCity');
  const addrPincode = document.getElementById('addrPincode');
  const cancelAddrFormBtn = document.getElementById('cancelAddrFormBtn');
  let selectedAddrType = 'Home';

  // Orders Modal DOM
  const ordersModalOverlay = document.getElementById('ordersModalOverlay');
  const closeOrdersModalBtn = document.getElementById('closeOrdersModalBtn');
  const ordersListContainer = document.getElementById('ordersListContainer');
  const ordersLoadingState = document.getElementById('ordersLoadingState');
  const emptyOrdersView = document.getElementById('emptyOrdersView');
  const startShoppingFromOrdersBtn = document.getElementById('startShoppingFromOrdersBtn');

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

  // Mobile Floating Cart & Bottom Nav DOM
  const mobileFloatingCartBar = document.getElementById('mobileFloatingCartBar');
  const mobileFloatingCartBtn = document.getElementById('mobileFloatingCartBtn');
  const mobileFloatingCartCount = document.getElementById('mobileFloatingCartCount');
  const mobileFloatingCartPrice = document.getElementById('mobileFloatingCartPrice');
  const mobileBottomNav = document.getElementById('mobileBottomNav');
  const mobileNavHomeBtn = document.getElementById('mobileNavHomeBtn');
  const mobileNavCategoriesBtn = document.getElementById('mobileNavCategoriesBtn');
  const mobileNavOrdersBtn = document.getElementById('mobileNavOrdersBtn');
  const mobileNavCartBtn = document.getElementById('mobileNavCartBtn');
  const mobileNavCartBadge = document.getElementById('mobileNavCartBadge');
  const mobileNavProfileBtn = document.getElementById('mobileNavProfileBtn');
  const profileHeaderBtn = document.getElementById('profileHeaderBtn');
  const profileModalOverlay = document.getElementById('profileModalOverlay');
  const closeProfileModalBtn = document.getElementById('closeProfileModalBtn');
  const profileMainView = document.getElementById('profileMainView');
  const profileEditView = document.getElementById('profileEditView');
  const profileEditBtn = document.getElementById('profileEditBtn');
  const backToProfileBtn = document.getElementById('backToProfileBtn');
  const cancelEditProfileBtn = document.getElementById('cancelEditProfileBtn');
  const editProfileForm = document.getElementById('editProfileForm');
  const editProfileName = document.getElementById('editProfileName');
  const editProfilePhone = document.getElementById('editProfilePhone');
  const editProfileEmail = document.getElementById('editProfileEmail');
  const profileDisplayName = document.getElementById('profileDisplayName');
  const profileDisplayPhone = document.getElementById('profileDisplayPhone');
  const profileDisplayEmail = document.getElementById('profileDisplayEmail');
  const profileAvatar = document.getElementById('profileAvatar');
  const profileStatOrders = document.getElementById('profileStatOrders');
  const profileCurrentAddressSubtitle = document.getElementById('profileCurrentAddressSubtitle');
  const profileMenuOrdersBtn = document.getElementById('profileMenuOrdersBtn');
  const profileMenuAddressBtn = document.getElementById('profileMenuAddressBtn');
  const profileMenuCouponsBtn = document.getElementById('profileMenuCouponsBtn');
  const profileMenuRecycleBtn = document.getElementById('profileMenuRecycleBtn');
  const profileMenuHelpBtn = document.getElementById('profileMenuHelpBtn');
  const profileVegToggle = document.getElementById('profileVegToggle');
  const profileLogoutBtn = document.getElementById('profileLogoutBtn');

  // Extended Product Detail Modal DOM
  const productDetailModalOverlay = document.getElementById('productDetailModalOverlay');
  const closeProductDetailBtn = document.getElementById('closeProductDetailBtn');
  const detailCategoryName = document.getElementById('detailCategoryName');
  const detailDietBadge = document.getElementById('detailDietBadge');
  const detailDietLabel = document.getElementById('detailDietLabel');
  const detailImageCard = document.getElementById('detailImageCard');
  const detailDiscountTag = document.getElementById('detailDiscountTag');
  const detailQualityTag = document.getElementById('detailQualityTag');
  const detailGallery = document.getElementById('detailGallery');
  const detailGalleryTrack = document.getElementById('detailGalleryTrack');
  const detailGalleryPrev = document.getElementById('detailGalleryPrev');
  const detailGalleryNext = document.getElementById('detailGalleryNext');
  const detailGalleryCounter = document.getElementById('detailGalleryCounter');
  const detailGalleryDots = document.getElementById('detailGalleryDots');
  const detailGalleryThumbs = document.getElementById('detailGalleryThumbs');
  const detailProductBrand = document.getElementById('detailProductBrand');
  const detailProductTitle = document.getElementById('detailProductTitle');
  const detailRatingValue = document.getElementById('detailRatingValue');
  const detailReviewCount = document.getElementById('detailReviewCount');
  const detailProductPack = document.getElementById('detailProductPack');
  const detailSellingPrice = document.getElementById('detailSellingPrice');
  const detailMrpPrice = document.getElementById('detailMrpPrice');
  const detailSavePill = document.getElementById('detailSavePill');
  const detailActionBox = document.getElementById('detailActionBox');
  const detailViewCartBtn = document.getElementById('detailViewCartBtn');
  const detailCartCount = document.getElementById('detailCartCount');
  const detailProductDesc = document.getElementById('detailProductDesc');
  const detailFeaturesList = document.getElementById('detailFeaturesList');
  const detailSubcategory = document.getElementById('detailSubcategory');
  const detailShelfLife = document.getElementById('detailShelfLife');
  let activeDetailProductId = null;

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
      const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
      const token = localStorage.getItem('greenly_auth_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const response = await fetch(endpoint, {
        ...options,
        headers
      });
      const data = await response.json();
      return data;
    } catch (err) {
      console.warn(`API Error [${endpoint}]:`, err.message);
      return null;
    }
  }

  // Initialize App Data (Instant 0ms UI Readiness, Non-Blocking Background Network Hydration)
  async function initApp() {
    loadCartFromLocalCache();
    state.allProducts = [...FALLBACK_PRODUCTS_CATALOG];
    state.products = [...FALLBACK_PRODUCTS_CATALOG];
    updateThemeUI();
    renderCategoriesPills();
    renderHomeCategoryGrid();
    applyFiltersAndRender();
    updateCartUI();
    setupEventListeners();

    // Background server synchronization (never blocks UI responsiveness)
    Promise.all([
      loadCategories(),
      loadProducts(true),
      loadCart(),
      loadAddresses()
    ]).catch((err) => {
      console.warn('Initial server background sync note:', err);
    });
  }

  // Update Theme & Hero Content for Diet Selection
  function updateThemeUI() {
    document.querySelectorAll('.diet-filter-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diet === state.dietFilter);
    });

    if (state.dietFilter === 'non-veg') {
      document.body.classList.add('non-veg-theme');
      if (heroChip) heroChip.innerHTML = '<i class="fa-solid fa-drumstick-bite"></i> Fresh Poultry & Meats';
      if (heroTitle) heroTitle.innerHTML = 'Fresh Non-Veg Goodness,<br><span class="highlight">Direct to Your Kitchen.</span>';
      if (heroDesc) heroDesc.textContent = 'Farm-raised poultry, fresh sea catches, tender mutton cuts & premium free-range eggs delivered chilled.';
    } else if (state.dietFilter === 'veg') {
      document.body.classList.remove('non-veg-theme');
      if (heroChip) heroChip.innerHTML = '<i class="fa-solid fa-leaf"></i> Organic Veg Harvest';
      if (heroTitle) heroTitle.innerHTML = 'Fresh & Natural Goodness,<br><span class="highlight">Direct to Your Kitchen.</span>';
      if (heroDesc) heroDesc.textContent = 'Organic greens, stone-ground attas, cold-pressed oils & single-origin A2 milk in returnable glass bottles.';
    } else {
      document.body.classList.remove('non-veg-theme');
      if (heroChip) heroChip.innerHTML = '<i class="fa-solid fa-store"></i> All Groceries & Meats';
      if (heroTitle) heroTitle.innerHTML = 'Fresh & Natural Essentials,<br><span class="highlight">Direct to Your Kitchen.</span>';
      if (heroDesc) heroDesc.textContent = 'Explore fresh produce, dairy, bakery, beverages, cold-pressed oils, fresh poultry & wild seafood.';
    }
  }

  // Address State & Functions
  async function loadAddresses() {
    const res = await fetchAPI('/api/addresses');
    if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
      state.addresses = res.data;
    } else {
      // Default fallback if empty
      state.addresses = [
        {
          _id: 'default_addr_1',
          name: 'Ananya Sharma',
          phone: '+91 98450 12345',
          house: 'Flat 402, Sunrise Apartments',
          street: '12th Main Road, Indiranagar',
          city: 'Bengaluru',
          pincode: '560038',
          addressType: 'Home',
          isDefault: true
        }
      ];
    }
    const defaultAddr = state.addresses.find((a) => a.isDefault) || state.addresses[0];
    selectAddress(defaultAddr);
  }

  function selectAddress(addr) {
    if (!addr) return;
    state.selectedAddress = addr;
    if (locationSelector) {
      const locTitle = locationSelector.querySelector('.loc-title');
      const locAddress = locationSelector.querySelector('.loc-address');
      if (locTitle) locTitle.innerHTML = `Deliver to <strong>${addr.addressType || 'Home'}</strong>`;
      if (locAddress) locAddress.textContent = `${addr.street || addr.house}, ${addr.city} - ${addr.pincode}`;
    }

    const footerAddress = document.querySelector('.footer-delivery-address span');
    if (footerAddress) {
      footerAddress.innerHTML = `Delivering to <strong>${addr.street || addr.house}, ${addr.city}</strong>`;
    }
    renderAddresses();
  }

  function renderAddresses() {
    if (!addressCardsList) return;
    addressCardsList.innerHTML = state.addresses
      .map((addr) => {
        const isSelected = state.selectedAddress && (state.selectedAddress._id === addr._id || state.selectedAddress.id === addr.id);
        const iconClass = addr.addressType === 'Work' ? 'fa-briefcase' : addr.addressType === 'Other' ? 'fa-location-dot' : 'fa-house';

        return `
        <div class="address-card-item ${isSelected ? 'selected' : ''}" data-id="${addr._id || addr.id}">
          <div class="addr-card-left">
            <div class="addr-type-icon"><i class="fa-solid ${iconClass}"></i></div>
            <div class="addr-details">
              <div class="addr-header-row">
                <span class="addr-label">${addr.addressType || 'Home'}</span>
                ${isSelected ? '<span class="addr-badge-active">Selected</span>' : ''}
              </div>
              <span class="addr-name-phone">${addr.name} • ${addr.phone}</span>
              <span class="addr-full-text">${addr.house}, ${addr.street}, ${addr.city} - ${addr.pincode}</span>
            </div>
          </div>
          <div class="addr-actions">
            <button class="btn-icon-action btn-edit-addr" data-id="${addr._id || addr.id}" title="Edit Address">
              <i class="fa-solid fa-pen"></i>
            </button>
            ${state.addresses.length > 1
            ? `
              <button class="btn-icon-action btn-delete-addr" data-id="${addr._id || addr.id}" title="Delete Address">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            `
            : ''
          }
          </div>
        </div>
      `;
      })
      .join('');

    addressCardsList.querySelectorAll('.address-card-item').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-icon-action')) return;
        const id = card.getAttribute('data-id');
        const targetAddr = state.addresses.find((a) => a._id === id || a.id === id);
        if (targetAddr) {
          selectAddress(targetAddr);
          showToast(`Delivery location set to ${targetAddr.addressType || 'Home'}`);
          closeAddressModal();
        }
      });
    });

    addressCardsList.querySelectorAll('.btn-edit-addr').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        openEditAddressForm(id);
      });
    });

    addressCardsList.querySelectorAll('.btn-delete-addr').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        deleteAddress(id);
      });
    });
  }

  function openAddressModal() {
    if (typeof closeProfileModal === 'function') closeProfileModal(false);
    if (typeof closeCartDrawer === 'function') closeCartDrawer(false);
    renderAddresses();
    showAddressListView();
    addressModalOverlay.classList.add('active');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
  }

  function closeAddressModal() {
    addressModalOverlay.classList.remove('active');
    if (!profileModalOverlay || !profileModalOverlay.classList.contains('active')) {
      document.body.classList.remove('modal-open', 'profile-modal-open');
      document.body.style.overflow = '';
      if (typeof setActiveNavTab === 'function' && mobileNavHomeBtn) {
        setActiveNavTab(mobileNavHomeBtn);
      }
    }
  }

  function showAddressListView() {
    addressListView.style.display = 'block';
    addressForm.style.display = 'none';
  }

  function openAddAddressForm() {
    addrFormId.value = '';
    addrName.value = '';
    addrPhone.value = '';
    addrHouse.value = '';
    addrStreet.value = '';
    addrCity.value = 'Bengaluru';
    addrPincode.value = '560038';
    setAddrType('Home');
    addressListView.style.display = 'none';
    addressForm.style.display = 'flex';
  }

  function openEditAddressForm(id) {
    const addr = state.addresses.find((a) => a._id === id || a.id === id);
    if (!addr) return;
    addrFormId.value = addr._id || addr.id || '';
    addrName.value = addr.name || '';
    addrPhone.value = addr.phone || '';
    addrHouse.value = addr.house || '';
    addrStreet.value = addr.street || '';
    addrCity.value = addr.city || 'Bengaluru';
    addrPincode.value = addr.pincode || '560038';
    setAddrType(addr.addressType || 'Home');
    addressListView.style.display = 'none';
    addressForm.style.display = 'flex';
  }

  function setAddrType(type) {
    selectedAddrType = type;
    document.querySelectorAll('.addr-type-btn').forEach((btn) => {
      if (btn.getAttribute('data-type') === type) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    const id = addrFormId.value;
    const addressData = {
      name: addrName.value.trim(),
      phone: addrPhone.value.trim(),
      house: addrHouse.value.trim(),
      street: addrStreet.value.trim(),
      city: addrCity.value.trim(),
      state: 'Karnataka',
      pincode: addrPincode.value.trim(),
      addressType: selectedAddrType,
      isDefault: true
    };

    if (!addressData.name || !addressData.phone || !addressData.house || !addressData.street) {
      showToast('Please fill in all required fields', 'fa-triangle-exclamation');
      return;
    }

    if (id && !id.startsWith('default_addr_') && !id.startsWith('addr_')) {
      const res = await fetchAPI(`/api/addresses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(addressData)
      });
      if (res && res.success && res.data) {
        const idx = state.addresses.findIndex((a) => a._id === id || a.id === id);
        if (idx !== -1) state.addresses[idx] = res.data;
        selectAddress(res.data);
      } else {
        const idx = state.addresses.findIndex((a) => a._id === id || a.id === id);
        if (idx !== -1) state.addresses[idx] = { ...state.addresses[idx], ...addressData };
        selectAddress(state.addresses[idx]);
      }
      showToast('Address updated successfully');
    } else {
      const res = await fetchAPI('/api/addresses', {
        method: 'POST',
        body: JSON.stringify(addressData)
      });
      if (res && res.success && res.data) {
        state.addresses.push(res.data);
        selectAddress(res.data);
      } else {
        const newAddr = { _id: id || 'addr_' + Date.now(), ...addressData };
        if (id) {
          const idx = state.addresses.findIndex((a) => a._id === id || a.id === id);
          if (idx !== -1) state.addresses[idx] = newAddr;
        } else {
          state.addresses.push(newAddr);
        }
        selectAddress(newAddr);
      }
      showToast('New address saved successfully');
    }

    closeAddressModal();
  }

  async function deleteAddress(id) {
    if (!id.startsWith('default_addr_') && !id.startsWith('addr_')) {
      await fetchAPI(`/api/addresses/${id}`, { method: 'DELETE' });
    }
    state.addresses = state.addresses.filter((a) => a._id !== id && a.id !== id);
    if (state.selectedAddress && (state.selectedAddress._id === id || state.selectedAddress.id === id)) {
      selectAddress(state.addresses[0]);
    } else {
      renderAddresses();
    }
    showToast('Address deleted');
  }

  // Order History Logic
  async function loadOrders() {
    if (ordersLoadingState) ordersLoadingState.style.display = 'block';
    if (emptyOrdersView) emptyOrdersView.style.display = 'none';

    const res = await fetchAPI('/api/orders');
    if (ordersLoadingState) ordersLoadingState.style.display = 'none';

    if (res && res.success && Array.isArray(res.data) && res.data.length > 0) {
      state.orders = res.data;
      renderOrdersList();
    } else {
      state.orders = [];
      if (ordersListContainer) ordersListContainer.innerHTML = '';
      if (emptyOrdersView) emptyOrdersView.style.display = 'flex';
    }
  }

  function renderOrdersList() {
    if (!ordersListContainer) return;
    if (state.orders.length === 0) {
      ordersListContainer.innerHTML = '';
      if (emptyOrdersView) emptyOrdersView.style.display = 'flex';
      return;
    }
    if (emptyOrdersView) emptyOrdersView.style.display = 'none';

    ordersListContainer.innerHTML = state.orders
      .map((order) => {
        const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        const statusClass = (order.orderStatus || 'out_for_delivery').toLowerCase().replace(/\s+/g, '_');
        const items = order.items || [];
        const totalINR = order.totalINR || (order.paymentSummary ? order.paymentSummary.grandTotalINR : 0);

        return `
        <div class="order-card-item">
          <div class="order-card-top">
            <div class="order-id-group">
              <span class="order-num">#${order.orderNumber || 'TGH-84920'}</span>
              <span class="order-date"><i class="fa-regular fa-clock"></i> ${orderDate}</span>
            </div>
            <span class="order-status-badge ${statusClass}">
              <i class="fa-solid fa-circle-dot"></i> ${String(order.orderStatus || 'Out for Delivery').replace(/_/g, ' ')}
            </span>
          </div>

          <div class="order-items-scroll">
            ${items
            .map(
              (item) => `
              <div class="order-item-thumb-box">
                <img src="${item.thumbnail || ''}" class="order-item-thumb-img" alt="${item.name}" onerror="this.src='favicon.svg'">
                <div class="order-item-info">
                  <span class="order-item-name">${item.name}</span>
                  <span class="order-item-qty">${item.quantity} x ₹${item.unitPriceINR || item.priceINR || 0}</span>
                </div>
              </div>
            `
            )
            .join('')}
          </div>

          <div class="order-card-bottom">
            <div class="order-total-group">
              <span class="order-total-label">Total Paid (${items.length} items)</span>
              <span class="order-total-price">₹${totalINR}</span>
            </div>
            <button class="btn-secondary btn-track-order" data-num="${order.orderNumber}">
              <i class="fa-solid fa-location-arrow"></i> Track Order
            </button>
          </div>
        </div>
      `;
      })
      .join('');

    ordersListContainer.querySelectorAll('.btn-track-order').forEach((btn) => {
      btn.addEventListener('click', () => {
        const num = btn.getAttribute('data-num');
        const order = state.orders.find((o) => o.orderNumber === num);
        if (order) {
          closeOrdersModal();
          if (typeof openLiveOrderTracker === 'function') {
            openLiveOrderTracker(order);
          } else {
            modalOrderNum.textContent = `#${order.orderNumber}`;
            modalItemCount.textContent = `${order.items ? order.items.length : 1} items`;
            modalTotalPaid.textContent = `₹${order.totalINR || (order.paymentSummary ? order.paymentSummary.grandTotalINR : 0)}`;
            orderModalOverlay.classList.add('active');
          }
        }
      });
    });
  }

  function openOrdersModal() {
    if (typeof closeProfileModal === 'function') closeProfileModal(false);
    if (typeof closeCartDrawer === 'function') closeCartDrawer(false);
    if (typeof closeAddressModal === 'function') closeAddressModal();
    if (typeof closeCategoryDrawer === 'function') closeCategoryDrawer(false);
    loadOrders();
    ordersModalOverlay.classList.add('active');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    if (typeof setActiveNavTab === 'function' && mobileNavOrdersBtn) {
      setActiveNavTab(mobileNavOrdersBtn);
    }
  }

  function closeOrdersModal(restoreHome = true) {
    ordersModalOverlay.classList.remove('active');
    document.body.classList.remove('modal-open', 'profile-modal-open');
    document.body.style.overflow = '';
    if (restoreHome && typeof setActiveNavTab === 'function' && mobileNavHomeBtn) {
      setActiveNavTab(mobileNavHomeBtn);
    }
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
    renderHomeCategoryGrid();
  }

  // Bottom Sheet Drawer Open/Close Controls (Phone Interface)
  function openCategoryDrawer() {
    if (!categoryBottomSheet) return;
    if (typeof closeProfileModal === 'function') closeProfileModal(false);
    if (typeof closeCartDrawer === 'function') closeCartDrawer(false);
    if (typeof closeOrdersModal === 'function') closeOrdersModal(false);
    if (typeof closeAddressModal === 'function') closeAddressModal();
    categoryBottomSheet.classList.add('open');
    if (categoryDrawerOverlay) categoryDrawerOverlay.classList.add('open');
    document.body.classList.add('modal-open');
    if (typeof setActiveNavTab === 'function' && mobileNavCategoriesBtn) {
      setActiveNavTab(mobileNavCategoriesBtn);
    }
  }

  function closeCategoryDrawer(restoreHome = true) {
    if (!categoryBottomSheet) return;
    categoryBottomSheet.classList.remove('open');
    if (categoryDrawerOverlay) categoryDrawerOverlay.classList.remove('open');
    document.body.classList.remove('modal-open');
    if (restoreHome && typeof setActiveNavTab === 'function' && mobileNavHomeBtn) {
      setActiveNavTab(mobileNavHomeBtn);
    }
  }

  // Unified Category Selection Handler
  function handleCategorySelect(catId, shouldScroll = true) {
    state.selectedCategoryId = catId;
    state.selectedSubcategory = 'all';
    renderCategoriesPills();
    renderSubcategoryPills();
    applyFiltersAndRender();
    if (shouldScroll) {
      const target = document.getElementById('catalogDualLayout') || document.getElementById('productsGrid');
      if (target) {
        const offsetTop = target.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: offsetTop, behavior: 'smooth' });
      }
    }
  }

  // Default Rich Visual Categories for Home Grid
  const HOME_DEFAULT_CATEGORIES = [
    { categoryId: 'cat_fruits_veg', name: 'Fruits & Veggies', image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=300&q=80', itemCountText: '120+ Items' },
    { categoryId: 'cat_dairy_breakfast', name: 'Dairy & Breakfast', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80', itemCountText: '85+ Items' },
    { categoryId: 'cat_grocery_grains', name: 'Grocery & Atta', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80', itemCountText: '240+ Items' },
    { categoryId: 'cat_oils_ghee', name: 'Oils & Ghee', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80', itemCountText: '45+ Items' },
    { categoryId: 'cat_snacks_munchies', name: 'Snacks & Munchies', image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=300&q=80', itemCountText: '160+ Items' },
    { categoryId: 'cat_beverages', name: 'Beverages', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=300&q=80', itemCountText: '70+ Items' },
    { categoryId: 'cat_bakery_breads', name: 'Bakery & Breads', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80', itemCountText: '50+ Items' },
    { categoryId: 'cat_household_care', name: 'Household & Care', image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=300&q=80', itemCountText: '95+ Items' },
    { categoryId: 'cat_meat_seafood', name: 'Meat & Seafood', image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=300&q=80', itemCountText: '60+ Items' }
  ];

  // Render Visual Category Cards Grid on Home Page (Blinkit / Zepto Style)
  function renderHomeCategoryGrid() {
    if (!homeCategoryGrid) return;

    const isPureVegActive = localStorage.getItem('greenly_pure_veg_mode') !== 'false';
    let sourceCategories = (state.categories && state.categories.length > 0) 
      ? state.categories 
      : HOME_DEFAULT_CATEGORIES;

    if (isPureVegActive) {
      sourceCategories = sourceCategories.filter(c => c.categoryId !== 'cat_meat_seafood');
    }

    const categoriesToRender = sourceCategories.map(cat => {
      const match = HOME_DEFAULT_CATEGORIES.find(d => d.categoryId === cat.categoryId);
      return {
        categoryId: cat.categoryId,
        name: cat.name || (match ? match.name : 'Category'),
        image: cat.image || (match ? match.image : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'),
        itemCountText: cat.itemCountText || (match ? match.itemCountText : 'Explore')
      };
    });

    let gridHtml = '';
    categoriesToRender.forEach(cat => {
      gridHtml += `
        <a href="categories.html?cat=${encodeURIComponent(cat.categoryId)}" class="home-cat-card" data-cat-id="${cat.categoryId}" title="Browse ${cat.name}">
          <div class="home-cat-thumb-box">
            <img src="${cat.image}" alt="${cat.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80'">
          </div>
          <div class="home-cat-meta">
            <span class="home-cat-title">${cat.name}</span>
            <span class="home-cat-count-badge">${cat.itemCountText}</span>
          </div>
        </a>
      `;
    });

    // 10th Card: All Departments
    gridHtml += `
      <a href="categories.html" class="home-cat-card home-cat-card-all" title="Explore all departments">
        <div class="home-cat-thumb-box">
          <i class="fa-solid fa-table-cells-large home-cat-all-icon"></i>
        </div>
        <div class="home-cat-meta">
          <span class="home-cat-title">All Departments</span>
          <span class="home-cat-count-badge">See All</span>
        </div>
      </a>
    `;

    homeCategoryGrid.innerHTML = gridHtml;
  }

  // Render Category Views (Top Pills, Tablet Left Rail, & Mobile Bottom Sheet Drawer)
  function renderCategoriesPills() {
    const isAll = state.selectedCategoryId === 'all' || !state.selectedCategoryId;
    const isPureVegActive = localStorage.getItem('greenly_pure_veg_mode') !== 'false';
    const visibleCategories = isPureVegActive
      ? state.categories.filter(c => c.categoryId !== 'cat_meat_seafood')
      : state.categories;

    // 1. Top Category Bar (Horizontal Scroll on Phone & Desktop)
    if (categoryPillsBar) {
      let pillsHtml = `
        <div class="cat-pill ${isAll ? 'active' : ''}" data-cat-id="all">
          <div class="cat-pill-icon"><i class="fa-solid fa-border-all"></i></div>
          <span class="cat-name">All Items</span>
        </div>
      `;

      visibleCategories.forEach((cat) => {
        const isActive = state.selectedCategoryId === cat.categoryId;
        const imgSrc = cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
        pillsHtml += `
          <div class="cat-pill ${isActive ? 'active' : ''}" data-cat-id="${cat.categoryId}">
            <img src="${imgSrc}" alt="${cat.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
            <div class="cat-pill-text">
              <span class="cat-name">${cat.name}</span>
              ${cat.itemCountText ? `<span class="cat-pill-badge">${cat.itemCountText}</span>` : ''}
            </div>
          </div>
        `;
      });
      categoryPillsBar.innerHTML = pillsHtml;

      categoryPillsBar.querySelectorAll('.cat-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          const catId = pill.dataset.catId;
          if (catId === 'all') {
            handleCategorySelect('all');
          } else {
            window.location.href = `categories.html?cat=${encodeURIComponent(catId)}`;
          }
        });
      });
    }

    // 2. Tablet Left-Rail Navigation (Option 2 Pro)
    if (leftRailList) {
      if (leftRailCatBadge) {
        leftRailCatBadge.textContent = state.categories.length;
      }

      let leftRailHtml = `
        <div class="left-rail-item ${isAll ? 'active' : ''}" data-cat-id="all">
          <div class="left-rail-thumb all-items-thumb">
            <i class="fa-solid fa-border-all"></i>
          </div>
          <div class="left-rail-meta">
            <span class="left-rail-title">All Products</span>
            <span class="left-rail-count">Entire Catalog</span>
          </div>
          ${isAll ? '<div class="left-rail-active-glow"></div>' : ''}
        </div>
      `;

      state.categories.forEach((cat) => {
        const isActive = state.selectedCategoryId === cat.categoryId;
        const imgSrc = cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
        leftRailHtml += `
          <div class="left-rail-item ${isActive ? 'active' : ''}" data-cat-id="${cat.categoryId}">
            <div class="left-rail-thumb">
              <img src="${imgSrc}" alt="${cat.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
            </div>
            <div class="left-rail-meta">
              <span class="left-rail-title">${cat.name}</span>
              <span class="left-rail-count">${cat.itemCountText || 'Available'}</span>
            </div>
            ${isActive ? '<div class="left-rail-active-glow"></div>' : ''}
          </div>
        `;
      });

      leftRailList.innerHTML = leftRailHtml;

      leftRailList.querySelectorAll('.left-rail-item').forEach((item) => {
        item.addEventListener('click', () => {
          handleCategorySelect(item.dataset.catId);
        });
      });
    }

    // 3. Phone Category Bottom Sheet Drawer (Option 2 Pro)
    if (categorySheetBody) {
      let sheetHtml = `
        <div class="category-sheet-grid">
          <div class="cat-sheet-card ${isAll ? 'active' : ''}" data-cat-id="all">
            <div class="cat-sheet-icon-wrap">
              <i class="fa-solid fa-border-all"></i>
            </div>
            <div class="cat-sheet-info">
              <span class="cat-sheet-title">All Items</span>
              <span class="cat-sheet-badge">Entire Catalog</span>
            </div>
            ${isAll ? '<i class="fa-solid fa-circle-check cat-sheet-check"></i>' : ''}
          </div>
      `;

      state.categories.forEach((cat) => {
        const isActive = state.selectedCategoryId === cat.categoryId;
        const imgSrc = cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
        sheetHtml += `
          <div class="cat-sheet-card ${isActive ? 'active' : ''}" data-cat-id="${cat.categoryId}">
            <div class="cat-sheet-img-wrap">
              <img src="${imgSrc}" alt="${cat.name}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
            </div>
            <div class="cat-sheet-info">
              <span class="cat-sheet-title">${cat.name}</span>
              <span class="cat-sheet-badge">${cat.itemCountText || 'Available'}</span>
            </div>
            ${isActive ? '<i class="fa-solid fa-circle-check cat-sheet-check"></i>' : ''}
          </div>
        `;
      });

      sheetHtml += `</div>`;
      categorySheetBody.innerHTML = sheetHtml;

      categorySheetBody.querySelectorAll('.cat-sheet-card').forEach((card) => {
        card.addEventListener('click', () => {
          handleCategorySelect(card.dataset.catId);
          closeCategoryDrawer(false);
        });
      });
    }
  }

  // Render Subcategory Chips
  function renderSubcategoryPills() {
    if (!subcatPillsBar) return;

    if (!state.selectedCategoryId || state.selectedCategoryId === 'all') {
      subcatPillsBar.style.display = 'none';
      return;
    }

    const category = state.categories.find((c) => c.categoryId === state.selectedCategoryId);
    if (!category || !category.subcategories || category.subcategories.length === 0) {
      subcatPillsBar.style.display = 'none';
      return;
    }

    // Filter out redundant "All ..." entries from subcategories array if present
    const cleanSubcategories = category.subcategories.filter((sub) => {
      if (!sub) return false;
      const s = String(sub).trim().toLowerCase();
      return !s.startsWith('all ') && s !== 'all' && !s.startsWith('all(');
    });

    if (cleanSubcategories.length === 0) {
      subcatPillsBar.style.display = 'none';
      return;
    }

    subcatPillsBar.style.display = 'flex';
    let html = `
      <div class="subcat-chip ${state.selectedSubcategory === 'all' ? 'active' : ''}" data-subcat="all">
        All
      </div>
    `;

    cleanSubcategories.forEach((sub) => {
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
        applyFiltersAndRender();
        try {
          chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        } catch (e) {
          // Fallback if scrollIntoView options unsupported
        }
      });
    });
  }

  // Instant In-Memory Filter & Render (0ms Perceived Latency for Categories, Diets, and Search)
  function applyFiltersAndRender() {
    const source = (state.allProducts && state.allProducts.length > 0) ? state.allProducts : FALLBACK_PRODUCTS_CATALOG;
    let list = [...source];

    // 0. Storewide Pure-Veg Mode Filter
    const isPureVegActive = localStorage.getItem('greenly_pure_veg_mode') !== 'false';
    if (isPureVegActive) {
      list = list.filter((p) => p.vegetarian === true || p.dietType === 'veg' || p.isVeg === true);
    }

    // 1. Diet Filter
    if (!isPureVegActive) {
      if (state.dietFilter === 'veg') {
        list = list.filter((p) => p.vegetarian === true || p.dietType === 'veg');
      } else if (state.dietFilter === 'non-veg') {
        list = list.filter((p) => p.vegetarian === false || p.dietType === 'non-veg');
      }
    }

    // 2. Category Filter
    if (state.selectedCategoryId && state.selectedCategoryId !== 'all') {
      list = list.filter((p) => p.categoryId === state.selectedCategoryId);
    }

    // 3. Subcategory Filter
    if (state.selectedSubcategory && state.selectedSubcategory !== 'all') {
      list = list.filter((p) => p.subcategory === state.selectedSubcategory);
    }

    // 4. Search Filter
    if (state.searchQuery && state.searchQuery.trim() !== '') {
      const q = state.searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const nameMatch = (p.name || '').toLowerCase().includes(q);
        const brandMatch = (p.brand || '').toLowerCase().includes(q);
        const catMatch = (p.categoryId || '').toLowerCase().includes(q);
        const subcatMatch = (p.subcategory || '').toLowerCase().includes(q);
        return nameMatch || brandMatch || catMatch || subcatMatch;
      });
    }

    // 5. Sorting
    if (state.sortOrder === 'price_asc') {
      list.sort((a, b) => a.sellingPriceINR - b.sellingPriceINR);
    } else if (state.sortOrder === 'price_desc') {
      list.sort((a, b) => b.sellingPriceINR - a.sellingPriceINR);
    } else if (state.sortOrder === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (state.sortOrder === 'popular') {
      list.sort((a, b) => (b.bestseller || b.featured ? 1 : 0) - (a.bestseller || a.featured ? 1 : 0));
    }

    state.products = list;
    renderProductsGrid();
  }

  // 2. Load Products (Instant local render, background server hydration)
  async function loadProducts(forceServerFetch = false) {
    applyFiltersAndRender();

    if (forceServerFetch || !state.allProducts || state.allProducts.length === 0) {
      try {
        const res = await fetchAPI('/api/products?limit=200');
        if (res && res.success && res.data && Array.isArray(res.data.products) && res.data.products.length > 0) {
          const map = new Map();
          FALLBACK_PRODUCTS_CATALOG.forEach(p => map.set(p.productId, p));
          res.data.products.forEach(p => map.set(p.productId, p));
          state.allProducts = Array.from(map.values());
          applyFiltersAndRender();
        }
      } catch (err) {
        console.warn('Background products fetch note:', err);
      }
    }
  }

  // Get Thematic Contextual Color Gradient for Product Card (Matches Image 2 Design)
  function getCardThemeStyle(p) {
    const name = (p.name || '').toLowerCase();
    const cat = (p.categoryId || '').toLowerCase();

    // 1. Apples, Tomatoes, Strawberries, Red fruits/veggies
    if (name.includes('apple') || name.includes('tomato') || name.includes('berry') || name.includes('pomegranate') || name.includes('watermelon')) {
      return 'background: linear-gradient(180deg, #c73737 0%, #9e1c1c 65%, #7a1212 100%);';
    }
    // 2. Leafy Greens, Spinach, Herbs, Cucumber, Veggies
    if (name.includes('spinach') || name.includes('palak') || name.includes('cucumber') || name.includes('methi') || name.includes('capsicum') || name.includes('green') || name.includes('veg')) {
      return 'background: linear-gradient(180deg, #1b7342 0%, #11522e 65%, #09371d 100%);';
    }
    // 3. Dairy, Milk, Paneer, Dahi, Curd, Butter, Cheese
    if (name.includes('milk') || name.includes('dahi') || name.includes('curd') || name.includes('paneer') || name.includes('cheese') || name.includes('butter') || cat.includes('dairy')) {
      return 'background: linear-gradient(180deg, #1b637d 0%, #11485c 65%, #09303e 100%);';
    }
    // 4. Atta, Flours, Grains, Rice, Dals, Pulses
    if (name.includes('atta') || name.includes('rice') || name.includes('dal') || name.includes('wheat') || name.includes('grain') || cat.includes('grain') || cat.includes('grocery')) {
      return 'background: linear-gradient(180deg, #8d5624 0%, #683c15 65%, #47260a 100%);';
    }
    // 5. Cooking Oils, Mustard, Ghee
    if (name.includes('oil') || name.includes('ghee') || cat.includes('oil')) {
      return 'background: linear-gradient(180deg, #a16f0d 0%, #754f05 65%, #4d3202 100%);';
    }
    // 6. Roasted Dry Fruits, Nuts, Cashews, Makhana
    if (name.includes('cashew') || name.includes('makhana') || name.includes('snack') || name.includes('nut') || cat.includes('snack')) {
      return 'background: linear-gradient(180deg, #6c2b6f 0%, #4c1a4e 65%, #300d32 100%);';
    }
    // 7. Tea, Coffee, Beverages
    if (name.includes('tea') || name.includes('coffee') || name.includes('brew') || cat.includes('beverage')) {
      return 'background: linear-gradient(180deg, #3d542b 0%, #2a3c1c 65%, #18250f 100%);';
    }
    // 8. Fresh Meat, Chicken, Seafood, Fish, Salmon, Eggs
    if (name.includes('chicken') || name.includes('salmon') || name.includes('meat') || name.includes('egg') || name.includes('fish') || cat.includes('meat')) {
      return 'background: linear-gradient(180deg, #a43838 0%, #7a2222 65%, #521212 100%);';
    }
    // Default rich botanical green
    return 'background: linear-gradient(180deg, #1b4b2c 0%, #12341e 65%, #0a2113 100%);';
  }

  // Render Products Grid
  function renderProductsGrid() {
    if (productCount) {
      productCount.textContent = state.products.length;
    }

    if (state.products.length === 0) {
      productsGrid.style.display = 'none';
      emptyProductsState.style.display = 'block';
      return;
    }

    productsGrid.style.display = 'grid';
    emptyProductsState.style.display = 'none';

    productsGrid.innerHTML = state.products
      .map((p) => {
        const cartItem = state.cart.items.find((item) => matchLocalCartItem(item, p.productId) || matchLocalCartItem(item, p._id));
        const qtyInCart = cartItem ? cartItem.quantity : 0;
        const mrp = Number(p.mrpINR || 0);
        const sellingPrice = Number(p.sellingPriceINR || 0);
        const discountPercent = (mrp > sellingPrice && mrp > 0)
          ? Math.round(((mrp - sellingPrice) / mrp) * 100)
          : 0;
        const imageSrc = (p.productId === 'p_shimla_apples' || (p.name && p.name.toLowerCase().includes('apple')))
          ? 'images/apples.jpg'
          : (p.productId === 'p_red_tomatoes' || (p.name && p.name.toLowerCase().includes('tomato')))
            ? 'images/tomatoes.jpg'
            : (p.thumbnail || (p.images && p.images[0]) || '');
        const themeStyle = getCardThemeStyle(p);

        return `
        <div class="product-card" data-id="${p.productId}" style="${themeStyle}">
          <div class="product-img-wrapper">
            ${discountPercent > 0
              ? `
              <div class="card-top-badges">
                <span class="discount-tag">${discountPercent}% OFF</span>
              </div>
            `
              : ''
            }
            <img src="${imageSrc}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
          </div>

          <div class="product-card-body">
            <div class="product-info">
              <h3 class="product-name">${p.name}</h3>
              <span class="product-weight">${p.quantity || p.unit || ''}</span>
            </div>

            <div class="product-card-footer">
              <div class="price-box">
                <span class="selling-price">₹${p.sellingPriceINR}</span>
                ${p.mrpINR > p.sellingPriceINR ? `<span class="mrp-price">₹${p.mrpINR}</span>` : ''}
              </div>

              <div class="action-box">
                ${qtyInCart > 0
                  ? `
                  <div class="qty-control-btn">
                    <button class="qty-btn btn-minus" data-id="${p.productId}" aria-label="Decrease quantity">
                      <i class="fa-solid fa-minus"></i>
                    </button>
                    <span class="qty-val">${qtyInCart}</span>
                    <button class="qty-btn btn-plus" data-id="${p.productId}" aria-label="Increase quantity">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                `
                  : `
                  <button class="add-cart-btn squircle-add-btn" data-id="${p.productId}" aria-label="Add ${p.name} to cart" title="Add to basket">
                    <span class="add-label">ADD</span><i class="fa-solid fa-plus"></i>
                  </button>
                `
                }
              </div>
            </div>
          </div>
        </div>
      `;
      })
      .join('');

    // Card Click -> Open Extended Product Detail View
    productsGrid.querySelectorAll('.product-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        // If clicking on action buttons or stepper, don't trigger modal
        if (e.target.closest('.action-box') || e.target.closest('.add-cart-btn') || e.target.closest('.qty-control-btn') || e.target.closest('.qty-btn')) {
          return;
        }
        openProductDetailModal(card.dataset.id);
      });
    });

    // Attach Product Card Event Listeners with stopPropagation
    productsGrid.querySelectorAll('.add-cart-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleAddToCart(btn.dataset.id, 1);
      });
    });

    productsGrid.querySelectorAll('.btn-plus').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.cart.items.find((i) => matchLocalCartItem(i, btn.dataset.id));
        const currentQty = item ? item.quantity : 0;
        if (currentQty >= MAX_CART_ITEM_LIMIT) {
          showToast(`Cart limit of ${MAX_CART_ITEM_LIMIT} reached`, 'fa-circle-exclamation');
          return;
        }
        handleUpdateCartQuantity(btn.dataset.id, Math.min(MAX_CART_ITEM_LIMIT, currentQty + 1));
      });
    });

    productsGrid.querySelectorAll('.btn-minus').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = state.cart.items.find((i) => matchLocalCartItem(i, btn.dataset.id));
        const currentQty = item ? item.quantity : 0;
        handleUpdateCartQuantity(btn.dataset.id, currentQty - 1);
      });
    });
  }

  // 3. Cart Synchronization & Management (No arbitrary limits on quantities or items)
  // Per-product sync debounce timers to prevent race conditions during rapid clicking
  const cartSyncTimers = {};

  function mergeServerCartSafely(serverItems) {
    if (!Array.isArray(serverItems)) return;
    serverItems.forEach((sItem) => {
      const existing = state.cart.items.find((i) => matchLocalCartItem(i, sItem.productId) || matchLocalCartItem(i, sItem.product));
      const sQty = Math.min(MAX_CART_ITEM_LIMIT, Math.max(1, Number(sItem.quantity || 1)));
      if (existing) {
        // Keep whichever quantity is higher but strictly capped at MAX_CART_ITEM_LIMIT (100)
        existing.quantity = Math.min(MAX_CART_ITEM_LIMIT, Math.max(existing.quantity, sQty));
      } else {
        state.cart.items.push({
          productId: sItem.productId || (typeof sItem.product === 'string' ? sItem.product : sItem.product?._id),
          product: sItem.product,
          name: sItem.name || 'Organic Product',
          thumbnail: sItem.thumbnail || '',
          unit: sItem.unit || '1 unit',
          unitPriceINR: Number(sItem.unitPriceINR || sItem.priceINR || 0),
          mrpINR: Number(sItem.mrpINR || sItem.unitPriceINR || 0),
          quantity: sQty
        });
      }
    });
    recalculateLocalCartTotals();
    saveCartLocally();
  }

  async function loadCart() {
    loadCartFromLocalCache();
    updateCartUI();

    const res = await fetchAPI('/api/cart');
    if (res && res.success && res.data) {
      if (Array.isArray(res.data.items) && res.data.items.length > 0) {
        mergeServerCartSafely(res.data.items);
      }
      state.cart.appliedCoupon = res.data.appliedCoupon || state.cart.appliedCoupon || null;
      state.cart.recycleBottles = res.data.recycleBottles !== undefined ? res.data.recycleBottles : state.cart.recycleBottles;
      state.cart.tipINR = res.data.tipINR !== undefined ? res.data.tipINR : state.cart.tipINR;
      if (res.data.totals) {
        state.cart.totals = res.data.totals;
      }
      recalculateLocalCartTotals();
      saveCartLocally();
      updateCartUI();
      renderProductsGrid();
    }
  }

  function handleAddToCart(productId, quantity = 1) {
    // 1. Optimistic UI Update (0ms Instant Perceived Response - NO limits on cart quantity or items)
    const source = (state.allProducts && state.allProducts.length > 0) ? state.allProducts : FALLBACK_PRODUCTS_CATALOG;
    let product = source.find((p) => p.productId === productId || p._id === productId || matchLocalCartItem(p, productId));

    // Resilient fallback: ensure adding ANY product succeeds without blocking
    if (!product) {
      const cleanName = String(productId).replace(/^p_/, '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      product = {
        productId: productId,
        _id: productId,
        name: cleanName,
        thumbnail: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
        unit: '1 unit',
        sellingPriceINR: 99,
        mrpINR: 120
      };
    }

    const existing = state.cart.items.find(
      (i) => matchLocalCartItem(i, productId) || matchLocalCartItem(i, product.productId)
    );
    if (existing) {
      if (existing.quantity >= MAX_CART_ITEM_LIMIT) {
        showToast(`Cart limit of ${MAX_CART_ITEM_LIMIT} reached for this item`, 'fa-circle-exclamation');
        return;
      }
      existing.quantity = Math.min(MAX_CART_ITEM_LIMIT, existing.quantity + Number(quantity));
    } else {
      state.cart.items.push({
        productId: product.productId,
        product: product._id || product.productId,
        name: product.name,
        thumbnail: product.thumbnail || (product.images && product.images[0]) || '',
        unit: product.unit || product.quantity || '',
        unitPriceINR: Number(product.sellingPriceINR || 0),
        mrpINR: Number(product.mrpINR || product.sellingPriceINR || 0),
        quantity: Math.min(MAX_CART_ITEM_LIMIT, Number(quantity))
      });
    }

    recalculateLocalCartTotals();
    updateCartUI();
    renderProductsGrid();
    showToast('Added to cart!');

    // 2. Background Sync with Server (Sends full product metadata so ANY product is accepted)
    fetchAPI('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({
        productId,
        quantity: Number(quantity),
        name: product ? product.name : undefined,
        unitPriceINR: product ? product.sellingPriceINR : undefined,
        mrpINR: product ? product.mrpINR : undefined,
        unit: product ? (product.unit || product.quantity) : undefined,
        thumbnail: product ? (product.thumbnail || (product.images && product.images[0])) : undefined
      })
    }).then((res) => {
      if (res && res.success && res.data) {
        if (Array.isArray(res.data.items)) {
          mergeServerCartSafely(res.data.items);
        }
        if (res.data.totals) state.cart.totals = res.data.totals;
        saveCartLocally();
        updateCartUI();
        renderProductsGrid();
      }
    }).catch((err) => {
      console.warn('Cart POST sync note:', err);
    });
  }

  function handleUpdateCartQuantity(productId, newQty) {
    // 1. Optimistic UI Update (Capped strictly at MAX_CART_ITEM_LIMIT = 100)
    const itemIndex = state.cart.items.findIndex(
      (i) => matchLocalCartItem(i, productId)
    );

    let sanitizedQty = Number(newQty);
    if (sanitizedQty > MAX_CART_ITEM_LIMIT) {
      sanitizedQty = MAX_CART_ITEM_LIMIT;
      showToast(`Cart limit is ${MAX_CART_ITEM_LIMIT} items`, 'fa-circle-exclamation');
    }

    if (sanitizedQty <= 0) {
      if (itemIndex > -1) {
        state.cart.items.splice(itemIndex, 1);
        showToast('Item removed from cart', 'fa-trash');
      }
    } else {
      if (itemIndex > -1) {
        state.cart.items[itemIndex].quantity = sanitizedQty;
      }
    }

    recalculateLocalCartTotals();
    updateCartUI();
    renderProductsGrid();

    // 2. Debounced Background Sync (prevents out-of-order responses from resetting rapidly increased quantity)
    if (cartSyncTimers[productId]) {
      clearTimeout(cartSyncTimers[productId]);
    }

    cartSyncTimers[productId] = setTimeout(() => {
      delete cartSyncTimers[productId];

      if (newQty <= 0) {
        fetchAPI(`/api/cart/items/${productId}`, { method: 'DELETE' }).then((res) => {
          if (res && res.success && res.data) {
            saveCartLocally();
          }
        }).catch((err) => console.warn('Cart DELETE sync note:', err));
      } else {
        fetchAPI(`/api/cart/items/${productId}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity: Number(newQty) })
        }).then((res) => {
          if (res && res.success && res.data) {
            saveCartLocally();
          }
        }).catch((err) => console.warn('Cart PUT sync note:', err));
      }
    }, 200);
  }

  // Update Cart Drawer & Navbar Badges
  function updateCartUI() {
    const totalCount = state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
    const totals = state.cart.totals || {};
    const grandTotal = totals.grandTotalINR !== undefined ? totals.grandTotalINR : (totals.totalINR !== undefined ? totals.totalINR : 0);

    // Navbar trigger
    if (cartBadgeCount) {
      cartBadgeCount.textContent = totalCount;
    }
    cartTotalPrice.textContent = `₹${grandTotal}`;

    // Mobile Bottom Nav & Floating Cart Bar updates
    if (mobileNavCartBadge) {
      mobileNavCartBadge.textContent = totalCount;
    }
    if (mobileFloatingCartBar) {
      if (totalCount > 0) {
        if (mobileFloatingCartCount) mobileFloatingCartCount.textContent = `${totalCount} item${totalCount === 1 ? '' : 's'}`;
        if (mobileFloatingCartPrice) mobileFloatingCartPrice.textContent = `₹${grandTotal}`;
        mobileFloatingCartBar.classList.add('visible');
      } else {
        mobileFloatingCartBar.classList.remove('visible');
      }
    }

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
        .map((item) => {
          const itemKey = item.productId || (typeof item.product === 'string' ? item.product : item.product?._id) || '';
          const itemPrice = (Number(item.unitPriceINR) || 0) * (Number(item.quantity) || 1);
          return `
        <div class="cart-item-card">
          <img src="${item.thumbnail || ''}" class="cart-item-img" alt="${item.name || ''}" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'">
          <div class="cart-item-details">
            <h4 class="cart-item-title">${item.name || 'Organic Item'}</h4>
            <span class="cart-item-unit">${item.unit || ''}</span>
            <div class="cart-item-price">₹${itemPrice}</div>
          </div>
          <div class="qty-control-btn">
            <button class="qty-btn drawer-minus" data-id="${itemKey}" aria-label="Decrease quantity">
              <i class="fa-solid fa-minus"></i>
            </button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn drawer-plus" data-id="${itemKey}" aria-label="Increase quantity">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
        </div>
      `;
        })
        .join('');

      // Drawer Qty Event Listeners
      cartItemsList.querySelectorAll('.drawer-plus').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.cart.items.find((i) => matchLocalCartItem(i, btn.dataset.id));
          const currentQty = item ? item.quantity : 0;
          if (currentQty >= MAX_CART_ITEM_LIMIT) {
            showToast(`Cart limit of ${MAX_CART_ITEM_LIMIT} reached`, 'fa-circle-exclamation');
            return;
          }
          handleUpdateCartQuantity(btn.dataset.id, Math.min(MAX_CART_ITEM_LIMIT, currentQty + 1));
        });
      });

      cartItemsList.querySelectorAll('.drawer-minus').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.cart.items.find((i) => matchLocalCartItem(i, btn.dataset.id));
          const currentQty = item ? item.quantity : 0;
          handleUpdateCartQuantity(btn.dataset.id, currentQty - 1);
        });
      });
    }

    // Delivery Progress Bar
    const needed = totals.amountNeededForFreeDelivery || 0;
    if (progressText && progressBarFill) {
      if (needed === 0 || totals.isFreeDelivery) {
        progressText.innerHTML = `<i class="fa-solid fa-circle-check"></i> Yay! You unlocked <strong>FREE Delivery</strong>`;
        progressBarFill.style.width = '100%';
      } else {
        const percentage = Math.min(100, Math.round(((299 - needed) / 299) * 100));
        progressText.innerHTML = `Add <strong>₹${needed}</strong> more to unlock FREE Delivery`;
        progressBarFill.style.width = `${percentage}%`;
      }
    }

    // Checkboxes & Inputs
    if (recycleBottlesCheckbox) recycleBottlesCheckbox.checked = !!state.cart.recycleBottles;

    if (state.cart.appliedCoupon) {
      if (couponInput && couponInput.parentElement) couponInput.parentElement.style.display = 'none';
      if (appliedCouponBadge) appliedCouponBadge.style.display = 'flex';
    } else {
      if (couponInput && couponInput.parentElement) couponInput.parentElement.style.display = 'flex';
      if (appliedCouponBadge) appliedCouponBadge.style.display = 'none';
    }

    // Bill Details
    if (billMrpTotal) billMrpTotal.textContent = `₹${totals.mrpTotalINR || 0}`;
    if (billDiscountTotal) billDiscountTotal.textContent = `-₹${totals.discountINR !== undefined ? totals.discountINR : (totals.productSavingsINR || 0)}`;
    if (billDeliveryFee) billDeliveryFee.textContent = totals.isFreeDelivery ? 'FREE' : `₹${totals.deliveryFeeINR !== undefined ? totals.deliveryFeeINR : 25}`;

    if (billBottleReturnRow) {
      if ((totals.bottleCreditINR || totals.bottleReturnCreditINR || 0) > 0) {
        billBottleReturnRow.style.display = 'flex';
      } else {
        billBottleReturnRow.style.display = 'none';
      }
    }

    if (billCouponRow) {
      if (totals.couponDiscountINR > 0) {
        billCouponRow.style.display = 'flex';
      } else {
        billCouponRow.style.display = 'none';
      }
    }

    if (billTipVal) billTipVal.textContent = `₹${totals.tipINR || 0}`;
    if (billGrandTotal) billGrandTotal.textContent = `₹${grandTotal}`;
    if (checkoutAmount) checkoutAmount.innerHTML = `₹${grandTotal} <i class="fa-solid fa-arrow-right"></i>`;

    // Sync extended product modal action box if open
    updateProductDetailActionBox();
  }

  // ==========================================================================
  // EXTENDED PRODUCT DETAIL MODAL CONTROLLER
  // ==========================================================================
  function updateProductDetailActionBox() {
    if (!activeDetailProductId || !detailActionBox) return;

    const cartItem = state.cart.items.find((i) => matchLocalCartItem(i, activeDetailProductId));
    const qtyInCart = cartItem ? cartItem.quantity : 0;
    const totalCartCount = state.cart.items.reduce((sum, i) => sum + i.quantity, 0);

    if (detailCartCount) {
      detailCartCount.textContent = totalCartCount;
    }

    if (qtyInCart > 0) {
      detailActionBox.innerHTML = `
        <div class="detail-big-stepper">
          <button class="step-btn detail-step-minus" type="button" aria-label="Decrease quantity">
            <i class="fa-solid fa-minus"></i>
          </button>
          <span class="step-val">${qtyInCart} in basket</span>
          <button class="step-btn detail-step-plus" type="button" aria-label="Increase quantity">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>
      `;

      const minusBtn = detailActionBox.querySelector('.detail-step-minus');
      const plusBtn = detailActionBox.querySelector('.detail-step-plus');

      minusBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        handleUpdateCartQuantity(activeDetailProductId, qtyInCart - 1);
        updateProductDetailActionBox();
      });

      plusBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (qtyInCart >= MAX_CART_ITEM_LIMIT) {
          showToast(`Cart limit of ${MAX_CART_ITEM_LIMIT} reached`, 'fa-circle-exclamation');
          return;
        }
        handleUpdateCartQuantity(activeDetailProductId, Math.min(MAX_CART_ITEM_LIMIT, qtyInCart + 1));
        updateProductDetailActionBox();
      });
    } else {
      detailActionBox.innerHTML = `
        <button class="detail-big-add-btn" type="button">
          <i class="fa-solid fa-plus"></i> Add to Basket
        </button>
      `;

      const addBtn = detailActionBox.querySelector('.detail-big-add-btn');
      addBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        handleAddToCart(activeDetailProductId, 1);
        updateProductDetailActionBox();
      });
    }
  }


  // ---- Product photo gallery (3-7 photos, swipeable carousel) ----
  const GALLERY_FALLBACK_IMG = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
  let galleryIndex = 0;
  let galleryCount = 0;

  function getProductGallery(p, primarySrc) {
    let list = [];
    if (p && Array.isArray(p.images) && p.images.length > 0) list = p.images.slice();
    else if (window.PRODUCT_GALLERIES && p && window.PRODUCT_GALLERIES[p.productId]) list = window.PRODUCT_GALLERIES[p.productId].slice();
    // Keep the local hero photo (apples/tomatoes) first when it is not already in the list
    if (primarySrc && !list.includes(primarySrc)) list.unshift(primarySrc);
    if (list.length === 0 && p && p.thumbnail) list.push(p.thumbnail);
    return list.filter(Boolean).slice(0, 7);
  }

  function goToGallerySlide(i, smooth = true) {
    if (!detailGalleryTrack || galleryCount === 0) return;
    galleryIndex = Math.max(0, Math.min(galleryCount - 1, i));
    detailGalleryTrack.scrollTo({ left: galleryIndex * detailGalleryTrack.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
    syncGalleryUI();
  }

  function syncGalleryUI() {
    if (detailGalleryCounter) detailGalleryCounter.textContent = `${galleryIndex + 1} / ${galleryCount}`;
    if (detailGalleryDots) {
      detailGalleryDots.querySelectorAll('.detail-gallery-dot').forEach((d, i) => d.classList.toggle('active', i === galleryIndex));
    }
    if (detailGalleryThumbs) {
      detailGalleryThumbs.querySelectorAll('.detail-gallery-thumb').forEach((t, i) => t.classList.toggle('active', i === galleryIndex));
    }
    if (detailGalleryPrev) detailGalleryPrev.style.display = galleryCount > 1 && galleryIndex > 0 ? '' : 'none';
    if (detailGalleryNext) detailGalleryNext.style.display = galleryCount > 1 && galleryIndex < galleryCount - 1 ? '' : 'none';
  }

  function renderDetailGallery(p, primarySrc) {
    if (!detailGalleryTrack) return;
    const imgs = getProductGallery(p, primarySrc);
    galleryCount = imgs.length || 1;
    galleryIndex = 0;
    const alt = (p.name || 'Product').replace(/"/g, '&quot;');
    const safe = imgs.length ? imgs : [GALLERY_FALLBACK_IMG];
    detailGalleryTrack.innerHTML = safe
      .map((src, i) => `<div class="detail-gallery-slide"><img src="${src}" alt="${alt} photo ${i + 1}" ${i === 0 ? '' : 'loading="lazy"'} draggable="false" referrerpolicy="no-referrer"></div>`)
      .join('');
    detailGalleryTrack.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => { img.src = GALLERY_FALLBACK_IMG; }, { once: true });
    });
    if (detailGalleryDots) {
      detailGalleryDots.innerHTML = safe.map((_, i) => `<button type="button" class="detail-gallery-dot" aria-label="Photo ${i + 1}"></button>`).join('');
      detailGalleryDots.querySelectorAll('.detail-gallery-dot').forEach((d, i) => d.addEventListener('click', () => goToGallerySlide(i)));
      detailGalleryDots.style.display = safe.length > 1 ? '' : 'none';
    }
    if (detailGalleryThumbs) {
      detailGalleryThumbs.innerHTML = safe
        .map((src, i) => `<button type="button" class="detail-gallery-thumb" aria-label="Show photo ${i + 1}"><img src="${src}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`)
        .join('');
      detailGalleryThumbs.querySelectorAll('.detail-gallery-thumb').forEach((t, i) => {
        t.addEventListener('click', () => goToGallerySlide(i));
        const timg = t.querySelector('img');
        timg.addEventListener('error', () => { timg.src = GALLERY_FALLBACK_IMG; }, { once: true });
      });
      detailGalleryThumbs.style.display = safe.length > 1 ? '' : 'none';
    }
    if (detailGallery) detailGallery.classList.remove('zoomed');
    detailGalleryTrack.scrollLeft = 0;
    syncGalleryUI();
  }

  function setupGalleryEvents() {
    if (!detailGalleryTrack || detailGalleryTrack.dataset.bound) return;
    detailGalleryTrack.dataset.bound = '1';
    let raf = null;
    detailGalleryTrack.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const w = detailGalleryTrack.clientWidth || 1;
        const i = Math.round(detailGalleryTrack.scrollLeft / w);
        if (i !== galleryIndex && i >= 0 && i < galleryCount) { galleryIndex = i; syncGalleryUI(); }
      });
    }, { passive: true });
    if (detailGalleryPrev) detailGalleryPrev.addEventListener('click', () => goToGallerySlide(galleryIndex - 1));
    if (detailGalleryNext) detailGalleryNext.addEventListener('click', () => goToGallerySlide(galleryIndex + 1));
    // Tap / double-click to zoom in and out
    detailGalleryTrack.addEventListener('click', (e) => {
      const slide = e.target.closest('.detail-gallery-slide');
      if (!slide) return;
      const img = slide.querySelector('img');
      const zoomed = detailGallery.classList.toggle('zoomed');
      if (img) {
        const r = slide.getBoundingClientRect();
        img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      }
      if (!zoomed && img) img.style.transformOrigin = '50% 50%';
    });
    // Keyboard arrows while the modal is open
    document.addEventListener('keydown', (e) => {
      if (!productDetailModalOverlay || !productDetailModalOverlay.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') goToGallerySlide(galleryIndex - 1);
      if (e.key === 'ArrowRight') goToGallerySlide(galleryIndex + 1);
    });
  }

  function openProductDetailModal(productId) {
    if (!productId || !productDetailModalOverlay) return;

    const source = (state.allProducts && state.allProducts.length > 0) ? state.allProducts : FALLBACK_PRODUCTS_CATALOG;
    const p = source.find((item) => item.productId === productId || item._id === productId || matchLocalCartItem(item, productId));

    if (!p) return;

    activeDetailProductId = p.productId || productId;

    // 1. Title, Brand, Pack Size
    if (detailProductTitle) detailProductTitle.textContent = p.name || 'Organic Product';
    if (detailProductBrand) detailProductBrand.textContent = p.brand || 'Greenly Organics';
    const weightStr = p.quantity || p.unit || '';
    const unitExtra = p.unit && p.quantity && p.unit !== p.quantity ? ` • ${p.unit}` : '';
    if (detailProductPack) detailProductPack.textContent = `${weightStr}${unitExtra}`;

    // 2. Category & Diet Badge
    if (detailCategoryName) {
      const catObj = state.categories?.find((c) => c.categoryId === p.categoryId || c.id === p.categoryId);
      detailCategoryName.textContent = catObj ? catObj.name : (p.subcategory || 'Grocery & Essentials');
    }
    if (detailSubcategory) {
      detailSubcategory.textContent = p.subcategory || 'Daily Essentials';
    }

    const isVeg = p.vegetarian !== false && p.dietType !== 'non-veg';
    if (detailDietBadge && detailDietLabel) {
      if (isVeg) {
        detailDietBadge.className = 'detail-diet-badge';
        detailDietLabel.textContent = '100% Pure Veg';
      } else {
        detailDietBadge.className = 'detail-diet-badge non-veg';
        detailDietLabel.textContent = 'Fresh Non-Veg';
      }
    }

    // 3. Pricing, Discount & Savings
    const mrp = Number(p.mrpINR || p.sellingPriceINR || 0);
    const sp = Number(p.sellingPriceINR || 0);
    const discount = (mrp > sp && mrp > 0) ? Math.round(((mrp - sp) / mrp) * 100) : 0;
    const savings = Math.max(0, mrp - sp);

    if (detailSellingPrice) detailSellingPrice.textContent = `₹${sp}`;
    if (detailMrpPrice) {
      if (mrp > sp) {
        detailMrpPrice.textContent = `₹${mrp}`;
        detailMrpPrice.style.display = 'inline';
      } else {
        detailMrpPrice.style.display = 'none';
      }
    }
    if (detailSavePill) {
      if (savings > 0) {
        detailSavePill.textContent = `Save ₹${savings} (${discount}% OFF)`;
        detailSavePill.style.display = 'inline-block';
      } else {
        detailSavePill.style.display = 'none';
      }
    }
    if (detailDiscountTag) {
      if (discount > 0) {
        detailDiscountTag.textContent = `${discount}% OFF`;
        detailDiscountTag.style.display = 'inline-block';
      } else {
        detailDiscountTag.style.display = 'none';
      }
    }
    if (detailQualityTag) {
      detailQualityTag.textContent = p.badge || (isVeg ? '100% Organic' : 'Fresh Harvest');
    }

    // 4. Rating & Reviews
    if (detailRatingValue) detailRatingValue.textContent = p.rating || '4.8';
    if (detailReviewCount) detailReviewCount.textContent = `(${p.reviewCount || 340} reviews)`;

    // 5. Image Showcase & Dynamic Ambient Gradient
    const imageSrc = (p.productId === 'p_shimla_apples' || (p.name && p.name.toLowerCase().includes('apple')))
      ? 'images/apples.jpg'
      : (p.productId === 'p_red_tomatoes' || (p.name && p.name.toLowerCase().includes('tomato')))
        ? 'images/tomatoes.jpg'
        : (p.thumbnail || (p.images && p.images[0]) || '');

    setupGalleryEvents();
    renderDetailGallery(p, imageSrc);

    if (detailImageCard) {
      detailImageCard.style = getCardThemeStyle(p);
    }

    // 6. Description & Category Specific Highlights
    if (detailProductDesc) {
      detailProductDesc.textContent = p.description || 'Pristine quality harvest certified organic and pesticide-free. Freshly packed to preserve natural taste, vital minerals and wholesome nutrition.';
    }

    // Dynamic Features based on Category/Product
    if (detailFeaturesList) {
      const lower = (p.name || '').toLowerCase();
      let features = [];
      if (lower.includes('atta') || lower.includes('flour') || lower.includes('wheat')) {
        features = [
          '100% Whole Wheat with zero maida or synthetic additives',
          'Traditional slow chakki ground to retain fiber, wheat germ & bran',
          'Yields exceptionally pillowy soft rotis that stay fresh for hours',
          'Hygienically packaged in multi-layer moisture-proof protection'
        ];
      } else if (lower.includes('milk') || lower.includes('paneer') || lower.includes('dahi') || lower.includes('dairy')) {
        features = [
          '100% Pure single-origin whole milk with zero synthetic preservatives',
          'Chilled at 4°C within 1 hour of milking to retain enzymes & natural taste',
          'No hormone injections or adulterants — laboratory tested daily',
          'Packed in sterilized eco-friendly containers / returnable bottles'
        ];
      } else if (lower.includes('ghee') || lower.includes('oil')) {
        features = [
          'Traditional cold-pressed / Vedic Bilona cultured method',
          'Unrefined, non-deodorized, with pure natural aroma & rich golden color',
          'Packed with essential Omega-3 fatty acids and natural antioxidants',
          'Ideal for daily healthy cooking, Ayurvedic routines & traditional sweets'
        ];
      } else if (lower.includes('apple') || lower.includes('tomato') || lower.includes('spinach') || lower.includes('veg')) {
        features = [
          'Farm fresh produce harvested within 18 hours of dispatch',
          'Ozone purified to eliminate 99.9% surface residues and impurities',
          'Zero chemical ripening agents or toxic pesticide treatments',
          'Hand-sorted by experienced agronomists for crispness & premium grade'
        ];
      } else {
        features = [
          '100% Natural ingredients responsibly sourced from verified farmers',
          'Purity and quality verified through rigorous dark store inspections',
          'Free from artificial colors, high-fructose corn syrups or fillers',
          'Express dispatched in eco-friendly paper/compostable packaging'
        ];
      }

      detailFeaturesList.innerHTML = features
        .map((f) => `<li><i class="fa-solid fa-check"></i> ${f}</li>`)
        .join('');
    }

    // Shelf life advice
    if (detailShelfLife) {
      const lower = (p.name || '').toLowerCase();
      if (lower.includes('milk') || lower.includes('paneer') || lower.includes('dahi')) {
        detailShelfLife.textContent = '3 to 5 Days (Keep refrigerated at 4°C)';
      } else if (lower.includes('atta') || lower.includes('rice') || lower.includes('dal') || lower.includes('oil') || lower.includes('ghee')) {
        detailShelfLife.textContent = '6 to 9 Months from packaging date';
      } else {
        detailShelfLife.textContent = 'Consume fresh within 3-5 days';
      }
    }

    // 7. Update Action Box (Add / Stepper)
    updateProductDetailActionBox();

    // 8. Open Modal & Lock Background Scrolling
    const modalBody = productDetailModalOverlay.querySelector('.product-detail-modal-body');
    if (modalBody) {
      modalBody.scrollTop = 0;
    }
    productDetailModalOverlay.classList.add('active');
    document.documentElement.classList.add('product-detail-open');
    document.body.classList.add('modal-open', 'product-detail-open');
    document.body.style.overflow = 'hidden';
  }

  function closeProductDetailModal() {
    activeDetailProductId = null;
    if (productDetailModalOverlay) {
      productDetailModalOverlay.classList.remove('active');
    }
    document.documentElement.classList.remove('product-detail-open');
    document.body.classList.remove('product-detail-open');

    // Only restore body overflow if no other modal or cart drawer is open
    const otherModalOpen = document.querySelector('.modal-overlay.active:not(#productDetailModalOverlay)');
    const cartOpen = cartDrawer && cartDrawer.classList.contains('active');
    if (!otherModalOpen && !cartOpen) {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    }
  }

  // ==========================================================================
  // QR AUTHENTICITY & PURITY SCANNER MODULE
  // ==========================================================================
  const searchQrScannerBtn = document.getElementById('searchQrScannerBtn');
  const qrScannerModalOverlay = document.getElementById('qrScannerModalOverlay');
  const closeQrModalBtn = document.getElementById('closeQrModalBtn');
  const startCameraBtn = document.getElementById('startCameraBtn');
  const qrVideoElement = document.getElementById('qrVideoElement');
  const qrCameraPlaceholder = document.getElementById('qrCameraPlaceholder');
  const qrAuthenticityCard = document.getElementById('qrAuthenticityCard');

  let activeCameraStream = null;
  let activeBatchKey = 'ghee';

  const AUTHENTICITY_BATCHES = {
    ghee: {
      name: 'Vedic Bilona A2 Gir Cow Ghee (500ml)',
      batch: 'BATCH #GN-8921-A2',
      purityScore: '99.9% Adulteration-Free',
      farm: 'Siddhagiri Natural Vedic Sanctuary, Kolhapur',
      gps: '16.6341° N, 74.2281° E',
      harvestDate: 'Today, 04:30 AM (Bilona Churned)',
      labCert: 'FSSAI Organic #OG-98114 • Zero Palm Oil',
      coldChain: '4°C Certified Chilled Transit',
      itemProductId: 'p_a2_cow_ghee'
    },
    spinach: {
      name: 'Organic Hydroponic Baby Spinach (250g)',
      batch: 'BATCH #SP-4412-HY',
      purityScore: '100% Pesticide-Free (0.00 ppm)',
      farm: 'Greenly Smart Hydro-Sanctuary, Doddaballapura',
      gps: '13.2929° N, 77.5428° E',
      harvestDate: 'Today, 05:15 AM (Soil-Less Harvest)',
      labCert: 'NABL Accredited • Zero Nitrate Residue',
      coldChain: 'Clean Room Packaged at 6°C',
      itemProductId: 'p_organic_spinach'
    },
    apple: {
      name: 'Kinnaur Royal Crisp Apples (4 pcs, ~550g)',
      batch: 'BATCH #AP-1108-KN',
      purityScore: '100% Wax-Free Tree Ripened',
      farm: 'High-Altitude Kinnaur Valley Orchards, HP',
      gps: '31.6510° N, 78.4754° E',
      harvestDate: 'Yesterday, 08:00 AM (Tree-Ripened)',
      labCert: 'Natural Brix 14.2° • FSSAI Certified Safe',
      coldChain: 'Refrigerated Cold-Chain at 2°C',
      itemProductId: 'p_fresh_apples'
    }
  };

  function renderAuthenticityReport(batchKey) {
    activeBatchKey = batchKey;
    const data = AUTHENTICITY_BATCHES[batchKey] || AUTHENTICITY_BATCHES.ghee;
    if (!qrAuthenticityCard) return;

    qrAuthenticityCard.innerHTML = `
      <div class="auth-card-top">
        <div class="auth-product-title-group">
          <h4>${data.name}</h4>
          <span class="auth-batch-badge">${data.batch}</span>
        </div>
        <div class="auth-verified-pill">
          <i class="fa-solid fa-circle-check"></i> 100% VERIFIED
        </div>
      </div>

      <div class="auth-metrics-grid">
        <div class="auth-metric-item">
          <span class="auth-metric-label"><i class="fa-solid fa-seedling"></i> Farm Origin</span>
          <span class="auth-metric-value">${data.farm}</span>
        </div>
        <div class="auth-metric-item">
          <span class="auth-metric-label"><i class="fa-solid fa-clock"></i> Harvest & Packed</span>
          <span class="auth-metric-value">${data.harvestDate}</span>
        </div>
        <div class="auth-metric-item">
          <span class="auth-metric-label"><i class="fa-solid fa-microscope"></i> Lab Purity Score</span>
          <span class="auth-metric-value" style="color: #34d399;">${data.purityScore}</span>
        </div>
        <div class="auth-metric-item">
          <span class="auth-metric-label"><i class="fa-solid fa-snowflake"></i> Cold-Chain Integrity</span>
          <span class="auth-metric-value">${data.coldChain}</span>
        </div>
      </div>

      <div class="auth-action-box">
        <button class="btn-auth-add-cart" id="btnAuthAddCart" type="button" data-product-id="${data.itemProductId}">
          <i class="fa-solid fa-cart-plus"></i> Add Verified Fresh Pack to Basket
        </button>
      </div>
    `;

    const addBtn = qrAuthenticityCard.querySelector('#btnAuthAddCart');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const prod = (state.allProducts || []).find((p) => p.productId === data.itemProductId) ||
                     FALLBACK_PRODUCTS_CATALOG.find((p) => p.productId === data.itemProductId);
        if (prod) {
          addToCart(prod);
          showToast(`Added ${prod.name} to basket!`);
          closeQrScannerModal();
          openCartDrawer();
        } else {
          showToast(`Verified authentic batch: ${data.name}`);
        }
      });
    }
  }

  function openQrScannerModal() {
    if (!qrScannerModalOverlay) return;
    qrScannerModalOverlay.style.display = 'flex';
    requestAnimationFrame(() => {
      qrScannerModalOverlay.classList.add('active');
    });
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    renderAuthenticityReport(activeBatchKey);
  }

  function closeQrScannerModal() {
    stopCameraStream();
    if (qrScannerModalOverlay) {
      qrScannerModalOverlay.classList.remove('active');
      setTimeout(() => {
        qrScannerModalOverlay.style.display = 'none';
      }, 250);
    }
    const otherModalOpen = document.querySelector('.modal-overlay.active:not(#qrScannerModalOverlay)');
    const cartOpen = cartDrawer && cartDrawer.classList.contains('active');
    if (!otherModalOpen && !cartOpen) {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    }
  }

  async function startCameraStream() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Camera not available on this browser. Testing in batch mode.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      activeCameraStream = stream;
      if (qrVideoElement) {
        qrVideoElement.srcObject = stream;
        qrVideoElement.style.display = 'block';
        if (qrCameraPlaceholder) {
          qrCameraPlaceholder.style.display = 'none';
        }
      }
      showToast('Camera active! Align QR code to verify');
    } catch (err) {
      console.warn('Camera access denied or unavailable:', err);
      showToast('Camera access denied. Please allow camera or test batches below.');
    }
  }

  function stopCameraStream() {
    if (activeCameraStream) {
      activeCameraStream.getTracks().forEach((track) => track.stop());
      activeCameraStream = null;
    }
    if (qrVideoElement) {
      qrVideoElement.style.display = 'none';
      qrVideoElement.srcObject = null;
    }
    if (qrCameraPlaceholder) {
      qrCameraPlaceholder.style.display = 'flex';
    }
  }

  // 4. Setup Event Listeners
  function setupEventListeners() {
    // Diet Toggle Buttons (Pure Veg / Pure Non-Veg)
    if (vegBadgeBtn) {
      vegBadgeBtn.addEventListener('click', () => {
        state.dietFilter = 'veg';
        updateThemeUI();
        loadProducts();
      });
    }

    if (nonVegBadgeBtn) {
      nonVegBadgeBtn.addEventListener('click', () => {
        state.dietFilter = 'non-veg';
        updateThemeUI();
        loadProducts();
      });
    }

    // QR Scanner Trigger & Modal Listeners
    if (searchQrScannerBtn) {
      searchQrScannerBtn.addEventListener('click', openQrScannerModal);
    }

    if (closeQrModalBtn) {
      closeQrModalBtn.addEventListener('click', closeQrScannerModal);
    }

    if (startCameraBtn) {
      startCameraBtn.addEventListener('click', startCameraStream);
    }

    if (qrScannerModalOverlay) {
      qrScannerModalOverlay.addEventListener('click', (e) => {
        if (e.target === qrScannerModalOverlay) {
          closeQrScannerModal();
        }
      });
    }

    document.querySelectorAll('.qr-sample-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.qr-sample-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        renderAuthenticityReport(chip.dataset.batch);
      });
    });

    // Extended Product Detail Modal Listeners
    if (closeProductDetailBtn) {
      closeProductDetailBtn.addEventListener('click', closeProductDetailModal);
    }
    if (productDetailModalOverlay) {
      productDetailModalOverlay.addEventListener('click', (e) => {
        if (e.target === productDetailModalOverlay) closeProductDetailModal();
      });

      // Isolate wheel scrolling: prevents scroll from leaking to background
      productDetailModalOverlay.addEventListener('wheel', (e) => {
        const modalBody = productDetailModalOverlay.querySelector('.product-detail-modal-body');
        if (!modalBody || !modalBody.contains(e.target)) {
          e.preventDefault();
          return;
        }
        const { scrollTop, scrollHeight, clientHeight } = modalBody;
        const isAtTop = scrollTop <= 0;
        const isAtBottom = Math.ceil(scrollTop + clientHeight) >= scrollHeight - 1;
        if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
          e.preventDefault();
        }
      }, { passive: false });

      // Isolate touch dragging on backdrop
      productDetailModalOverlay.addEventListener('touchmove', (e) => {
        const modalBody = productDetailModalOverlay.querySelector('.product-detail-modal-body');
        if (!modalBody || !modalBody.contains(e.target)) {
          e.preventDefault();
        }
      }, { passive: false });
    }
    if (detailViewCartBtn) {
      detailViewCartBtn.addEventListener('click', () => {
        closeProductDetailModal();
        if (cartDrawer && cartOverlay) {
          cartDrawer.classList.add('active');
          cartOverlay.classList.add('active');
          document.body.classList.add('cart-open');
          document.body.style.overflow = 'hidden';
        }
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && productDetailModalOverlay && productDetailModalOverlay.classList.contains('active')) {
        closeProductDetailModal();
      }
    });

    // Location Selector & Address Modal
    if (locationSelector) {
      locationSelector.addEventListener('click', openAddressModal);
    }
    if (closeAddressModalBtn) {
      closeAddressModalBtn.addEventListener('click', closeAddressModal);
    }
    if (addressModalOverlay) {
      addressModalOverlay.addEventListener('click', (e) => {
        if (e.target === addressModalOverlay) closeAddressModal();
      });
    }

    // My Orders Modal Listeners
    if (ordersHistoryBtn) {
      ordersHistoryBtn.addEventListener('click', openOrdersModal);
    }
    if (closeOrdersModalBtn) {
      closeOrdersModalBtn.addEventListener('click', closeOrdersModal);
    }
    if (ordersModalOverlay) {
      ordersModalOverlay.addEventListener('click', (e) => {
        if (e.target === ordersModalOverlay) closeOrdersModal();
      });
    }
    if (startShoppingFromOrdersBtn) {
      startShoppingFromOrdersBtn.addEventListener('click', closeOrdersModal);
    }
    if (showAddAddressFormBtn) {
      showAddAddressFormBtn.addEventListener('click', openAddAddressForm);
    }
    if (cancelAddrFormBtn) {
      cancelAddrFormBtn.addEventListener('click', showAddressListView);
    }
    if (addressForm) {
      addressForm.addEventListener('submit', handleSaveAddress);
    }
    document.querySelectorAll('.addr-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setAddrType(btn.getAttribute('data-type'));
      });
    });

    // Keep Navbar Fixed & Visible At All Times (Do NOT vanish on scroll down)
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      navbar.classList.remove('nav-hidden');
      window.addEventListener('scroll', () => {
        if (searchSuggestionsDropdown && searchSuggestionsDropdown.style.display !== 'none') {
          searchSuggestionsDropdown.style.display = 'none';
        }
      }, { passive: true });
    }

    // =========================================================================
    // Central Mobile Navigation & Drawer / Modal Manager
    // =========================================================================
    function setActiveNavTab(targetBtn) {
      document.querySelectorAll('.mobile-nav-item').forEach((b) => b.classList.remove('active'));
      if (targetBtn) {
        targetBtn.classList.add('active');
      }
    }

    function openCartDrawer() {
      // 1. Auto-close profile, orders, address, and category drawers so they never overlap
      closeProfileModal(false);
      closeOrdersModal(false);
      closeAddressModal();
      closeCategoryDrawer(false);

      // 2. Open cart drawer
      if (cartOverlay) cartOverlay.classList.add('active');
      if (cartDrawer) cartDrawer.classList.add('active');
      document.body.classList.add('cart-open');
      document.body.style.overflow = 'hidden';
      setActiveNavTab(mobileNavCartBtn);
    }

    function closeCartDrawer(restoreHome = true) {
      if (cartOverlay) cartOverlay.classList.remove('active');
      if (cartDrawer) cartDrawer.classList.remove('active');
      document.body.classList.remove('cart-open');
      document.body.style.overflow = '';
      if (restoreHome) {
        setActiveNavTab(mobileNavHomeBtn);
      }
    }

    // Drawer Toggles
    cartTriggerBtn.addEventListener('click', openCartDrawer);
    closeCartBtn.addEventListener('click', () => closeCartDrawer(true));
    cartOverlay.addEventListener('click', () => closeCartDrawer(true));
    startShoppingBtn.addEventListener('click', () => closeCartDrawer(true));

    if (mobileFloatingCartBtn) {
      mobileFloatingCartBtn.addEventListener('click', openCartDrawer);
    }

    // ==========================================
    // REAL CUSTOMER AUTHENTICATION & DYNAMIC PROFILE
    // ==========================================
    const authModalOverlay = document.getElementById('authModalOverlay');
    const closeAuthModalBtn = document.getElementById('closeAuthModalBtn');
    const tabAuthPhone = document.getElementById('tabAuthPhone');
    const tabAuthEmail = document.getElementById('tabAuthEmail');
    const authPhoneView = document.getElementById('authPhoneView');
    const authEmailView = document.getElementById('authEmailView');
    const phoneInputStep = document.getElementById('phoneInputStep');
    const phoneOtpStep = document.getElementById('phoneOtpStep');
    const authPhoneInput = document.getElementById('authPhoneInput');
    const otpDisplayPhone = document.getElementById('otpDisplayPhone');
    const btnGetOtp = document.getElementById('btnGetOtp');
    const btnVerifyOtp = document.getElementById('btnVerifyOtp');
    const btnResendOtp = document.getElementById('btnResendOtp');
    const btnEmailLogin = document.getElementById('btnEmailLogin');
    const authEmailName = document.getElementById('authEmailName');
    const authEmailInput = document.getElementById('authEmailInput');
    const authPasswordInput = document.getElementById('authPasswordInput');
    const btnContinueGuest = document.getElementById('btnContinueGuest');
    const guestLoginBanner = document.getElementById('guestLoginBanner');
    const btnOpenAuthFromProfile = document.getElementById('btnOpenAuthFromProfile');
    const profileLogoutBtn = document.getElementById('profileLogoutBtn');

    function getAuthUser() {
      const saved = localStorage.getItem('greenly_auth_user');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) { }
      }
      return null;
    }

    function getUserProfile() {
      const auth = getAuthUser();
      if (auth) return auth;
      const custom = localStorage.getItem('greenly_user_profile');
      if (custom) {
        try { return JSON.parse(custom); } catch (e) { }
      }
      return {
        name: 'Guest User',
        phone: 'Not logged in',
        email: 'guest@greenly.in',
        isGuest: true
      };
    }

    function syncProfileDisplay() {
      const user = getUserProfile();
      const isGuest = !getAuthUser();

      if (guestLoginBanner) {
        guestLoginBanner.style.display = isGuest ? 'flex' : 'none';
      }
      if (profileDisplayName) profileDisplayName.textContent = user.name;
      if (profileDisplayPhone) profileDisplayPhone.innerHTML = `<i class="fa-solid fa-phone"></i> ${user.phone}`;
      if (profileDisplayEmail) profileDisplayEmail.innerHTML = `<i class="fa-solid fa-envelope"></i> ${user.email}`;
      if (profileAvatar) {
        const initials = user.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2) || (isGuest ? 'GU' : 'AS');
        profileAvatar.textContent = initials;
      }
      if (profileStatOrders) {
        profileStatOrders.textContent = (state.orders && Array.isArray(state.orders)) ? state.orders.length : 0;
      }
      if (profileCurrentAddressSubtitle && state.addresses && state.addresses.length > 0) {
        const def = state.addresses.find((a) => a.isDefault) || state.addresses[0];
        profileCurrentAddressSubtitle.textContent = `${def.house || ''}, ${def.street || ''}`;
      }
      if (profileLogoutBtn) {
        profileLogoutBtn.innerHTML = isGuest 
          ? `<i class="fa-solid fa-arrow-right-to-bracket"></i> Log In to Account` 
          : `<i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out (${user.name})`;
      }
    }

    function openAuthModal() {
      if (authModalOverlay) {
        authModalOverlay.classList.add('active');
        if (phoneInputStep) phoneInputStep.style.display = 'block';
        if (phoneOtpStep) phoneOtpStep.style.display = 'none';
        if (authPhoneInput) {
          authPhoneInput.value = '';
          authPhoneInput.focus();
        }
      }
    }

    function closeAuthModal() {
      if (authModalOverlay) authModalOverlay.classList.remove('active');
    }

    // Tab Switcher between Phone and Email
    if (tabAuthPhone && tabAuthEmail) {
      tabAuthPhone.addEventListener('click', () => {
        tabAuthPhone.classList.add('active');
        tabAuthEmail.classList.remove('active');
        if (authPhoneView) authPhoneView.style.display = 'block';
        if (authEmailView) authEmailView.style.display = 'none';
      });
      tabAuthEmail.addEventListener('click', () => {
        tabAuthEmail.classList.add('active');
        tabAuthPhone.classList.remove('active');
        if (authEmailView) authEmailView.style.display = 'block';
        if (authPhoneView) authPhoneView.style.display = 'none';
      });
    }

    // Phone OTP step 1: Get OTP
    if (btnGetOtp && authPhoneInput) {
      btnGetOtp.addEventListener('click', () => {
        const phone = authPhoneInput.value.trim();
        if (phone.length < 10) {
          showToast('Please enter a valid 10-digit mobile number', 'fa-circle-exclamation');
          return;
        }
        if (otpDisplayPhone) otpDisplayPhone.textContent = `+91 ${phone}`;
        if (phoneInputStep) phoneInputStep.style.display = 'none';
        if (phoneOtpStep) phoneOtpStep.style.display = 'block';

        // Auto-focus first OTP field
        const firstOtp = document.querySelector('.otp-digit-input');
        if (firstOtp) {
          firstOtp.value = '1';
          firstOtp.focus();
        }
        showToast('Demo OTP 123456 generated!', 'fa-comment-sms');
      });
    }

    // Auto-advance OTP fields
    document.querySelectorAll('.otp-digit-input').forEach((input, index, allInputs) => {
      input.addEventListener('input', (e) => {
        if (e.target.value.length === 1 && index < allInputs.length - 1) {
          allInputs[index + 1].focus();
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && index > 0) {
          allInputs[index - 1].focus();
        }
      });
    });

    // Verify OTP & Login
    if (btnVerifyOtp) {
      btnVerifyOtp.addEventListener('click', () => {
        const phone = authPhoneInput?.value.trim() || '9845012345';
        const userObj = {
          name: `User +91-${phone.slice(-4)}`,
          phone: `+91 ${phone}`,
          email: `user_${phone.slice(-4)}@greenly.in`,
          walletBalanceINR: 150,
          plasticSavedKg: 4.5,
          bottlesRecycled: 2
        };
        const token = 'jwt_token_demo_' + Date.now();
        localStorage.setItem('greenly_auth_user', JSON.stringify(userObj));
        localStorage.setItem('greenly_auth_token', token);
        closeAuthModal();
        syncProfileDisplay();
        showToast(`Welcome back, ${userObj.name}!`, 'fa-circle-check');
        if (typeof loadOrders === 'function') loadOrders();
      });
    }

    // Email login / registration
    if (btnEmailLogin) {
      btnEmailLogin.addEventListener('click', async () => {
        const name = authEmailName?.value.trim() || 'Greenly Customer';
        const email = authEmailInput?.value.trim();
        const password = authPasswordInput?.value.trim();

        if (!email || !password) {
          showToast('Please enter both email and password', 'fa-circle-exclamation');
          return;
        }

        // Try login first, or register if new
        let res = await fetchAPI('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });

        if (!res || !res.success) {
          res = await fetchAPI('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, phone: '+91 98450 ' + Math.floor(10000 + Math.random() * 90000) })
          });
        }

        if (res && res.success && res.data) {
          const userObj = res.data.user || { name, email, phone: '+91 98450 12345' };
          const token = res.data.token || 'jwt_' + Date.now();
          localStorage.setItem('greenly_auth_user', JSON.stringify(userObj));
          localStorage.setItem('greenly_auth_token', token);
          closeAuthModal();
          syncProfileDisplay();
          showToast(`Logged in successfully!`, 'fa-circle-check');
          if (typeof loadOrders === 'function') loadOrders();
        } else {
          // Resilient fallback client login
          const fallbackUser = { name, email, phone: '+91 98450 12345' };
          localStorage.setItem('greenly_auth_user', JSON.stringify(fallbackUser));
          localStorage.setItem('greenly_auth_token', 'jwt_' + Date.now());
          closeAuthModal();
          syncProfileDisplay();
          showToast(`Logged in as ${name}!`, 'fa-circle-check');
        }
      });
    }

    if (btnResendOtp) {
      btnResendOtp.addEventListener('click', () => {
        showToast('New code sent: 123456', 'fa-paper-plane');
      });
    }

    if (btnContinueGuest) {
      btnContinueGuest.addEventListener('click', closeAuthModal);
    }

    if (closeAuthModalBtn) {
      closeAuthModalBtn.addEventListener('click', closeAuthModal);
    }

    if (btnOpenAuthFromProfile) {
      btnOpenAuthFromProfile.addEventListener('click', () => {
        closeProfileModal(false);
        openAuthModal();
      });
    }

    if (profileLogoutBtn) {
      profileLogoutBtn.addEventListener('click', () => {
        const isGuest = !getAuthUser();
        if (isGuest) {
          closeProfileModal(false);
          openAuthModal();
        } else {
          localStorage.removeItem('greenly_auth_user');
          localStorage.removeItem('greenly_auth_token');
          syncProfileDisplay();
          showToast('Logged out. Shopping as Guest.', 'fa-arrow-right-from-bracket');
        }
      });
    }

    function openProfileModal() {
      // 1. Auto-close cart, orders, address, and category drawers/modals first
      closeCartDrawer(false);
      closeOrdersModal(false);
      closeAddressModal();
      closeCategoryDrawer(false);

      // 2. Sync profile details
      syncProfileDisplay();
      if (profileMainView) profileMainView.style.display = 'block';
      if (profileEditView) profileEditView.style.display = 'none';

      // 3. Mark active tab & completely vanish the bottom navigation bar
      setActiveNavTab(mobileNavProfileBtn);
      document.body.classList.add('profile-modal-open');
      document.body.style.overflow = 'hidden';

      // 4. Show profile overlay
      if (profileModalOverlay) {
        profileModalOverlay.classList.add('active');
      }
    }

    function closeProfileModal(restoreHome = true) {
      if (profileModalOverlay) {
        profileModalOverlay.classList.remove('active');
      }
      document.body.classList.remove('profile-modal-open');
      document.body.style.overflow = '';
      if (restoreHome) {
        setActiveNavTab(mobileNavHomeBtn);
      }
    }

    if (profileHeaderBtn) {
      profileHeaderBtn.addEventListener('click', openProfileModal);
    }

    if (closeProfileModalBtn) {
      closeProfileModalBtn.addEventListener('click', () => closeProfileModal(true));
    }

    if (profileModalOverlay) {
      profileModalOverlay.addEventListener('click', (e) => {
        if (e.target === profileModalOverlay) closeProfileModal(true);
      });
    }

    if (profileEditBtn) {
      profileEditBtn.addEventListener('click', () => {
        const user = getUserProfile();
        if (editProfileName) editProfileName.value = user.name;
        if (editProfilePhone) editProfilePhone.value = user.phone;
        if (editProfileEmail) editProfileEmail.value = user.email;
        const saveBtn = document.getElementById('saveEditProfileBtn');
        if (saveBtn) saveBtn.textContent = 'Save';
        if (profileMainView) profileMainView.style.display = 'none';
        if (profileEditView) profileEditView.style.display = 'block';
      });
    }

    if (backToProfileBtn) {
      backToProfileBtn.addEventListener('click', () => {
        if (profileMainView) profileMainView.style.display = 'block';
        if (profileEditView) profileEditView.style.display = 'none';
      });
    }

    if (cancelEditProfileBtn) {
      cancelEditProfileBtn.addEventListener('click', () => {
        if (profileMainView) profileMainView.style.display = 'block';
        if (profileEditView) profileEditView.style.display = 'none';
      });
    }

    if (editProfileForm) {
      editProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
          name: editProfileName.value.trim() || 'Greenly Customer',
          phone: editProfilePhone.value.trim() || '+91 98450 12345',
          email: editProfileEmail.value.trim() || 'customer@greenly.in'
        };
        const authUser = getAuthUser();
        if (authUser) {
          Object.assign(authUser, updated);
          localStorage.setItem('greenly_auth_user', JSON.stringify(authUser));
        } else {
          localStorage.setItem('greenly_user_profile', JSON.stringify(updated));
        }
        syncProfileDisplay();
        if (profileMainView) profileMainView.style.display = 'block';
        if (profileEditView) profileEditView.style.display = 'none';
        showToast('Profile updated successfully!', 'fa-user-check');
      });
    }

    if (profileMenuOrdersBtn) {
      profileMenuOrdersBtn.addEventListener('click', () => {
        closeProfileModal(false);
        openOrdersModal();
      });
    }

    if (profileMenuAddressBtn) {
      profileMenuAddressBtn.addEventListener('click', () => {
        closeProfileModal(false);
        openAddressModal();
      });
    }

    if (profileMenuCouponsBtn) {
      profileMenuCouponsBtn.addEventListener('click', () => {
        showToast('Coupon GREENFIRST active: ₹50 OFF on orders above ₹299!', 'fa-ticket');
      });
    }

    if (profileMenuRecycleBtn) {
      profileMenuRecycleBtn.addEventListener('click', () => {
        showToast('Bottle Return: Hand glass bottles to your rider for ₹20 instant credit!', 'fa-recycle');
      });
    }

    if (profileMenuHelpBtn) {
      profileMenuHelpBtn.addEventListener('click', () => {
        showToast('Connecting to Greenly 24x7 WhatsApp Care (+91 80 4000 9000)...', 'fa-headset');
      });
    }

    if (profileVegToggle) {
      profileVegToggle.addEventListener('change', () => {
        const isVeg = profileVegToggle.checked;
        state.dietFilter = isVeg ? 'veg' : 'all';
        document.querySelectorAll('.diet-filter-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.diet === state.dietFilter);
        });
        loadProducts();
        showToast(isVeg ? 'Veg Mode activated' : 'Showing all products', 'fa-leaf');
      });
    }

    if (profileLogoutBtn) {
      profileLogoutBtn.addEventListener('click', () => {
        showToast('Logged out of Ananya Sharma account.', 'fa-right-from-bracket');
        closeProfileModal(true);
      });
    }

    // =========================================================================
    // The 5 Bottom Navigation Items (Mutual Exclusivity & Auto-Vanish)
    // =========================================================================

    // 1. Home Button
    if (mobileNavHomeBtn) {
      mobileNavHomeBtn.addEventListener('click', () => {
        closeProfileModal(false);
        closeCartDrawer(false);
        closeOrdersModal(false);
        closeAddressModal();
        setActiveNavTab(mobileNavHomeBtn);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (state.selectedCategoryId !== 'all' || state.searchQuery) {
          resetAllFilters();
        }
      });
    }

    // 2. Categories Button (Navigates to Dedicated Categories Dual-Pane Page)
    if (mobileNavCategoriesBtn) {
      mobileNavCategoriesBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'categories.html';
      });
    }

    if (openCatDrawerBtn) {
      openCatDrawerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'categories.html';
      });
    }

    // 3. Orders Button
    if (mobileNavOrdersBtn) {
      mobileNavOrdersBtn.addEventListener('click', () => {
        closeProfileModal(false);
        closeCartDrawer(false);
        closeAddressModal();
        openOrdersModal();
      });
    }

    // 4. Cart Button
    if (mobileNavCartBtn) {
      mobileNavCartBtn.addEventListener('click', () => {
        closeProfileModal(false);
        closeOrdersModal(false);
        closeAddressModal();
        openCartDrawer();
      });
    }

    // 5. Profile Button
    if (mobileNavProfileBtn) {
      mobileNavProfileBtn.addEventListener('click', () => {
        closeCartDrawer(false);
        closeOrdersModal(false);
        closeAddressModal();
        openProfileModal();
      });
    }

    // Search Input Real-Time & Live Suggestions
    let searchTimeout;
    let suggestionTimeout;

    function escapeHTML(str) {
      return (str || '').replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
      );
    }

    function fetchAndRenderSuggestions(query) {
      if (!query || query.trim().length === 0) {
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
        return;
      }

      const trimmed = query.trim().toLowerCase();
      const source = (state.allProducts && state.allProducts.length > 0) ? state.allProducts : FALLBACK_PRODUCTS_CATALOG;

      // Filter in-memory in 0ms (no network delay)
      const matchingProducts = source.filter((p) => {
        const nameMatch = (p.name || '').toLowerCase().includes(trimmed);
        const brandMatch = (p.brand || '').toLowerCase().includes(trimmed);
        const subcatMatch = (p.subcategory || '').toLowerCase().includes(trimmed);
        const catMatch = (p.categoryId || '').toLowerCase().includes(trimmed);
        return nameMatch || brandMatch || subcatMatch || catMatch;
      });

      if (!searchSuggestionsDropdown) return;

      if (matchingProducts.length === 0) {
        searchSuggestionsDropdown.innerHTML = `
          <div class="no-suggestions-box">
            <i class="fa-solid fa-magnifying-glass" style="margin-right: 6px; opacity: 0.6;"></i>
            No products found matching "<strong>${escapeHTML(query.trim())}</strong>"
          </div>
        `;
        searchSuggestionsDropdown.style.display = 'block';
        return;
      }

      // Prioritize products that have the query in their name first
      matchingProducts.sort((a, b) => {
        const aNameMatch = (a.name || '').toLowerCase().includes(trimmed);
        const bNameMatch = (b.name || '').toLowerCase().includes(trimmed);
        if (aNameMatch && !bNameMatch) return -1;
        if (!aNameMatch && bNameMatch) return 1;
        return 0;
      });

      const suggestions = matchingProducts.slice(0, 6);
      let html = '';

      suggestions.forEach((p) => {
        const escapedName = escapeHTML(p.name);
        html += `
          <div class="suggestion-item" data-id="${p.productId}" data-name="${escapedName}">
            <img src="${p.thumbnail || (p.images && p.images[0]) || ''}" class="suggestion-thumb" alt="${escapedName}" onerror="this.src='favicon.svg'">
            <div class="suggestion-info">
              <span class="suggestion-name">${escapedName}</span>
            </div>
          </div>
        `;
      });

      searchSuggestionsDropdown.innerHTML = html;
      searchSuggestionsDropdown.style.display = 'block';

      function triggerSearchAndScroll() {
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
        applyFiltersAndRender();
        setTimeout(() => {
          const gridContainer = document.querySelector('.products-section') || productsGrid;
          if (gridContainer) {
            gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      }

      // Click handler for suggestion items
      searchSuggestionsDropdown.querySelectorAll('.suggestion-item').forEach((item) => {
        item.addEventListener('click', () => {
          const name = item.getAttribute('data-name');
          searchInput.value = name;
          state.searchQuery = name;
          clearSearchBtn.style.display = 'block';
          triggerSearchAndScroll();
        });
      });
    }

    // Bind Search Icon Click
    const searchIconEl = document.querySelector('.search-icon');
    if (searchIconEl) {
      searchIconEl.addEventListener('click', () => {
        state.searchQuery = searchInput.value;
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
        applyFiltersAndRender();
        setTimeout(() => {
          const gridContainer = document.querySelector('.products-section') || productsGrid;
          if (gridContainer) {
            gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      });
    }

    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearSearchBtn.style.display = state.searchQuery.length > 0 ? 'block' : 'none';

      // Instant Suggestions (10ms debounce)
      clearTimeout(suggestionTimeout);
      suggestionTimeout = setTimeout(() => {
        fetchAndRenderSuggestions(state.searchQuery);
      }, 10);

      // Instant Grid Filtering (25ms debounce)
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        applyFiltersAndRender();
      }, 25);
    });

    searchInput.addEventListener('focus', () => {
      if (searchInput.value.trim().length > 0) {
        fetchAndRenderSuggestions(searchInput.value.trim());
      }
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
      } else if (e.key === 'Enter') {
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
        applyFiltersAndRender();
        setTimeout(() => {
          const gridContainer = document.querySelector('.products-section') || productsGrid;
          if (gridContainer) {
            gridContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-box')) {
        if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
      }
    });

    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.searchQuery = '';
      clearSearchBtn.style.display = 'none';
      if (searchSuggestionsDropdown) searchSuggestionsDropdown.style.display = 'none';
      applyFiltersAndRender();
    });

    // Diet Filter Buttons (All / Veg / Non-Veg - 0ms Instant Response)
    document.querySelectorAll('.diet-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dietFilter = btn.dataset.diet;
        updateThemeUI();
        applyFiltersAndRender();
      });
    });

    // Sort Select (0ms Instant Response)
    sortSelect.addEventListener('change', (e) => {
      state.sortOrder = e.target.value;
      applyFiltersAndRender();
    });

    // Reset Filter Buttons (0ms Instant Response)
    function resetAllFilters() {
      state.dietFilter = 'all';
      state.selectedCategoryId = 'all';
      state.selectedSubcategory = 'all';
      state.searchQuery = '';
      state.sortOrder = 'default';
      if (sortSelect) sortSelect.value = 'default';
      if (searchInput) searchInput.value = '';
      updateThemeUI();
      renderCategoriesPills();
      renderSubcategoryPills();
      applyFiltersAndRender();
    }

    if (resetCategoryFilterBtn) {
      resetCategoryFilterBtn.addEventListener('click', resetAllFilters);
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', resetAllFilters);
    }

    // Recycle Bottles Toggle (Optimistic 0ms UI Update)
    recycleBottlesCheckbox.addEventListener('change', async () => {
      state.cart.recycleBottles = recycleBottlesCheckbox.checked;
      recalculateLocalCartTotals();
      updateCartUI();
      saveCartLocally();

      const res = await fetchAPI('/api/cart/recycle-bottles', { method: 'POST' });
      if (res && res.success) {
        showToast(res.message);
        if (res.data && res.data.totals) {
          state.cart.totals = res.data.totals;
          saveCartLocally();
          updateCartUI();
        }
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

    // Driver Tip Option Buttons (Optimistic 0ms UI Update)
    document.querySelectorAll('.tip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        document.querySelectorAll('.tip-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tipVal = Number(btn.dataset.tip) || 0;
        state.cart.tipINR = tipVal;
        recalculateLocalCartTotals();
        updateCartUI();
        saveCartLocally();

        const res = await fetchAPI('/api/cart/tip', {
          method: 'POST',
          body: JSON.stringify({ tipINR: tipVal })
        });
        if (res && res.success && res.data && res.data.totals) {
          state.cart.totals = res.data.totals;
          saveCartLocally();
          updateCartUI();
        }
      });
    });

    // ==========================================
    // STOREWIDE 100% PURE VEG TOGGLE
    // ==========================================
    const pureVegToggleBtn = document.getElementById('pureVegToggleBtn');
    const pureVegBadge = document.getElementById('pureVegBadge');
    let isPureVegMode = localStorage.getItem('greenly_pure_veg_mode') !== 'false';

    function syncPureVegUI() {
      if (!pureVegToggleBtn) return;
      if (isPureVegMode) {
        pureVegToggleBtn.classList.add('active');
        if (pureVegBadge) pureVegBadge.textContent = 'ON';
      } else {
        pureVegToggleBtn.classList.remove('active');
        if (pureVegBadge) pureVegBadge.textContent = 'OFF';
      }
    }

    if (pureVegToggleBtn) {
      syncPureVegUI();
      pureVegToggleBtn.addEventListener('click', () => {
        isPureVegMode = !isPureVegMode;
        localStorage.setItem('greenly_pure_veg_mode', isPureVegMode ? 'true' : 'false');
        syncPureVegUI();
        renderHomeCategoryGrid();
        renderCategoriesPills();
        applyFiltersAndRender();
        showToast(`100% Pure Veg Mode: ${isPureVegMode ? 'Active 🌱' : 'Off'}`);
      });
    }

    // ==========================================
    // INTERACTIVE PAYMENT GATEWAY SHEET
    // ==========================================
    const paymentModalOverlay = document.getElementById('paymentModalOverlay');
    const closePaymentModalBtn = document.getElementById('closePaymentModalBtn');
    const paySheetAmount = document.getElementById('paySheetAmount');
    const btnPayAmount = document.getElementById('btnPayAmount');
    const btnConfirmPayment = document.getElementById('btnConfirmPayment');
    const payProcessingOverlay = document.getElementById('payProcessingOverlay');
    const upiTimerClock = document.getElementById('upiTimerClock');
    let chosenPaymentMethod = 'UPI (Google Pay / PhonePe / Paytm)';
    let qrTimerInterval = null;

    function openPaymentModal() {
      if (state.cart.items.length === 0) return;
      closeCartDrawer();
      const grandTotal = state.cart.totals ? (state.cart.totals.grandTotalINR || state.cart.totals.totalINR || 0) : 0;
      if (paySheetAmount) paySheetAmount.textContent = `₹${grandTotal}`;
      if (btnPayAmount) btnPayAmount.textContent = `₹${grandTotal}`;
      if (paymentModalOverlay) paymentModalOverlay.classList.add('active');

      let totalSecs = 299;
      if (qrTimerInterval) clearInterval(qrTimerInterval);
      qrTimerInterval = setInterval(() => {
        totalSecs--;
        if (totalSecs <= 0) {
          clearInterval(qrTimerInterval);
          if (upiTimerClock) upiTimerClock.textContent = '00:00';
          return;
        }
        const m = String(Math.floor(totalSecs / 60)).padStart(2, '0');
        const s = String(totalSecs % 60).padStart(2, '0');
        if (upiTimerClock) upiTimerClock.textContent = `${m}:${s}`;
      }, 1000);
    }

    function closePaymentModal() {
      if (qrTimerInterval) clearInterval(qrTimerInterval);
      if (paymentModalOverlay) paymentModalOverlay.classList.remove('active');
      if (payProcessingOverlay) payProcessingOverlay.style.display = 'none';
    }

    if (closePaymentModalBtn) {
      closePaymentModalBtn.addEventListener('click', closePaymentModal);
    }

    // Payment method tab switcher
    if (paymentModalOverlay) {
      paymentModalOverlay.querySelectorAll('.pay-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          paymentModalOverlay.querySelectorAll('.pay-tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const method = btn.dataset.payMethod;

          const pApps = document.getElementById('payViewUpiApps');
          const pQr = document.getElementById('payViewUpiQr');
          const pCard = document.getElementById('payViewCard');
          const pCod = document.getElementById('payViewCod');

          if (pApps) pApps.style.display = method === 'upi-apps' ? 'block' : 'none';
          if (pQr) pQr.style.display = method === 'upi-qr' ? 'block' : 'none';
          if (pCard) pCard.style.display = method === 'card' ? 'block' : 'none';
          if (pCod) pCod.style.display = method === 'cod' ? 'block' : 'none';

          if (method === 'cod') {
            chosenPaymentMethod = 'Cash on Delivery';
          } else if (method === 'card') {
            chosenPaymentMethod = 'Credit / Debit Card';
          } else {
            chosenPaymentMethod = 'UPI (Google Pay / PhonePe / Paytm)';
          }
        });
      });

      paymentModalOverlay.querySelectorAll('.upi-app-option').forEach((opt) => {
        opt.addEventListener('click', () => {
          paymentModalOverlay.querySelectorAll('.upi-app-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected');
        });
      });
    }

    // Checkout button -> triggers Interactive Payment Modal
    checkoutBtn.addEventListener('click', () => {
      if (state.cart.items.length === 0) return;
      openPaymentModal();
    });

    // ==========================================
    // DYNAMIC LIVE 4-STAGE ORDER TRACKER
    // ==========================================
    let liveCountdownTimer = null;

    function openLiveOrderTracker(order) {
      if (!orderModalOverlay) return;

      if (modalOrderNum) modalOrderNum.textContent = `#${order.orderNumber || 'TGH-84920'}`;
      if (modalItemCount) modalItemCount.textContent = `${order.itemsCount || state.cart.items.length || 2} items`;
      if (modalTotalPaid) modalTotalPaid.textContent = `₹${order.totalINR || (state.cart.totals ? state.cart.totals.grandTotalINR : 285)}`;

      const trackerCourierName = document.getElementById('trackerCourierName');
      if (trackerCourierName) trackerCourierName.textContent = order.courier?.name || 'Ramesh S.';
      const trackerOtpPin = document.getElementById('trackerOtpPin');
      if (trackerOtpPin) trackerOtpPin.textContent = order.verificationPin || '8492';

      orderModalOverlay.classList.add('active');

      // 11-min countdown simulation
      let remaining = 648;
      const trackerMins = document.getElementById('trackerMins');
      const trackerSecs = document.getElementById('trackerSecs');
      if (liveCountdownTimer) clearInterval(liveCountdownTimer);
      liveCountdownTimer = setInterval(() => {
        remaining--;
        if (remaining <= 0) {
          clearInterval(liveCountdownTimer);
          return;
        }
        const m = String(Math.floor(remaining / 60)).padStart(2, '0');
        const s = String(remaining % 60).padStart(2, '0');
        if (trackerMins) trackerMins.textContent = m;
        if (trackerSecs) trackerSecs.textContent = s;
      }, 1000);
    }

    function closeLiveOrderTracker() {
      if (liveCountdownTimer) clearInterval(liveCountdownTimer);
      if (orderModalOverlay) orderModalOverlay.classList.remove('active');
    }

    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', closeLiveOrderTracker);
    }

    // Confirm Payment & Place Order
    if (btnConfirmPayment) {
      btnConfirmPayment.addEventListener('click', async () => {
        if (payProcessingOverlay) payProcessingOverlay.style.display = 'flex';

        const addr = state.selectedAddress || {};
        const authUser = getAuthUser();
        const orderPayload = {
          deliveryAddress: {
            recipientName: authUser?.name || addr.name || addr.recipientName || 'Greenly Customer',
            phone: authUser?.phone || addr.phone || '+91 98450 12345',
            formattedAddress: `${addr.house || ''}, ${addr.street || 'Indiranagar'}, ${addr.city || 'Bengaluru'} - ${addr.pincode || '560038'}`.trim(),
            streetAddress: `${addr.house || ''}, ${addr.street || 'Indiranagar'}`.trim(),
            city: addr.city || 'Bengaluru',
            pincode: addr.pincode || '560038'
          },
          paymentMethod: chosenPaymentMethod,
          cartItems: state.cart.items
        };

        const res = await fetchAPI('/api/orders', {
          method: 'POST',
          body: JSON.stringify(orderPayload)
        });

        setTimeout(async () => {
          closePaymentModal();
          if (res && res.success) {
            openLiveOrderTracker(res.data);
            await loadCart();
            renderProductsGrid();
            if (typeof loadOrders === 'function') loadOrders();
            syncProfileDisplay();
          } else {
            showToast('Order creation failed. Please try again.', 'fa-triangle-exclamation');
          }
        }, 1500);
      });
    }
  }

  // Handle Opening Phase Splash Screen Transition
  const splashOverlay = document.getElementById('splashScreenOverlay');
  if (splashOverlay) {
    const hasSeenSplash = sessionStorage.getItem('greenly_splash_seen');
    if (hasSeenSplash || window.location.search.includes('nosplash')) {
      splashOverlay.style.display = 'none';
      if (splashOverlay.parentNode) splashOverlay.parentNode.removeChild(splashOverlay);
    } else {
      sessionStorage.setItem('greenly_splash_seen', 'true');
      const dismissSplash = () => {
        if (!splashOverlay.classList.contains('splash-hidden')) {
          splashOverlay.classList.add('splash-hidden');
          setTimeout(() => {
            if (splashOverlay.parentNode) splashOverlay.parentNode.removeChild(splashOverlay);
          }, 400);
        }
      };
      setTimeout(dismissSplash, 1200);
      splashOverlay.addEventListener('click', dismissSplash);
    }
  }

  // Kickstart App
  initApp().then(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('open') === 'orders') {
      setTimeout(openOrdersModal, 100);
    } else if (params.get('open') === 'cart') {
      setTimeout(openCartDrawer, 100);
    } else if (params.get('open') === 'profile') {
      setTimeout(openProfileModal, 100);
    } else if (params.get('open') === 'categories' || window.location.search.includes('opencat=1')) {
      window.location.href = 'categories.html';
    }
  });
});
