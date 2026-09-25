const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Address = require('../models/Address');
const Order = require('../models/Order');

dotenv.config();

const categories = [
  {
    categoryId: 'cat_fruits_veg',
    name: 'Fruits & Vegetables',
    slug: 'fruits-vegetables',
    description: 'Fresh farm harvest, organic greens & seasonal fruits',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w',
    itemCountText: '120+ Items',
    subcategories: ['All Fresh', 'Fresh Vegetables', 'Seasonal Fruits', 'Leafy Greens & Herbs', 'Exotic & Organic', 'Hydroponic Produce']
  },
  {
    categoryId: 'cat_dairy_breakfast',
    name: 'Dairy & Breakfast',
    slug: 'dairy-breakfast',
    description: 'Farm milk, artisanal paneer, curd, butter & breakfast oats',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDB8sW6cb5O6zu21i9CdqN8-91mjS1qqkesalgmre_6NWvC_5zb9fW9f6_89E04lOVe06QNlANKO55PSP2cHsBrH61ONm2pI26L9uKhAw0MXJ51eI2yDEqTp5WAkQ7YNAju9VMgfvIpmYXYvg3CI0TH0rA-WEKaXE1vxUhNUiWwuas72GuE-oflfs0RMyc950BvfY7mKyl8ZRIP73zYzPDTIzuO7c_9t_IdQ0x_CvcT2E_aS3-odhwMYw',
    itemCountText: '85+ Items',
    subcategories: ['All Dairy (42)', 'Milk & Cream', 'Artisanal Paneer & Tofu', 'Curd & Yogurt', 'Butter & Cheese', 'Oats & Cereals']
  },
  {
    categoryId: 'cat_grocery_grains',
    name: 'Grocery & Grains',
    slug: 'grocery-grains',
    description: 'Stone-ground atta, basmati rice, organic dals & whole pulses',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_mc9AJSO_6IHrn-2E5I-DmljnPGxYrKojCUJXHg2rlNkaloYkePEuGbntgH7nSrEk0Lv6uyOsilX2zCy1sLiFbH8XaA8efQymw3SAFSFZSNa67jbHC8ma4lsfRnnSyD-vuDS8ePVgzwNisaPioUfkaKnVq4PRMY8Qw4A7uALWwm58jGlduJQ6vE-qkWHrFlYsGk6gOO2y-epmm6oLvmR9yFTU4HYYdZslYHMe0HVnpYiHv6bOD1MF4g',
    itemCountText: '240+ Items',
    subcategories: ['All Grains (64)', 'Atta & Flours', 'Basmati & Regional Rice', 'Organic Dals & Pulses', 'Whole Spices & Masalas', 'Sugar, Jaggery & Salt']
  },
  {
    categoryId: 'cat_oils_ghee',
    name: 'Cooking Oils & Ghee',
    slug: 'cooking-oils-ghee',
    description: 'Cold-pressed wood churned oils & A2 Bilona Vedic cow ghee',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDvT50zPJaDK161ghZ-pfGJ8pFjOlRCwPBAvMrYG3fb3f2Dm10e9TLFxdvvCNBFCv2Hw3X9I4Hwt1vCuItBXtW6aDWSRWs5Vj1cgmg1p7q6G4ipBh095JTVk3cjEWd_GQtuYS33ULo_OKjqi5APCjl5DrZdKhBQGLROpf51-ptyx5RRwjh5nU1X3bhO0RjiXkk3LBIrxZZxSmu_IsYpMgY7OvlrwLe4QK6n1my8e_qjmqD3BTir2aFew',
    itemCountText: '45+ Items',
    subcategories: ['All Oils (28)', 'A2 Cow Ghee (Bilona)', 'Cold-Pressed Mustard Oil', 'Wood-Pressed Groundnut', 'Virgin Coconut Oil', 'Extra Virgin Olive Oil']
  },
  {
    categoryId: 'cat_snacks_munchies',
    name: 'Snacks & Bites',
    slug: 'snacks-bites',
    description: 'Roasted dry fruits, vacuum-fried chips & healthy seeds',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGLxIcSxk-QV1Y9EUBO9B6u3qcG1akd9xMUcyaWN6Dm0455QcnA7yHU24gaLUR4-AhupBZmsx89WMTsoHNDjha_inhkgdNG_xtmvB6_CcigNC0y1JRLTOaKdEecu2MsKpTRQn-H3asb2J374_N-0FJ6eSaJ21Rgr8sFXbqKrqsp_FVH1I7jqqo7NTHBRjY3rvFSpH1IgEkrrOyWp-Y_XZZj8SnaR61uG_RLLgvZOVZ9m_n4XS08T7SHQ',
    itemCountText: '160+ Items',
    subcategories: ['All Snacks (54)', 'Dry Fruits & Nuts', 'Roasted Seeds & Berries', 'Vacuum-Fried Crisps', 'Makhana & Healthy Bites', 'Namkeens & Traditional']
  },
  {
    categoryId: 'cat_beverages',
    name: 'Beverages',
    slug: 'beverages',
    description: 'Single-estate tea, artisanal filter coffee & cold-pressed juices',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCflVERO-gowZ2bBPbbC1yNFe6m9Igpf5-R2Gyse9Z4lvOIPaeXaw05Tn1nZP-E56rd2ROTXD0WI1QnqRi4MFIL8JD42iNRhTY2AdLUCjKZP_iULdC1YAtMo1KBHQYSLDF0mHHU1Fn29RnEnv6wegTLCgsuH3kZHKx6Ax4VNquIizqr3GBVaqGns00tCPUGa9yeGqGurnI4F5SsnTItJZLcmvtrspy09d5Y_nFLQrHOI6Q4iLuvjVS8vQ',
    itemCountText: '70+ Items',
    subcategories: ['All Beverages (38)', 'Green & Herbal Teas', 'Filter Coffee & Roasts', 'Cold-Pressed Juices', 'Coconut Water & Tonics', 'Plant Milk (Almond/Oat)']
  },
  {
    categoryId: 'cat_bakery_breads',
    name: 'Bakery & Breads',
    slug: 'bakery-breads',
    description: 'Freshly baked artisanal sourdough, pav, whole wheat loafs & cookies',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAL9t6_Oe2BR5VVKHi5F7NgEFhg_MXmM0lJq4tO7oePTNH47ywiOcun6Xq6Ks7JBZmacjebGAti-e8RxJ9h-3uxtFF6tHMYcUb2cNZ2bSL_aHx_D_p7wXHT75XqJkEzPbaRRtXOqIqd4QkVTCiHmesnLhDOzfelefpMzqNylslalPGll3KKCg_aR-8bR4NcqJ-9xjFgT5tcAY-59mA-U9Y9Cq9dVwKtpmDpK1R_OpxbxlelYleec5SMrg',
    itemCountText: '50+ Items',
    subcategories: ['All Bakery (26)', 'Artisanal Sourdough', 'Whole Wheat Loaves', 'Fresh Ladi Pav & Buns', 'Gluten-Free Cookies', 'Muffins & Teacakes']
  },
  {
    categoryId: 'cat_household_care',
    name: 'Household & Care',
    slug: 'household-care',
    description: 'Plant cleaners, herbal soaps & eco scrubbers',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCOTPYR1sNTtR9dy5F2GcM0d6NBl8P8P1BGqwZxO_b5DWYu5_dAVD-dElCR59UtuCWGgUsTddCA74DXZg2ISkUuTVqINEqovgTHT4R37zCbPa6bce__H04nNNL1nv-USwRaNSo6PrvY3aEtDhhtLOJ0PwUbxPHKTIYNTLHjTrghufMCLIHu5RW0JCwE-8mWXs2mGlXbEV1NrdQrqXb8B_PL50sVqNYObSphdIfbrSf36D47a1bdTe9e1A',
    itemCountText: '95+ Items',
    subcategories: ['All Household (32)', 'Dishwash & Kitchen', 'Laundry & Linens', 'Floor & Surface Cleaners', 'Herbal Soaps & Body', 'Eco Disposal']
  }
];

const products = [
  {
    productId: 'p_shimla_apples',
    name: 'Shimla Apples',
    slug: 'shimla-apples',
    brand: 'Greenly Farm',
    categoryId: 'cat_fruits_veg',
    subcategory: 'Seasonal Fruits',
    description: 'Royal Delicious crisp apples, fresh picked from Himachal orchards with natural sweetness and high dietary fiber.',
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w'],
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCtJ6aPlYI-ROTDfAkotnh9VO8Z_X0opQYYRXNTUcPmvILUpzRQSaiYqmyNLT4eOT3yoqsFNVklQ-Ipfuug4PoJaNTism2U-GQeZ9CeiJGFeZYRX4mK-tUvtmtHM7QRXPYxOG192uP51TnOjlrG4dYzoe_J2y29Z2IHXUqclUVoH2h5KAAvMnRbVyzmF7UXVlK6oBP9F0-UwGXMI1b0uLy-FhlhHRuMF6V4sUCsDh7Yqx7ro57SSlUN9w',
    unit: '~4 pcs',
    quantity: '500 g',
    mrpINR: 140,
    sellingPriceINR: 119,
    stock: 45,
    available: true,
    vegetarian: true,
    featured: true,
    bestseller: true,
    badge: 'Shimla Orchard',
    rating: 4.8,
    reviewCount: 310,
    tags: ['apple', 'apples', 'fruits', 'shimla', 'fresh']
  },
  {
    productId: 'p_red_tomatoes',
    name: 'Hybrid Red Tomatoes',
    slug: 'hybrid-red-tomatoes',
    brand: 'Greenly Farm',
    categoryId: 'cat_fruits_veg',
    subcategory: 'Fresh Vegetables',
    description: 'Vine-ripe, plump and firm red tomatoes harvested within 18 hours. Ideal for daily Indian curries and fresh salads.',
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuBXnry-ci74KpL00bqSI2Z72ibvPMho2LV2l9AQriRX89L1Pxd8RSy58_I3gw2j__UBGd_uyDRDo-ODl58AY_x-lCBpac8IeJIWDGSvONqcvhgIWDceilW56hNCOE7lzqB0uAJLRXjhsyXGDCHJnyhDu17Qromiz8MWWPBIPkH0Wdr6x3DouKnMrK06XnRbnIMlH1QODMIHLLCPyKJmxfWy3YDL20mzW7-nMnSsoJkEZiGYgPR9NlfhJQ'],
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXnry-ci74KpL00bqSI2Z72ibvPMho2LV2l9AQriRX89L1Pxd8RSy58_I3gw2j__UBGd_uyDRDo-ODl58AY_x-lCBpac8IeJIWDGSvONqcvhgIWDceilW56hNCOE7lzqB0uAJLRXjhsyXGDCHJnyhDu17Qromiz8MWWPBIPkH0Wdr6x3DouKnMrK06XnRbnIMlH1QODMIHLLCPyKJmxfWy3YDL20mzW7-nMnSsoJkEZiGYgPR9NlfhJQ',
    unit: 'Plump & Firm',
    quantity: '1 kg',
    mrpINR: 40,
    sellingPriceINR: 32,
    stock: 80,
    available: true,
    vegetarian: true,
    featured: true,
    bestseller: true,
    badge: 'Farm to Fork',
    rating: 4.7,
    reviewCount: 520,
    tags: ['tomato', 'tomatoes', 'vegetables', 'fresh', 'tamatar']
  },
  {
    productId: 'p_fresh_cow_milk',
    name: 'Farm Fresh Whole Cow Milk (Glass Bottle)',
    slug: 'farm-fresh-whole-cow-milk',
    brand: 'Greenly Dairy',
    categoryId: 'cat_dairy_breakfast',
    subcategory: 'Milk & Cream',
    description: 'Pasteurized single-origin whole cow milk in returnable glass bottles. Chilled at 4°C within 1 hour of milking.',
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuDB8sW6cb5O6zu21i9CdqN8-91mjS1qqkesalgmre_6NWvC_5zb9fW9f6_89E04lOVe06QNlANKO55PSP2cHsBrH61ONm2pI26L9uKhAw0MXJ51eI2yDEqTp5WAkQ7YNAju9VMgfvIpmYXYvg3CI0TH0rA-WEKaXE1vxUhNUiWwuas72GuE-oflfs0RMyc950BvfY7mKyl8ZRIP73zYzPDTIzuO7c_9t_IdQ0x_CvcT2E_aS3-odhwMYw'],
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDB8sW6cb5O6zu21i9CdqN8-91mjS1qqkesalgmre_6NWvC_5zb9fW9f6_89E04lOVe06QNlANKO55PSP2cHsBrH61ONm2pI26L9uKhAw0MXJ51eI2yDEqTp5WAkQ7YNAju9VMgfvIpmYXYvg3CI0TH0rA-WEKaXE1vxUhNUiWwuas72GuE-oflfs0RMyc950BvfY7mKyl8ZRIP73zYzPDTIzuO7c_9t_IdQ0x_CvcT2E_aS3-odhwMYw',
    unit: 'Returnable Glass Bottle',
    quantity: '1 L',
    mrpINR: 85,
    sellingPriceINR: 74,
    stock: 65,
    available: true,
    vegetarian: true,
    featured: true,
    bestseller: true,
    badge: 'Bottle Return ₹20',
    rating: 4.9,
    reviewCount: 680,
    tags: ['milk', 'dairy', 'cow milk', 'fresh milk', 'organic']
  },
  {
    productId: 'p_malai_paneer',
    name: 'Artisanal Fresh Malai Paneer',
    slug: 'artisanal-fresh-malai-paneer',
    brand: 'Greenly Dairy',
    categoryId: 'cat_dairy_breakfast',
    subcategory: 'Artisanal Paneer & Tofu',
    description: 'Crafted fresh this morning from 100% full-cream cow milk. Exceptionally soft, spongy, and melting in every bite.',
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuBNeMcyaoy8Zoz-EswOfGo4eR1jc-Hw4Cr2jGjuqAukJavRyzEDUSkpUFeukbabwyQNZtt7OMvdfFruhy-sE_v0nbdb4N36AH8JV5GzY2FyfogMkL5XmBhRjp_dC2Ueb6UE593mxScz8tiuuH35z3UawgVlYMyPNp13pu0TZsrHe0aNKHzIFMwZKVBAdlGvILiFRt0ea5bGjEZxSkYFql1rw-Wv4Utm6lqaERZ8BWL439Ec_YSlg8ErkA'],
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBNeMcyaoy8Zoz-EswOfGo4eR1jc-Hw4Cr2jGjuqAukJavRyzEDUSkpUFeukbabwyQNZtt7OMvdfFruhy-sE_v0nbdb4N36AH8JV5GzY2FyfogMkL5XmBhRjp_dC2Ueb6UE593mxScz8tiuuH35z3UawgVlYMyPNp13pu0TZsrHe0aNKHzIFMwZKVBAdlGvILiFRt0ea5bGjEZxSkYFql1rw-Wv4Utm6lqaERZ8BWL439Ec_YSlg8ErkA',
    unit: 'Soft & Spongy Block',
    quantity: '200 g',
    mrpINR: 110,
    sellingPriceINR: 92,
    stock: 50,
    available: true,
    vegetarian: true,
    featured: true,
    bestseller: true,
    badge: 'Crafted Today',
    rating: 4.9,
    reviewCount: 420,
    tags: ['paneer', 'dairy', 'cottage cheese', 'protein', 'malai']
  },
  {
    productId: 'p_chakki_atta',
    name: '100% Sharbati Whole Wheat Atta',
    slug: '100-sharbati-whole-wheat-atta',
    brand: 'Greenly Organics',
    categoryId: 'cat_grocery_grains',
    subcategory: 'Atta & Flours',
    description: 'Slow traditional stone-chakki milled from pristine MP Sharbati golden wheat grains. Keeps rotis pillowy soft for hours.',
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuD_mc9AJSO_6IHrn-2E5I-DmljnPGxYrKojCUJXHg2rlNkaloYkePEuGbntgH7nSrEk0Lv6uyOsilX2zCy1sLiFbH8XaA8efQymw3SAFSFZSNa67jbHC8ma4lsfRnnSyD-vuDS8ePVgzwNisaPioUfkaKnVq4PRMY8Qw4A7uALWwm58jGlduJQ6vE-qkWHrFlYsGk6gOO2y-epmm6oLvmR9yFTU4HYYdZslYHMe0HVnpYiHv6bOD1MF4g'],
    thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD_mc9AJSO_6IHrn-2E5I-DmljnPGxYrKojCUJXHg2rlNkaloYkePEuGbntgH7nSrEk0Lv6uyOsilX2zCy1sLiFbH8XaA8efQymw3SAFSFZSNa67jbHC8ma4lsfRnnSyD-vuDS8ePVgzwNisaPioUfkaKnVq4PRMY8Qw4A7uALWwm58jGlduJQ6vE-qkWHrFlYsGk6gOO2y-epmm6oLvmR9yFTU4HYYdZslYHMe0HVnpYiHv6bOD1MF4g',
    unit: 'Stone Ground Flour',
    quantity: '5 kg',
    mrpINR: 285,
    sellingPriceINR: 245,
    stock: 40,
    available: true,
    vegetarian: true,
    featured: true,
    bestseller: true,
    badge: 'Stone Ground',
    rating: 4.8,
    reviewCount: 390,
    tags: ['atta', 'flour', 'wheat', 'sharbati', 'roti']
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/greenly_grocery');
    console.log('[Seed] Connected to MongoDB');

    await Category.deleteMany();
    await Product.deleteMany();
    await Category.insertMany(categories);
    await Product.insertMany(products);

    console.log('[Seed] Categories & 100% Vegetarian Products seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error(`[Seed Error]: ${err.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = { categories, products };
