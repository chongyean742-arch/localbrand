import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import './App.css';

const fallbackProducts = [
  { id: 1, name: 'The Everyday Tote', nameKm: 'កាតាបស្បែក The Everyday Tote', category: 'Bags', categoryKm: 'កាតាប & កាបូប', price: 128, oldPrice: 160, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller', tagKm: 'លក់ដាច់បំផុត', color: 'Cognac', colorKm: 'ពណ៌ត្នោត', stock: 18, description: 'A quietly confident carryall, thoughtfully made from supple, responsibly sourced leather.', descriptionKm: 'កាតាបស្បែកប្រណីតរចនាឡើងយ៉ាងផ្ចិតផ្ចង់ សាកសមឥតខ្ចោះសម្រាប់ការប្រើប្រាស់ប្រចាំថ្ងៃ។' },
  { id: 2, name: 'Sculpted Leather Loafer', nameKm: 'ស្បែកជើងស្បែក Sculpted Loafer', category: 'Shoes', categoryKm: 'ស្បែកជើង', price: 145, image: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&w=900&q=85', tag: 'New', tagKm: 'ថ្មី', color: 'Espresso', colorKm: 'ពណ៌កាហ្វេ', stock: 12, description: 'A modern classic with a softly structured shape and considered details.', descriptionKm: 'ស្បែកជើងស្បែកទាន់សម័យ ស្រាលស្រទន់ ផាសុកភាពខ្ពស់ និងរចនាយ៉ាងប្រណីត។' },
  { id: 3, name: 'The Weekender', nameKm: 'កាបូបធ្វើដំណើរ The Weekender', category: 'Travel', categoryKm: 'ធ្វើដំណើរ', price: 215, oldPrice: 260, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', tag: 'Limited', tagKm: 'ចំនួនកំណត់', color: 'Olive', colorKm: 'ពណ៌បៃតងអូលីវ', stock: 7, description: 'Room for the long way round. Our durable weekender makes every departure feel considered.', descriptionKm: 'កាបូបធ្វើដំណើរធន់រឹងមាំ ផ្ទុកសម្ភារបានច្រើន សាកសមសម្រាប់ការដើរកម្សាន្តចុងសប្តាហ៍។' },
  { id: 4, name: 'Everyday Mini Crossbody', nameKm: 'កាបូបស្ពាយតូច Everyday Mini', category: 'Bags', categoryKm: 'កាតាប & កាបូប', price: 98, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', tag: 'New', tagKm: 'ថ្មី', color: 'Sand', colorKm: 'ពណ៌ខ្សាច់', stock: 24, description: 'Your most reached-for essentials, beautifully in hand.', descriptionKm: 'កាបូបស្ពាយចំហៀងខ្នាតតូច ស្អាតប្លែកភ្នែក ងាយស្រួលដាក់ទូរស័ព្ទ និងសម្ភារចាំបាច់។' },
  { id: 5, name: 'Soft Knit Cardigan', nameKm: 'អាវរងាកាតឌីហ្គែន Soft Knit', category: 'Clothing', categoryKm: 'សម្លៀកបំពាក់', price: 168, image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller', tagKm: 'លក់ដាច់បំផុត', color: 'Oat', colorKm: 'ពណ៌ស្រូវសាឡី', stock: 15, description: 'A feather-soft layer to wear on repeat, knit from a breathable cotton blend.', descriptionKm: 'អាវរងាចាក់សាច់ទន់រលោង ខ្យល់ចេញចូលស្រួល ពាក់បានគ្រប់រដូវកាល។' },
  { id: 6, name: 'Classic Court Sneaker', nameKm: 'ស្បែកជើងប៉ាត់តា Classic Sneaker', category: 'Shoes', categoryKm: 'ស្បែកជើង', price: 110, oldPrice: 138, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85', tag: 'Sale', tagKm: 'បញ្ចុះតម្លៃ', color: 'Chalk / Rose', colorKm: 'ស / ផ្កាឈូក', stock: 9, description: 'An effortless everyday sneaker with a cushioned insole and a considered profile.', descriptionKm: 'ស្បែកជើងប៉ាត់តាបែបស្ព័រ ស្រាលស្រួលពាក់ ជួយការពារជើង និងទាន់សម័យ។' },
  { id: 7, name: 'Everyday Gold Hoops', nameKm: 'ក្រវិលកងមាស Everyday Gold', category: 'Accessories', categoryKm: 'គ្រឿងតុបតែង', price: 58, image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller', tagKm: 'លក់ដាច់បំផុត', color: 'Gold', colorKm: 'ពណ៌ទឹកមាស', stock: 30, description: 'The finishing touch you will never want to take off.', descriptionKm: 'ក្រវិលកងមាសម៉ូដសាមញ្ញតែប្រណីត បង្កើនភាពលេចធ្លោដល់ការតុបតែងខ្លួន។' },
  { id: 8, name: 'Soft Structure Shoulder Bag', nameKm: 'កាបូបស្ពាយស្មា Soft Structure', category: 'Bags', categoryKm: 'កាតាប & កាបូប', price: 178, image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=900&q=85', tag: 'New', tagKm: 'ថ្មី', color: 'Black', colorKm: 'ពណ៌ខ្មៅ', stock: 11, description: 'Clean lines meet everyday ease in a soft, structured silhouette.', descriptionKm: 'កាបូបស្ពាយស្មាស្បែកពណ៌ខ្មៅរលើបរលោង រាងស្អាត សាកសមទាំងធ្វើការនិងដើរលេង។' },
];

const adminLinks = [
  ['Overview', 'Dashboard'], ['Products', 'Products'], ['Categories', 'Categories'],
  ['Orders', 'Orders'], ['Customers', 'Customers'], ['Payments', 'Payments'],
  ['Reviews', 'Reviews'], ['Promotions', 'Promotions'], ['CMS', 'CMS'],
  ['Reports', 'Reports'], ['Settings', 'Settings'],
];

const cambodiaProvinces = [
  'Phnom Penh (រាជធានីភ្នំពេញ)',
  'Siem Reap (ខេត្តសៀមរាប)',
  'Battambang (ខេត្តបាត់ដំបង)',
  'Preah Sihanouk (ខេត្តព្រះសីហនុ)',
  'Kampot (ខេត្តកំពត)',
  'Kandal (ខេត្តកណ្តាល)',
  'Kampong Cham (ខេត្តកំពង់ចាម)',
  'Kampong Speu (ខេត្តកំពង់ស្ពឺ)',
  'Kampong Chhnang (ខេត្តកំពង់ឆ្នាំង)',
  'Kampong Thom (ខេត្តកំពង់ធំ)',
  'Takeo (ខេត្តតាកែវ)',
  'Prey Veng (ខេត្តព្រៃវែង)',
  'Svay Rieng (ខេត្តស្វាយរៀង)',
  'Pursat (ខេត្តពោធិ៍សាត់)',
  'Koh Kong (ខេត្តកោះកុង)',
  'Kratie (ខេត្តក្រចេះ)',
  'Stung Treng (ខេត្តស្ទឹងត្រែង)',
  'Mondulkiri (ខេត្តមណ្ឌលគិរី)',
  'Ratanakiri (ខេត្តរតនគិរី)',
  'Preah Vihear (ខេត្តព្រះវិហារ)',
  'Oddar Meanchey (ខេត្តឧត្តរមានជ័យ)',
  'Banteay Meanchey (ខេត្តបន្ទាយមានជ័យ)',
  'Pailin (ខេត្តប៉ៃលិន)',
  'Tboung Khmum (ខេត្តត្បូងឃ្មុំ)',
  'Kep (ខេត្តកែប)',
];

const translations = {
  km: {
    announcement: 'ដឹកជញ្ជូនឥតគិតថ្លៃ (Free Delivery) នៅភ្នំពេញ · 25 ខេត្ត/ក្រុង តាម VET & J&T (Free $50+)',
    home: 'ទំព័រដើម',
    shop: 'ទំនិញ',
    clothing: 'សម្លៀកបំពាក់',
    bags: 'កាតាប & កាបូប',
    accessories: 'គ្រឿងតុបតែង',
    travel: 'ធ្វើដំណើរ',
    all: 'ទាំងអស់',
    searchPlaceholder: 'ស្វែងរកទំនិញ...',
    myAccount: 'គណនីរបស់ខ្ញុំ',
    wishlist: 'បញ្ជីចង់បាន',
    bag: 'កន្ត្រកទំនិញ',
    heroEyebrow: 'The good things, made to last · ប្រណីតភាពប្រចាំថ្ងៃ',
    heroTitle1: 'Less, but',
    heroTitle2: 'so much better.',
    heroCopy: 'ផលិតផលដែលរចនាឡើងយ៉ាងយកចិត្តទុកដាក់សម្រាប់ជីវិតរស់នៅប្រចាំថ្ងៃ។ គុណភាពខ្ពស់ ស្រស់ស្អាត និងធន់យូរអង្វែង។',
    heroCta: 'ស្វែងរកទំនិញពេញនិយម',
    heroNote: 'ដឹកជញ្ជូនរហ័សទូទាំង 25 ខេត្ត/ក្រុង តាម VET & J&T Express',
    heroCaption: 'គុណភាពប្រណីត រចនាសម្រាប់អ្នក',
    p1: 'ផលិតផលគុណភាពខ្ពស់ 100%',
    p2: 'ដឹកតាម VET & J&T Express',
    p3: 'ស្កេនទូទាត់ KHQR, ABA & ACLEDA',
    p4: 'ដឹកទូទាំង 25 ខេត្ត/ក្រុង',
    catEyebrow: 'A place for everything',
    catTitle: 'ជ្រើសរើសតាមប្រភេទ',
    viewAll: 'មើលទាំងអស់',
    bestEyebrow: 'The ones you keep coming back to',
    bestTitle: 'ទំនិញលក់ដាច់បំផុត (Bestsellers)',
    bestText: 'រចនាឡើងយ៉ាងពិសេសសម្រាប់អ្នក ពេញនិយម និងមានការគាំទ្រយ៉ាងច្រើនពីអតិថិជន។',
    storyEyebrow: 'A little more thoughtful',
    storyTitle1: 'ទិញតិច.',
    storyTitle2: 'ស្រឡាញ់យូរអង្វែង.',
    storyCopy: 'យើងជឿជាក់ថាទំនិញដែលល្អបំផុត គឺជាទំនិញដែលអ្នកចង់ប្រើរាល់ថ្ងៃ។ ដូច្នេះហើយ ទើបយើងផលិតដោយផ្ចិតផ្ចង់ និងប្រើប្រាស់វត្ថុធាតុដើមមានគុណភាព។',
    learnMore: 'ស្វែងយល់បន្ថែម',
    newEyebrow: 'Just found their way here',
    newTitle: 'ទំនិញមកដល់ថ្មី (New Arrivals)',
    promoEyebrow: 'កាដូពិសេសសម្រាប់អ្នក',
    promoTitle1: 'ការបញ្ចុះតម្លៃពិសេស',
    promoTitle2: 'សម្រាប់ការកុម្ម៉ង់ដំបូង',
    promoCopy: 'ទទួលបានការបញ្ចុះតម្លៃ 10% សម្រាប់ការកុម្ម៉ង់ដំបូង ដោយប្រើកូដ WELCOME10។',
    promoCta: 'ទទួលការបញ្ចុះតម្លៃ',
    addToBag: 'ដាក់ក្នុងកន្ត្រក',
    quickAdd: 'ទិញភ្លាមៗ',
    emptyProducts: 'មិនមានទំនិញនៅឡើយទេ',
    emptyProductsDesc: 'សូមសាកល្បងស្វែងរកឈ្មោះផ្សេង ឬពិនិត្យមើលគ្រប់មុខទំនិញរបស់យើង។',
    cartEmpty: 'កន្ត្រកទំនិញរបស់អ្នកនៅទទេ',
    cartEmptyDesc: 'មិនទាន់មានទំនិញក្នុងកន្ត្រកនៅឡើយទេ។ ជ្រើសរើសទំនិញដែលអ្នកពេញចិត្តឥឡូវនេះ។',
    orderSummary: 'សង្ខេបការកុម្ម៉ង់',
    couponCode: 'កូដបញ្ចុះតម្លៃ',
    apply: 'យល់ព្រម',
    couponTip: 'ប្រើ WELCOME10 ដើម្បីទទួលបានការបញ្ចុះតម្លៃ 10%។',
    discount: 'បញ្ចុះតម្លៃ (10%)',
    subtotal: 'តម្លៃទំនិញសរុប',
    shipping: 'សេវាដឹកជញ្ជូន',
    total: 'ទឹកប្រាក់សរុប',
    checkout: 'បន្តទៅទូទាត់ប្រាក់',
    checkoutTitle: 'Checkout · ការទូទាត់ប្រាក់',
    shippingDetails: '01 — ព័ត៌មានដឹកជញ្ជូន',
    recipientAddress: 'អាសយដ្ឋានអ្នកទទួលទំនិញ',
    nameLabel: 'ឈ្មោះអ្នកទទួល *',
    phoneLabel: 'លេខទូរស័ព្ទ / Telegram *',
    provinceLabel: 'រាជធានី / ខេត្ត *',
    districtLabel: 'ខណ្ឌ / ស្រុក / សង្កាត់ *',
    addressLabel: 'ផ្ទះលេខ ផ្លូវ ឬទីតាំងសម្គាល់ *',
    noteLabel: 'ចំណាំដឹកជញ្ជូន (ស្រេចចិត្ត)',
    carrierSection: '02 — សេវាដឹកជញ្ជូន (VET & J&T)',
    carrierTitle: 'ជ្រើសរើសក្រុមហ៊ុនដឹកជញ្ជូន',
    vetTitle: 'VET Express (វីរៈប៊ុនថាំ)',
    vetDesc: 'ភ្នំពេញ Free Delivery · បណ្តាខេត្ត $2.00 (ឥតគិតថ្លៃសម្រាប់ $50+)',
    jntTitle: 'J&T Express (JND Express)',
    jntDesc: 'ភ្នំពេញ Free Delivery · បណ្តាខេត្ត $2.50 (ឥតគិតថ្លៃសម្រាប់ $50+)',
    paymentSection: '03 — វិធីសាស្ត្រទូទាត់ (Payment Method)',
    paymentTitle: 'ជ្រើសរើសវិធីទូទាត់ប្រាក់',
    khqrTitle: 'Bakong KHQR — ស្កេនទូទាត់គ្រប់ធនាគារ',
    khqrDesc: 'ស្កេនតាម ABA, ACLEDA, Bakong, Wing ឬធនាគារណាមួយ (បង្ហាញ QR បន្ទាប់ពីចុច Confirm Order)',
    codTitle: 'Cash on Delivery (បង់ប្រាក់ពេលទទួលទំនិញ)',
    codDesc: 'ទូទាត់ប្រាក់សុទ្ធជូនអ្នកដឹកជញ្ជូនពេលទំនិញមកដល់ដៃ',
    confirmOrder: 'បញ្ជាទិញឥឡូវនេះ',
    orderConfirmed: 'កុម្ម៉ង់បានជោគជ័យ',
    thankYouOrder: 'អរគុណសម្រាប់ការកុម្ម៉ង់!',
    confirmCopy: 'យើងខ្ញុំបានទទួលការកុម្ម៉ង់របស់អ្នករួចរាល់ហើយ និងកំពុងរៀបចំវេចខ្ចប់ផ្ញើជូន។',
    orderNumberLabel: 'លេខកូដកុម្ម៉ង់ / ORDER NUMBER',
    carrierLabel: 'សេវាដឹកជញ្ជូន',
    paymentLabel: 'វិធីសាស្ត្រទូទាត់',
    recipientLabel: 'អ្នកទទួលទំនិញ',
    destinationLabel: 'ទីតាំងដឹកជញ្ជូន',
    sendTelegramSlip: '✈️ ផ្ញើស្លីបតាម Telegram (@localbrand_kh)',
    codNote: '💵 សេវាបង់ប្រាក់ពេលទទួល (COD): សូមត្រៀមប្រាក់សុទ្ធជូនបុគ្គលិកដឹកជញ្ជូនពេលទំនិញមកដល់។',
    continueShopping: 'ទិញទំនិញបន្ត',
    myOrders: 'មើលការកុម្ម៉ង់',
    delete: 'លុប',
    inStock: 'ទំនិញមានក្នុងស្តុកស្រាប់',
    reviews: 'ការវាយតម្លៃ',
    quantity: 'ចំនួន',
    saveQr: 'ទាញយក QR / Save',
    copyAccount: 'ចម្លងលេខគណនី',
  },
  en: {
    announcement: 'Free Delivery in Phnom Penh · Nationwide via VET & J&T Express (Free provinces $50+)',
    home: 'Home',
    shop: 'Shop',
    clothing: 'Clothing',
    bags: 'Bags',
    accessories: 'Accessories',
    travel: 'Travel',
    all: 'All',
    searchPlaceholder: 'Search products...',
    myAccount: 'My account',
    wishlist: 'Wishlist',
    bag: 'Shopping bag',
    heroEyebrow: 'The good things, made to last · Cambodia 2026',
    heroTitle1: 'Less, but',
    heroTitle2: 'so much better.',
    heroCopy: 'Thoughtfully made essentials for the life you actually live. Premium materials, lovely details, no fuss.',
    heroCta: 'Find your everyday',
    heroNote: 'Fast courier delivery across all 25 provinces via VET & J&T Express',
    heroCaption: 'A little more considered. A lot more you.',
    p1: '100% Premium Quality',
    p2: 'VET & J&T Express Delivery',
    p3: 'KHQR, ABA & ACLEDA Pay',
    p4: 'Nationwide 25 Provinces',
    catEyebrow: 'A place for everything',
    catTitle: 'Explore by Category',
    viewAll: 'View all',
    bestEyebrow: 'The ones you keep coming back to',
    bestTitle: 'Bestsellers',
    bestText: 'Our most-loved pieces, designed for longevity and effortless everyday style.',
    storyEyebrow: 'A little more thoughtful',
    storyTitle1: 'Buy less.',
    storyTitle2: 'Love longer.',
    storyCopy: 'We believe the things we touch every day should be the things we care about the most. That is why we obsess over materials and stitch quality.',
    learnMore: 'Learn more',
    newEyebrow: 'Just found their way here',
    newTitle: 'New Arrivals',
    promoEyebrow: 'A small thank you',
    promoTitle1: 'Something good',
    promoTitle2: 'is in your inbox.',
    promoCopy: 'Enjoy 10% off your first order using discount code WELCOME10 at checkout.',
    promoCta: 'Claim 10% Off',
    addToBag: 'Add to bag',
    quickAdd: 'Quick Add',
    emptyProducts: 'No products found',
    emptyProductsDesc: 'Try searching for something else or browse our complete collection.',
    cartEmpty: 'Your shopping bag is empty',
    cartEmptyDesc: 'You have not added any items yet. Discover pieces you will love.',
    orderSummary: 'Order Summary',
    couponCode: 'Discount code',
    apply: 'Apply',
    couponTip: 'Use code WELCOME10 for 10% off your order.',
    discount: 'Discount (10%)',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    checkout: 'Proceed to Checkout',
    checkoutTitle: 'Checkout',
    shippingDetails: '01 — Shipping Details',
    recipientAddress: 'Recipient Address',
    nameLabel: 'Full Name *',
    phoneLabel: 'Phone number / Telegram *',
    provinceLabel: 'Province / City *',
    districtLabel: 'District / Khan *',
    addressLabel: 'Street address / Landmark *',
    noteLabel: 'Delivery Note (Optional)',
    carrierSection: '02 — Delivery Partner (VET & J&T)',
    carrierTitle: 'Select Delivery Carrier',
    vetTitle: 'VET Express (Vireak Buntham)',
    vetDesc: 'Free in Phnom Penh · Provinces $2.00 (Free over $50)',
    jntTitle: 'J&T Express (JND Express)',
    jntDesc: 'Free in Phnom Penh · Provinces $2.50 (Free over $50)',
    paymentSection: '03 — Payment Method',
    paymentTitle: 'Select Payment Method',
    khqrTitle: 'Bakong KHQR — Scan with Any Bank App',
    khqrDesc: 'Pay with ABA, ACLEDA, Bakong, Wing & any bank app (QR opens after clicking Confirm Order)',
    codTitle: 'Cash on Delivery (COD)',
    codDesc: 'Pay cash directly to the delivery courier when your package arrives',
    confirmOrder: 'Confirm Order',
    orderConfirmed: 'Order Confirmed',
    thankYouOrder: 'Thank you for your order!',
    confirmCopy: 'We have received your order and are preparing your shipment with care.',
    orderNumberLabel: 'ORDER NUMBER',
    carrierLabel: 'Delivery Carrier',
    paymentLabel: 'Payment Method',
    recipientLabel: 'Recipient',
    destinationLabel: 'Destination',
    sendTelegramSlip: '✈️ Send payment slip to Telegram (@localbrand_kh)',
    codNote: '💵 Cash on Delivery (COD): Please have cash ready for the courier upon arrival.',
    continueShopping: 'Continue Shopping',
    myOrders: 'My Orders',
    delete: 'Remove',
    inStock: 'in stock and ready to ship',
    reviews: 'reviews',
    quantity: 'Quantity',
    saveQr: 'Save QR Code',
    copyAccount: 'Copy Account No.',
  },
};

const money = (amount) => `$${Number(amount).toFixed(2)}`;
const toRiel = (amount) => `៛${(Math.round(Number(amount) * 4100)).toLocaleString()}`;
const calcRemainingSeconds = (expiresAt) => (expiresAt ? Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)) : 0);

const readSaved = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Unable to read saved ${key}.`, error);
    return fallback;
  }
};

const getAccounts = () => readSaved('localbrand-accounts', []);

const hashPassword = async (password, salt) => {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 120000, hash: 'SHA-256' },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const defaultCategoryImages = {
  Bags: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
  Clothing: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85',
  Shoes: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85',
  Accessories: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85',
  Travel: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85',
};

const defaultCmsMedia = {
  heroImage: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1600&q=90',
  heroCaption: '',
  storyImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85',
  categoryImages: {
    Bags: '',
    Clothing: '',
    Shoes: '',
    Accessories: '',
    Travel: '',
  },
};

const normalizeCmsClient = (raw = {}) => ({
  heroImage: String(raw.heroImage || '').trim() || defaultCmsMedia.heroImage,
  heroCaption: String(raw.heroCaption || '').trim(),
  storyImage: String(raw.storyImage || '').trim() || defaultCmsMedia.storyImage,
  categoryImages: {
    ...defaultCmsMedia.categoryImages,
    ...(raw.categoryImages && typeof raw.categoryImages === 'object' ? raw.categoryImages : {}),
  },
});

const compressImageFile = (file, maxDim = 1400, quality = 0.84) => new Promise((resolve, reject) => {
  if (!file || !String(file.type || '').startsWith('image/')) {
    reject(new Error('Please select a valid image file (PNG, JPG, WebP).'));
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Failed to read selected image file.'));
  reader.onload = () => {
    const rawDataUrl = String(reader.result || '');
    const img = new Image();
    img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    img.onload = () => {
      if (file.size <= 320 * 1024 && img.width <= maxDim && img.height <= maxDim) {
        resolve(rawDataUrl);
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      let encoded = canvas.toDataURL('image/webp', quality);
      if (!encoded.startsWith('data:image/webp')) {
        encoded = canvas.toDataURL('image/jpeg', quality);
      }
      if (encoded.length > 3_800_000) {
        reject(new Error('Image is still too large after compression. Please use a smaller photo.'));
        return;
      }
      resolve(encoded);
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
});

const isAdminRoute = () => {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/\/+$/, '').toLowerCase();
  return pathname.endsWith('/admin') || hash === '#/admin';
};

const Icon = ({ name, size = 19 }) => {
  const paths = {
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    heart: <path d="M20.8 8.7c0 5.1-8.8 10.3-8.8 10.3S3.2 13.8 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.3 4.3" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    minus: <path d="M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 15 1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1 1-2.5Z" /></>,
    dashboard: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
    box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5" /></>,
    tag: <><path d="M12 2H2v10l9.3 9.3a2 2 0 0 0 2.8 0l7.2-7.2a2 2 0 0 0 0-2.8L12 2Z" /><circle cx="7" cy="7" r="1.5" /></>,
    truck: <><path d="M10 17h4V5H2v12h3" /><path d="M20 17h2v-5l-3-4h-5v9h2" /><circle cx="7.5" cy="17.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
    card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-4" /></>,
    eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
    refresh: <><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    qr: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h1M20 14v1" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
};

function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('localbrand-lang') || 'km';
    } catch {
      return 'km';
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('localbrand-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [products, setProducts] = useState(fallbackProducts);
  const [backendStatus, setBackendStatus] = useState({ checked: false, online: false, dbConnected: false, dbError: '' });

  const [page, setPage] = useState(() => {
    if (isAdminRoute()) {
      return readSaved('localbrand-admin-token', '') ? 'admin' : 'admin-login';
    }
    return 'home';
  });
  const [cart, setCart] = useState(() => readSaved('localbrand-cart', []));
  const [wishlist, setWishlist] = useState(() => readSaved('localbrand-wishlist', []));
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailSize, setDetailSize] = useState('M');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [notice, setNotice] = useState('');

  // Account & Auth States
  const [authToken, setAuthToken] = useState(() => readSaved('localbrand-token', ''));
  const [signedInEmail, setSignedInEmail] = useState(() => readSaved('localbrand-session', ''));
  const [accountSection, setAccountSection] = useState('Profile');
  const [myOrders, setMyOrders] = useState([]);
  const [orderNumber, setOrderNumber] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [authMode, setAuthMode] = useState('Login');
  const [redirectAfterAuth, setRedirectAfterAuth] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Admin States
  const [adminToken, setAdminToken] = useState(() => readSaved('localbrand-admin-token', ''));
  const [adminSection, setAdminSection] = useState('Overview');
  const [adminAuthenticated, setAdminAuthenticated] = useState(() => Boolean(readSaved('localbrand-admin-token', '')));
  const [adminOverview, setAdminOverview] = useState(null);
  const [adminProductModal, setAdminProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productFormImage, setProductFormImage] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState(null);
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState(null);
  const [selectedAdminOrder, setSelectedAdminOrder] = useState(null);
  const [adminProductFilter, setAdminProductFilter] = useState('All');
  const [adminOrderFilter, setAdminOrderFilter] = useState('All');
  const [adminRefreshing, setAdminRefreshing] = useState(false);
  const [cmsMedia, setCmsMedia] = useState(() => normalizeCmsClient(readSaved('localbrand-cms-media', defaultCmsMedia)));
  const [cmsDraft, setCmsDraft] = useState(() => normalizeCmsClient(readSaved('localbrand-cms-media', defaultCmsMedia)));
  const [savingCms, setSavingCms] = useState(false);
  const [uploadingMediaKey, setUploadingMediaKey] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminMobileOpen, setAdminMobileOpen] = useState(false);

  // Cambodia Localization States
  const [shippingCarrier, setShippingCarrier] = useState('VET');
  const [paymentMethod, setPaymentMethod] = useState('KHQR');
  const [selectedProvince, setSelectedProvince] = useState(cambodiaProvinces[0]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerDistrict, setCustomerDistrict] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Real Bakong KHQR States
  const [khqrPublicStatus, setKhqrPublicStatus] = useState({
    configured: false,
    autoVerifyEnabled: false,
    currency: 'USD',
    merchantName: 'LOCALBRAND SHOP',
  });
  const [khqrSession, setKhqrSession] = useState(null);
  const [khqrLoading, setKhqrLoading] = useState(false);
  const [khqrChecking, setKhqrChecking] = useState(false);
  const [khqrSecondsLeft, setKhqrSecondsLeft] = useState(null);
  const [khqrTokenError, setKhqrTokenError] = useState('');
  const [bakongDraft, setBakongDraft] = useState({
    accountType: 'individual',
    bakongAccountId: '',
    merchantName: 'LOCALBRAND SHOP',
    merchantCity: 'Phnom Penh',
    currency: 'USD',
    mobileNumber: '',
    merchantId: '',
    acquiringBank: '',
    developerEmail: '',
    apiUrl: 'https://api-bakong.nbc.gov.kh/v1',
    apiToken: '',
    hasApiToken: false,
    tokenExpiresAt: null,
    tokenExpired: false,
    autoVerifyReady: false,
    apiTokenMask: '',
  });
  const [savingBakong, setSavingBakong] = useState(false);
  const [renewingBakong, setRenewingBakong] = useState(false);
  const [bakongTestQr, setBakongTestQr] = useState(null);
  const [telegramDraft, setTelegramDraft] = useState({
    enabled: true,
    chatId: '',
    botToken: '',
    hasBotToken: false,
    botTokenMask: '',
    configured: false,
    source: 'none',
  });
  const [savingTelegram, setSavingTelegram] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [detectingTelegramChat, setDetectingTelegramChat] = useState(false);
  const [telegramFeedback, setTelegramFeedback] = useState(null);

  const t = translations[lang] || translations.km;

  const refreshBackendData = useCallback(async () => {
    try {
      const [healthRes, prodRes, cmsRes, khqrRes] = await Promise.all([
        api.health(),
        api.getProducts(),
        api.getCmsMedia().catch(() => null),
        api.getKhqrPublicStatus().catch(() => null),
      ]);
      setBackendStatus({
        checked: true,
        online: true,
        dbConnected: Boolean(healthRes?.dbConnected),
        dbError: healthRes?.dbError || '',
      });
      if (Array.isArray(prodRes?.products) && (prodRes.source === 'mongodb' || prodRes.products.length > 0)) {
        setProducts(prodRes.products);
      }
      if (cmsRes?.cms) {
        const nextCms = normalizeCmsClient(cmsRes.cms);
        setCmsMedia(nextCms);
        setCmsDraft(nextCms);
        try {
          localStorage.setItem('localbrand-cms-media', JSON.stringify(nextCms));
        } catch {
          // ignore storage quota errors on large base64 cache
        }
      }
      if (khqrRes) {
        setKhqrPublicStatus(khqrRes);
      }
    } catch {
      setBackendStatus({
        checked: true,
        online: false,
        dbConnected: false,
        dbError: '',
      });
    }
  }, []);

  const refreshAdminOverview = useCallback(async (tokenOverride) => {
    const activeToken = tokenOverride ?? adminToken;
    if (!activeToken) return;
    try {
      const data = await api.getAdminOverview(activeToken);
      setAdminOverview(data);
      if (data?.cms) {
        const nextCms = normalizeCmsClient(data.cms);
        setCmsMedia(nextCms);
        setCmsDraft(nextCms);
      }
      if (data?.bakongConfig) {
        setBakongDraft((curr) => ({ ...curr, ...data.bakongConfig, apiToken: '' }));
      }
      if (data?.telegramConfig) {
        setTelegramDraft((curr) => ({ ...curr, ...data.telegramConfig, botToken: '' }));
      }
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        setAdminToken('');
        setAdminAuthenticated(false);
        localStorage.removeItem('localbrand-admin-token');
      }
    }
  }, [adminToken]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.health(),
      api.getProducts(),
      api.getCmsMedia().catch(() => null),
      api.getKhqrPublicStatus().catch(() => null),
    ])
      .then(([healthRes, prodRes, cmsRes, khqrRes]) => {
        if (!active) return;
        setBackendStatus({
          checked: true,
          online: true,
          dbConnected: Boolean(healthRes?.dbConnected),
          dbError: healthRes?.dbError || '',
        });
        if (Array.isArray(prodRes?.products) && (prodRes.source === 'mongodb' || prodRes.products.length > 0)) {
          setProducts(prodRes.products);
        }
        if (cmsRes?.cms) {
          const nextCms = normalizeCmsClient(cmsRes.cms);
          setCmsMedia(nextCms);
          setCmsDraft(nextCms);
          try {
            localStorage.setItem('localbrand-cms-media', JSON.stringify(nextCms));
          } catch {
            // ignore storage quota errors
          }
        }
        if (khqrRes) {
          setKhqrPublicStatus(khqrRes);
        }
      })
      .catch(() => {
        if (!active) return;
        setBackendStatus({
          checked: true,
          online: false,
          dbConnected: false,
          dbError: '',
        });
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authToken && backendStatus.online && backendStatus.dbConnected) {
      api.getMyOrders(authToken)
        .then((res) => setMyOrders(res.orders || []))
        .catch(() => {});
    }
  }, [authToken, backendStatus.online, backendStatus.dbConnected]);

  useEffect(() => {
    let active = true;
    if (page === 'admin' && adminAuthenticated && adminToken && backendStatus.online && backendStatus.dbConnected) {
      api.getAdminOverview(adminToken)
        .then((data) => {
          if (!active) return;
          setAdminOverview(data);
          if (data?.bakongConfig) {
            setBakongDraft((curr) => ({ ...curr, ...data.bakongConfig, apiToken: '' }));
          }
          if (data?.telegramConfig) {
            setTelegramDraft((curr) => ({ ...curr, ...data.telegramConfig, botToken: '' }));
          }
        })
        .catch((error) => {
          if (active && (error.status === 401 || error.status === 403)) {
            setAdminToken('');
            setAdminAuthenticated(false);
            localStorage.removeItem('localbrand-admin-token');
            setPage('admin-login');
          }
        });
    }
    return () => { active = false; };
  }, [page, adminAuthenticated, adminToken, backendStatus.online, backendStatus.dbConnected]);

  const applyPaidOrderResult = useCallback((targetOrderNumber, res) => {
    setCart([]);
    setCouponApplied(false);
    setCoupon('');
    setLastOrder((curr) => (curr && curr.orderNumber === targetOrderNumber
      ? {
        ...curr,
        ...(res.order || {}),
        paymentStatus: 'Paid',
        status: res.status || res.order?.status || 'Confirmed',
        paidAt: res.paidAt || res.order?.paidAt,
        khqrHash: res.khqrHash || res.order?.khqrHash,
        payerAccountId: res.payerAccountId || res.order?.payerAccountId,
      }
      : curr));
    if (authToken && backendStatus.dbConnected) {
      api.getMyOrders(authToken).then((r) => setMyOrders(r.orders || [])).catch(() => {});
    }
    refreshBackendData();
  }, [authToken, backendStatus.dbConnected, refreshBackendData]);

  // Auto-generate dynamic Bakong KHQR for unpaid non-COD orders on confirmation page
  useEffect(() => {
    if (
      page !== 'confirmation'
      || !lastOrder?.orderNumber
      || lastOrder.paymentMethod === 'COD'
      || lastOrder.paymentStatus === 'Paid'
      || !backendStatus.dbConnected
      || khqrSession?.orderNumber === lastOrder.orderNumber
    ) {
      return undefined;
    }
    let active = true;
    api.generateKhqr({ orderNumber: lastOrder.orderNumber })
      .then((res) => {
        if (!active) return;
        setKhqrSession(res);
        setKhqrTokenError('');
        if (res.expiresAt) {
          setKhqrSecondsLeft(calcRemainingSeconds(res.expiresAt));
        }
        if (res.paid) {
          setLastOrder((curr) => (curr && curr.orderNumber === lastOrder.orderNumber
            ? { ...curr, paymentStatus: 'Paid', status: res.status || 'Confirmed', paidAt: res.paidAt, khqrHash: res.khqrHash }
            : curr));
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [page, lastOrder, backendStatus.dbConnected, khqrSession?.orderNumber]);

  // Live KHQR countdown clock (1s tick)
  useEffect(() => {
    if (page !== 'confirmation' || !khqrSession?.expiresAt || lastOrder?.paymentStatus === 'Paid') {
      return undefined;
    }
    const targetMs = new Date(khqrSession.expiresAt).getTime();
    const timer = window.setInterval(() => {
      setKhqrSecondsLeft(Math.max(0, Math.floor((targetMs - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [page, khqrSession?.expiresAt, lastOrder?.paymentStatus]);

  // Auto-poll Bakong Open API check_transaction_by_md5 with adaptive backoff & visibility pause
  useEffect(() => {
    if (
      page !== 'confirmation'
      || !lastOrder?.orderNumber
      || lastOrder.paymentMethod === 'COD'
      || lastOrder.paymentStatus === 'Paid'
      || !backendStatus.dbConnected
      || !khqrSession?.configured
      || !khqrSession?.autoVerifyEnabled
      || khqrTokenError
    ) {
      return undefined;
    }
    const expMs = khqrSession.expiresAt ? new Date(khqrSession.expiresAt).getTime() : 0;
    if (expMs && Date.now() >= expMs) return undefined;

    let active = true;
    const startedAt = Date.now();
    let timerId = null;
    let inFlight = false;

    const getAdaptiveDelay = () => {
      const elapsedSec = (Date.now() - startedAt) / 1000;
      if (elapsedSec < 60) return 5000;
      if (elapsedSec < 180) return 10000;
      return 20000;
    };

    const scheduleNext = (delayMs) => {
      if (!active) return;
      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        if (!active || document.visibilityState === 'hidden') return;
        runCheck();
      }, delayMs);
    };

    const runCheck = async () => {
      if (!active || inFlight || document.visibilityState === 'hidden') return;
      if (expMs && Date.now() >= expMs) return;
      inFlight = true;
      try {
        const checkRes = await api.checkKhqrStatus({ orderNumber: lastOrder.orderNumber });
        if (!active) return;
        if (checkRes.rateLimited) {
          setKhqrTokenError('rate_limited');
          return;
        }
        if (checkRes.tokenInvalid || checkRes.tokenError) {
          setKhqrTokenError('unavailable');
          return;
        }
        if (checkRes.paid) {
          applyPaidOrderResult(lastOrder.orderNumber, checkRes);
          setNotice(lang === 'km'
            ? `បានទូទាត់ប្រាក់រួចរាល់! (#${lastOrder.orderNumber})`
            : `Payment successful! (#${lastOrder.orderNumber})`);
          return;
        }
      } catch {
        // retry on next scheduled tick
      } finally {
        inFlight = false;
      }
      scheduleNext(getAdaptiveDelay());
    };

    const handleVisibility = () => {
      if (active && document.visibilityState === 'visible') {
        scheduleNext(600);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    scheduleNext(4500);

    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (timerId) window.clearTimeout(timerId);
    };
  }, [page, lastOrder, backendStatus.dbConnected, khqrSession, khqrTokenError, lang, applyPaidOrderResult]);

  useEffect(() => {
    const handleRouteChange = () => {
      if (isAdminRoute()) {
        setPage(readSaved('localbrand-admin-token', '') ? 'admin' : 'admin-login');
      } else {
        setPage((curr) => (curr === 'admin' || curr === 'admin-login') ? 'home' : curr);
      }
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('localbrand-lang', lang);
    } catch (e) {
      console.error(e);
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('localbrand-theme', theme);
    } catch (e) {
      console.error(e);
    }
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('localbrand-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('localbrand-wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProduct]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const validWishlistCount = products.filter((p) => wishlist.includes(p.id)).length;
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const discount = couponApplied ? subtotal * 0.1 : 0;

  const isPhnomPenh = selectedProvince.includes('Phnom Penh');
  const baseShippingFee = isPhnomPenh ? 0 : (shippingCarrier === 'VET' ? 2.00 : 2.50);
  const shippingFee = isPhnomPenh || (subtotal - discount) >= 50 ? 0 : baseShippingFee;
  const grandTotal = Math.max(0, subtotal - discount) + (cart.length ? shippingFee : 0);
  const isCustomerAuthenticated = Boolean(signedInEmail && (!backendStatus.dbConnected || authToken));

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchCategory = category === 'All' || product.category === category;
      const searchTerms = `${product.name} ${product.nameKm} ${product.category} ${product.categoryKm} ${product.color} ${product.colorKm}`.toLowerCase();
      const matchSearch = searchTerms.includes(search.toLowerCase());
      return matchCategory && matchSearch;
    });
    if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
    if (sort === 'newest') filtered.sort((a, b) => Number(b.tag === 'New') - Number(a.tag === 'New'));
    return filtered;
  }, [products, category, search, sort]);

  const basePath = (import.meta.env.BASE_URL || '/localbrand/').replace(/\/+$/, '');

  const go = (nextPage) => {
    setPage(nextPage);
    setMobileMenuOpen(false);
    setAdminMobileOpen(false);
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof window !== 'undefined') {
      const wantsAdmin = nextPage === 'admin' || nextPage === 'admin-login';
      const targetUrl = wantsAdmin ? `${basePath}/admin` : `${basePath}/`;
      const currentClean = window.location.pathname.replace(/\/+$/, '');
      const targetClean = targetUrl.replace(/\/+$/, '');
      if (currentClean !== targetClean || (!wantsAdmin && window.location.hash === '#/admin')) {
        window.history.pushState({ page: nextPage }, '', targetUrl);
      }
    }
  };

  const addToCart = (product, quantity = 1, size = '') => {
    const liveProduct = products.find((p) => p.id === product.id) || product;
    const maxStock = Math.max(0, Number(liveProduct?.stock ?? 0));
    if (maxStock <= 0) {
      setNotice(lang === 'km' ? 'ទំនិញនេះអស់ពីស្តុកហើយ' : 'This item is currently out of stock');
      return;
    }

    const existingQty = cart.find((item) => item.id === product.id)?.quantity || 0;
    if (existingQty >= maxStock) {
      setNotice(lang === 'km'
        ? `មានស្តុកត្រឹមតែ ${maxStock} មុខប៉ុណ្ណោះ`
        : `Only ${maxStock} left in stock for ${product.name}`);
      return;
    }

    const clampedNotice = existingQty + quantity > maxStock;
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) => (item.id === product.id
          ? {
            ...item,
            quantity: Math.min(maxStock, item.quantity + quantity),
            selectedSize: size || item.selectedSize,
          }
          : item))
        : [...current, { ...liveProduct, quantity: Math.min(maxStock, quantity), ...(size ? { selectedSize: size } : {}) }];
    });
    setNotice(clampedNotice
      ? (lang === 'km' ? `បានបន្ថែមដល់ស្តុកអតិបរមា (${maxStock})` : `Maximum available quantity (${maxStock}) added to your bag`)
      : (lang === 'km' ? `${product.nameKm || product.name} បានបញ្ចូលទៅកន្ត្រក` : `${product.name} added to your bag`));
  };

  const updateQuantity = (id, change) => {
    const liveProduct = products.find((p) => p.id === id);
    const maxStock = liveProduct ? Math.max(0, Number(liveProduct.stock ?? 0)) : null;
    if (change > 0 && maxStock !== null) {
      const existing = cart.find((item) => item.id === id);
      if (existing && existing.quantity >= maxStock) {
        setNotice(lang === 'km'
          ? `មានស្តុកត្រឹមតែ ${maxStock} មុខប៉ុណ្ណោះ`
          : `Maximum ${maxStock} available in stock`);
        return;
      }
    }

    setCart((current) => current
      .map((item) => {
        if (item.id !== id) return item;
        const rawNext = item.quantity + change;
        const nextQty = maxStock !== null && change > 0 ? Math.min(maxStock, rawNext) : rawNext;
        return { ...item, quantity: nextQty };
      })
      .filter((item) => item.quantity > 0));
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.includes(product.id);
    setWishlist((current) => exists ? current.filter((id) => id !== product.id) : [...current, product.id]);
    setNotice(exists
      ? (lang === 'km' ? 'បានដកចេញពីបញ្ជីចង់បាន' : 'Removed from wishlist')
      : (lang === 'km' ? 'បានរក្សាទុកក្នុងបញ្ជីចង់បាន' : 'Added to wishlist'));
  };

  const getProductSizes = (prod) => {
    if (!prod) return ['Standard'];
    if (prod.category === 'Clothing') return ['XS', 'S', 'M', 'L', 'XL'];
    if (prod.category === 'Shoes') return ['38', '39', '40', '41', '42'];
    return ['Standard'];
  };

  const showProduct = (product) => {
    setDetailQuantity(1);
    const sizes = getProductSizes(product);
    setDetailSize(sizes.includes('M') ? 'M' : sizes[0]);
    setSelectedProduct(product);
  };

  const startCheckout = () => {
    if (!cart.length) return;
    if (!isCustomerAuthenticated) {
      setRedirectAfterAuth('checkout');
      setAuthMode('Login');
      setNotice(lang === 'km' ? 'សូមចូលគណនី ឬបង្កើតគណនីជាមុនសិន ដើម្បីទិញទំនិញ!' : 'Please sign in or register first to buy.');
      go('auth');
      return;
    }
    go('checkout');
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    if (!cart.length || submittingOrder) return;
    if (!isCustomerAuthenticated) {
      setRedirectAfterAuth('checkout');
      setAuthMode('Login');
      setNotice(lang === 'km' ? 'សូមចូលគណនីជាមុនសិន ដើម្បីបញ្ជាទិញ!' : 'Please sign in first to complete your purchase.');
      go('auth');
      return;
    }

    const chosenMethod = paymentMethod === 'COD' ? 'COD' : 'KHQR';
    const payload = {
      items: cart.map((item) => ({ id: item.id, quantity: item.quantity, selectedSize: item.selectedSize || '' })),
      couponCode: couponApplied ? 'WELCOME10' : '',
      shippingCarrier,
      paymentMethod: chosenMethod,
      customerName: customerName || (lang === 'km' ? 'អតិថិជន' : 'Customer'),
      customerPhone: customerPhone || '012 345 678',
      selectedProvince,
      customerDistrict: customerDistrict || 'Khan/District',
      customerAddress: customerAddress || 'Address',
      customerNote,
    };

    setSubmittingOrder(true);
    try {
      if (backendStatus.online && backendStatus.dbConnected) {
        const res = await api.createOrder(payload, authToken);
        const savedOrder = res.order;
        setOrderNumber(savedOrder.orderNumber);
        setLastOrder(savedOrder);
        setKhqrSession(res.khqr || null);
        setKhqrTokenError('');
        setKhqrSecondsLeft(res.khqr?.expiresAt ? calcRemainingSeconds(res.khqr.expiresAt) : null);
        if (chosenMethod === 'COD') {
          setCart([]);
          setCouponApplied(false);
          setCoupon('');
          if (authToken) {
            api.getMyOrders(authToken).then((r) => setMyOrders(r.orders || [])).catch(() => {});
          }
          refreshBackendData();
        }
        go('confirmation');
        return;
      }
      throw Object.assign(new Error('Offline fallback'), { isNetworkError: true });
    } catch (error) {
      if (!error.isNetworkError && error.status !== 503) {
        if (error.status === 401) {
          setAuthToken('');
          setSignedInEmail('');
          localStorage.removeItem('localbrand-token');
          localStorage.removeItem('localbrand-session');
          setRedirectAfterAuth('checkout');
          setNotice(lang === 'km' ? 'សូមចូលគណនីម្តងទៀត ដើម្បីបញ្ជាទិញ!' : 'Please sign in again to place your order.');
          go('auth');
          return;
        }
        setNotice(error.message);
        return;
      }
      // Offline / Unconfigured DB graceful fallback
      const prefix = shippingCarrier === 'VET' ? 'VET' : 'JT';
      const newOrderNum = `${prefix}-KH${Math.floor(100000 + Math.random() * 900000)}`;
      const fallbackOrder = {
        orderNumber: newOrderNum,
        items: [...cart],
        total: grandTotal,
        subtotal: subtotal - discount,
        shippingFee,
        shippingCarrier,
        paymentMethod: chosenMethod,
        paymentStatus: 'Pending',
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        selectedProvince,
        customerDistrict: payload.customerDistrict,
        customerAddress: payload.customerAddress,
        customerNote,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      };
      setOrderNumber(newOrderNum);
      setLastOrder(fallbackOrder);
      if (chosenMethod === 'COD') {
        setCart([]);
        setCouponApplied(false);
        setCoupon('');
      }
      if (error.status === 503) {
        setNotice(lang === 'km'
          ? 'ការបញ្ជាទិញរក្សាទុកបណ្តោះអាសន្ន — សូមបញ្ចូល MongoDB password ក្នុង backend/.env'
          : 'Order saved locally — configure MongoDB password in backend/.env to persist to Atlas');
      }
      go('confirmation');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const applyCoupon = (event) => {
    event.preventDefault();
    if (coupon.trim().toUpperCase() === 'WELCOME10') {
      setCouponApplied(true);
      setNotice(lang === 'km' ? 'សូមស្វាគមន៍! លោកអ្នកទទួលបានការបញ្ចុះតម្លៃ 10%' : 'Welcome! 10% discount applied');
    } else {
      setCouponApplied(false);
      setNotice(lang === 'km' ? 'កូដមិនត្រឹមត្រូវ។ សាកល្បង WELCOME10' : 'Invalid coupon. Try WELCOME10');
    }
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase();
    const password = String(form.get('password') || '');

    try {
      if (authMode === 'Forgot password') {
        setNotice(lang === 'km' ? 'ការប្តូរពាក្យសម្ងាត់ត្រូវបានរក្សាទុកជា demo។' : 'Password reset is a demo action.');
        return;
      }

      if (authMode === 'Register' && password !== form.get('confirmPassword')) {
        setNotice(lang === 'km' ? 'ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ។' : 'Your passwords do not match.');
        return;
      }

      if (backendStatus.online && backendStatus.dbConnected) {
        const res = authMode === 'Register'
          ? await api.register({ email, password })
          : await api.login({ email, password });

        localStorage.setItem('localbrand-token', JSON.stringify(res.token));
        localStorage.setItem('localbrand-session', JSON.stringify(res.user.email));
        setAuthToken(res.token);
        setSignedInEmail(res.user.email);
        setAccountSection('Profile');
        setNotice(authMode === 'Register'
          ? (lang === 'km' ? 'បង្កើតគណនីក្នុង MongoDB បានជោគជ័យ!' : 'Account created in MongoDB!')
          : (lang === 'km' ? 'ចូលប្រើប្រាស់បានជោគជ័យ' : 'Signed in successfully'));
        if (redirectAfterAuth === 'checkout' && cart.length) {
          setRedirectAfterAuth('');
          go('checkout');
        } else {
          go('account');
        }
        return;
      }

      // Fallback local browser demo auth if backend or DB not connected yet
      const accounts = getAccounts();
      if (!Array.isArray(accounts)) throw new Error('Saved account data is invalid.');
      if (authMode === 'Register') {
        if (accounts.some((account) => account.email === email)) {
          setNotice(lang === 'km' ? 'អ៊ីមែលនេះមានគណនីរួចហើយ។' : 'An account with this email already exists.');
          return;
        }
        const saltBytes = crypto.getRandomValues(new Uint8Array(16));
        const salt = Array.from(saltBytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
        const passwordHash = await hashPassword(password, salt);
        localStorage.setItem('localbrand-accounts', JSON.stringify([...accounts, { email, salt, passwordHash }]));
        localStorage.setItem('localbrand-session', JSON.stringify(email));
        setSignedInEmail(email);
        setAccountSection('Profile');
        setNotice(lang === 'km' ? 'បង្កើតគណនីបានជោគជ័យ!' : 'Account created successfully!');
        if (redirectAfterAuth === 'checkout' && cart.length) {
          setRedirectAfterAuth('');
          go('checkout');
        } else {
          go('account');
        }
        return;
      }
      const account = accounts.find((savedAccount) => savedAccount.email === email);
      if (!account) {
        setNotice(lang === 'km' ? 'រកមិនឃើញគណនីនេះទេ។ សូមចុះឈ្មោះគណនីថ្មី។' : 'No account found. Please register.');
        return;
      }
      const passwordHash = await hashPassword(password, account.salt);
      if (passwordHash !== account.passwordHash) {
        setNotice(lang === 'km' ? 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។' : 'Incorrect password.');
        return;
      }
      localStorage.setItem('localbrand-session', JSON.stringify(email));
      setSignedInEmail(email);
      setAccountSection('Profile');
      setNotice(lang === 'km' ? 'ចូលប្រើប្រាស់បានជោគជ័យ' : 'You are now signed in');
      if (redirectAfterAuth === 'checkout' && cart.length) {
        setRedirectAfterAuth('');
        go('checkout');
      } else {
        go('account');
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Error processing authentication.');
    }
  };

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setAdminLoginError('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');

    try {
      const res = await api.adminLogin({ email, password });
      localStorage.setItem('localbrand-admin-token', JSON.stringify(res.token));
      setAdminToken(res.token);
      setAdminAuthenticated(true);
      setBackendStatus((prev) => ({ ...prev, online: true }));
      await Promise.all([
        refreshBackendData(),
        refreshAdminOverview(res.token),
      ]);
      setNotice(lang === 'km' ? 'ចូលប្រព័ន្ធគ្រប់គ្រងជោគជ័យ' : 'Signed in to Studio Admin');
      go('admin');
    } catch (error) {
      if (error.isNetworkError && error.status === 0) {
        setAdminAuthenticated(true);
        go('admin');
        return;
      }
      const msg = error.message || 'Invalid admin credentials';
      setAdminLoginError(msg);
      setNotice(msg);
    }
  };

  const handleOrderTrack = async (event) => {
    event.preventDefault();
    const cleaned = orderNumber.replace(/^#/, '').trim();
    if (!cleaned) {
      setNotice(lang === 'km' ? 'សូមបញ្ចូលលេខកូដកុម្ម៉ង់' : 'Please enter an order number.');
      return;
    }

    if (backendStatus.online && backendStatus.dbConnected) {
      try {
        const res = await api.trackOrder(cleaned);
        setTrackingResult(res.tracking);
        setNotice(lang === 'km' ? `រកឃើញការកុម្ម៉ង់ #${res.tracking.orderNumber}` : `Found order #${res.tracking.orderNumber}`);
        return;
      } catch (error) {
        setTrackingResult(null);
        setNotice(error.message);
        return;
      }
    }

    if (lastOrder && lastOrder.orderNumber.toUpperCase() === cleaned.toUpperCase()) {
      setTrackingResult({
        orderNumber: lastOrder.orderNumber,
        status: 'Processing',
        paymentMethod: lastOrder.paymentMethod,
        paymentStatus: 'Pending',
        shippingCarrier: lastOrder.shippingCarrier,
        selectedProvince: lastOrder.selectedProvince,
        customerDistrict: lastOrder.customerDistrict,
        total: lastOrder.total,
        totalKhr: Math.round(lastOrder.total * 4100),
      });
    } else {
      setTrackingResult(null);
      setNotice(lang === 'km' ? `ទំនិញ #${cleaned} កំពុងដំណើរការដឹកជញ្ជូន!` : `Order #${cleaned} status checked.`);
    }
  };

  const handleNewsletterSubscribe = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.querySelector('input');
    const contact = input?.value?.trim() || '';
    if (!contact) return;
    try {
      await api.subscribeNewsletter({ contact, lang });
    } catch {
      // Fallback handled seamlessly
    }
    form.reset();
    setNotice(lang === 'km' ? 'អ្នកបានចុះឈ្មោះជោគជ័យ។ អរគុណ!' : 'Subscribed successfully. Thank you!');
  };

  const handleAdminAuthError = (error) => {
    if (error.status === 401 || error.status === 403) {
      localStorage.removeItem('localbrand-admin-token');
      setAdminToken('');
      setAdminAuthenticated(false);
      setAdminLoginError(lang === 'km' ? 'សូមចូល Admin ម្តងទៀត ដើម្បីប្រើប្រាស់មុខងារនេះ។' : 'Please sign in as Admin to continue.');
      setNotice(lang === 'km' ? 'សូមចូល Admin ម្តងទៀត!' : 'Please sign in as Admin again.');
      go('admin-login');
      return true;
    }
    return false;
  };

  const openProductEditor = (prod = null) => {
    setEditingProduct(prod);
    setProductFormImage(prod?.image || 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85');
    setAdminProductModal(true);
  };

  const handleManualAdminRefresh = async () => {
    if (adminRefreshing) return;
    setAdminRefreshing(true);
    try {
      await Promise.all([refreshBackendData(), refreshAdminOverview()]);
      setNotice(lang === 'km' ? 'បានផ្ទុកទិន្នន័យថ្មីពី MongoDB!' : 'Synced latest data from MongoDB!');
    } finally {
      setAdminRefreshing(false);
    }
  };

  const handleMediaFileUpload = async (file, targetKey) => {
    if (!file) return;
    setUploadingMediaKey(targetKey);
    try {
      const compressed = await compressImageFile(file);
      if (targetKey === 'product') {
        setProductFormImage(compressed);
      } else if (targetKey === 'heroImage') {
        setCmsDraft((curr) => ({ ...curr, heroImage: compressed }));
      } else if (targetKey === 'storyImage') {
        setCmsDraft((curr) => ({ ...curr, storyImage: compressed }));
      } else if (targetKey.startsWith('category-')) {
        const catKey = targetKey.replace('category-', '');
        setCmsDraft((curr) => ({
          ...curr,
          categoryImages: { ...curr.categoryImages, [catKey]: compressed },
        }));
      }
      setNotice(lang === 'km' ? 'បានជ្រើសរូបភាពរួចរាល់ — សូមចុចរក្សាទុក!' : 'Photo ready — click Save to apply!');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setUploadingMediaKey('');
    }
  };

  const handleSaveCmsMedia = async (overrideDraft) => {
    if (savingCms) return;
    const candidate = overrideDraft || cmsDraft;
    const normalized = normalizeCmsClient(candidate);
    setSavingCms(true);
    try {
      if (backendStatus.dbConnected && adminToken) {
        const res = await api.updateCmsMedia(normalized, adminToken);
        const saved = normalizeCmsClient(res.cms || normalized);
        setCmsMedia(saved);
        setCmsDraft(saved);
        try {
          localStorage.setItem('localbrand-cms-media', JSON.stringify(saved));
        } catch {
          // ignore quota overflow
        }
        setNotice(lang === 'km' ? 'បានរក្សាទុករូបភាពហាងទៅ MongoDB ជោគជ័យ!' : 'Storefront images saved to MongoDB!');
      } else {
        setCmsMedia(normalized);
        setCmsDraft(normalized);
        localStorage.setItem('localbrand-cms-media', JSON.stringify(normalized));
        setNotice(lang === 'km' ? 'បានរក្សាទុករូបភាពក្នុង Browser Preview!' : 'Storefront images saved to local preview!');
      }
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    } finally {
      setSavingCms(false);
    }
  };

  const requestOrderKhqr = async (ordNum, { currency, regenerate = false } = {}) => {
    if (!ordNum || khqrLoading) return;
    setKhqrLoading(true);
    setKhqrTokenError('');
    try {
      const res = await api.generateKhqr({
        orderNumber: ordNum,
        ...(currency ? { currency } : {}),
        regenerate,
      });
      setKhqrSession(res);
      if (res.expiresAt) {
        setKhqrSecondsLeft(calcRemainingSeconds(res.expiresAt));
      }
      if (res.paid) {
        setLastOrder((curr) => (curr && curr.orderNumber === ordNum
          ? { ...curr, paymentStatus: 'Paid', status: res.status || 'Confirmed', paidAt: res.paidAt, khqrHash: res.khqrHash }
          : curr));
      }
    } catch (error) {
      setNotice(error.message);
    } finally {
      setKhqrLoading(false);
    }
  };

  const verifyKhqrNow = async (ordNum) => {
    if (!ordNum || khqrChecking) return;
    setKhqrChecking(true);
    try {
      const res = await api.checkKhqrStatus({ orderNumber: ordNum });
      if (res.rateLimited) {
        setKhqrTokenError('rate_limited');
        setNotice(lang === 'km'
          ? 'Bakong API ដល់កម្រិតប្រចាំថ្ងៃ (100/ថ្ងៃ) — សូមផ្ញើវិក្កយបត្រមក Telegram ដើម្បី Admin បញ្ជាក់!'
          : 'Bakong daily API check limit (100/day) reached — please send your slip via Telegram.');
        return;
      }
      if (res.tokenInvalid || res.tokenError) {
        setKhqrTokenError('unavailable');
        setNotice(lang === 'km'
          ? 'ប្រព័ន្ធពិនិត្យស្វ័យប្រវត្តិកំពុងផ្អាក — សូមផ្ញើវិក្កយបត្រមក Telegram ឬរង់ចាំ Admin ពិនិត្យ!'
          : 'Auto-check is temporarily unavailable — send slip to Telegram after paying.');
        return;
      }
      if (res.paid) {
        applyPaidOrderResult(ordNum, res);
        setNotice(lang === 'km' ? 'បានបញ្ជាក់ការទូទាត់ Bakong KHQR រួចរាល់!' : 'Bakong KHQR payment confirmed!');
      } else {
        setNotice(res.message || res.responseMessage || (lang === 'km' ? 'មិនទាន់ឃើញការទូទាត់ប្រាក់នៅឡើយទេ — សូមស្កេនរួចសាកល្បងម្តងទៀត' : 'Payment not received yet — scan QR and check again.'));
      }
    } catch (error) {
      setNotice(error.message);
    } finally {
      setKhqrChecking(false);
    }
  };

  const handleCancelKhqrPayment = async () => {
    const code = lastOrder?.orderNumber;
    if (code && backendStatus.online && backendStatus.dbConnected && authToken) {
      try {
        await api.cancelKhqrOrder({ orderNumber: code }, authToken);
        refreshBackendData();
      } catch {
        // return to checkout gracefully even if already cleaned up
      }
    }
    setKhqrSession(null);
    setKhqrTokenError('');
    setKhqrSecondsLeft(null);
    setLastOrder(null);
    setNotice(lang === 'km' ? 'បានត្រឡប់ទៅ Checkout — កន្ត្រកទំនិញរបស់អ្នកនៅដដែល' : 'Returned to checkout with your bag intact');
    go('checkout');
  };

  const handleDownloadKhqr = (dataUrl, orderCode) => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `Bakong-KHQR-${orderCode || 'Order'}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setNotice(lang === 'km' ? 'បានទាញយករូបភាព Bakong KHQR!' : 'Downloaded Bakong KHQR PNG!');
  };

  const handleSaveBakongConfig = async (event, { clearToken = false } = {}) => {
    if (event) event.preventDefault();
    if (savingBakong) return;
    setSavingBakong(true);
    try {
      const res = await api.saveAdminBakongConfig({ ...bakongDraft, clearToken }, adminToken);
      if (res.bakongConfig) {
        setBakongDraft((curr) => ({ ...curr, ...res.bakongConfig, apiToken: '' }));
        setKhqrPublicStatus({
          configured: res.bakongConfig.configured,
          autoVerifyEnabled: res.bakongConfig.autoVerifyReady,
          currency: res.bakongConfig.currency,
          merchantName: res.bakongConfig.merchantName,
        });
      }
      if (res.testPreview) {
        setBakongTestQr(res.testPreview);
      } else {
        setBakongTestQr(null);
      }
      await refreshAdminOverview();
      setNotice(lang === 'km' ? 'បានរក្សាទុក និងតេស្ត Bakong KHQR ជោគជ័យ!' : 'Saved & tested Bakong KHQR settings!');
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    } finally {
      setSavingBakong(false);
    }
  };

  const handleRenewBakongToken = async () => {
    if (renewingBakong) return;
    setRenewingBakong(true);
    try {
      const res = await api.renewAdminBakongToken({
        developerEmail: bakongDraft.developerEmail,
        apiUrl: bakongDraft.apiUrl,
      }, adminToken);
      if (res.bakongConfig) {
        setBakongDraft((curr) => ({ ...curr, ...res.bakongConfig, apiToken: '' }));
        setKhqrPublicStatus({
          configured: res.bakongConfig.configured,
          autoVerifyEnabled: res.bakongConfig.autoVerifyReady,
          currency: res.bakongConfig.currency,
          merchantName: res.bakongConfig.merchantName,
        });
      }
      await refreshAdminOverview();
      setNotice(lang === 'km' ? 'បានបន្តសុពលភាព Bakong Token ថ្មីជោគជ័យ!' : 'Renewed Bakong API token successfully!');
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    } finally {
      setRenewingBakong(false);
    }
  };

  const handleSaveTelegramConfig = async (event, { clearToken = false } = {}) => {
    if (event) event.preventDefault();
    if (savingTelegram) return;
    setSavingTelegram(true);
    setTelegramFeedback(null);
    try {
      const res = await api.saveAdminTelegramConfig({ ...telegramDraft, clearToken }, adminToken);
      if (res.telegramConfig) {
        setTelegramDraft((curr) => ({ ...curr, ...res.telegramConfig, botToken: '' }));
      }
      await refreshAdminOverview();
      const msg = clearToken
        ? (lang === 'km' ? 'បានលុប Telegram Bot Token!' : 'Cleared Telegram Bot Token.')
        : (lang === 'km' ? 'បានរក្សាទុកការកំណត់ Telegram Bot ជោគជ័យ!' : 'Saved Telegram Bot notification settings!');
      setTelegramFeedback({ type: 'ok', text: msg });
      setNotice(msg);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setTelegramFeedback({ type: 'warn', text: error.message });
        setNotice(error.message);
      }
    } finally {
      setSavingTelegram(false);
    }
  };

  const handleTestTelegramConfig = async () => {
    if (testingTelegram) return;
    setTestingTelegram(true);
    setTelegramFeedback(null);
    try {
      const res = await api.testAdminTelegramConfig({
        botToken: telegramDraft.botToken,
        chatId: telegramDraft.chatId,
      }, adminToken);
      const msg = lang === 'km'
        ? `បានផ្ញើសារតេស្តទៅ Telegram (${res.sentToCount || 1} Chat) ជោគជ័យ! សូមពិនិត្យ Telegram របស់អ្នក។`
        : `Sent test notification to Telegram (${res.sentToCount || 1} chat)! Check your Telegram now.`;
      setTelegramFeedback({ type: 'ok', text: msg });
      setNotice(msg);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setTelegramFeedback({ type: 'warn', text: error.message });
        setNotice(error.message);
      }
    } finally {
      setTestingTelegram(false);
    }
  };

  const handleDetectTelegramChat = async () => {
    if (detectingTelegramChat) return;
    setDetectingTelegramChat(true);
    setTelegramFeedback(null);
    try {
      const res = await api.detectAdminTelegramChats({ botToken: telegramDraft.botToken }, adminToken);
      const chats = res.chats || [];
      const botHandle = res.botUsername ? `@${res.botUsername}` : '';
      if (chats.length === 0) {
        const msg = lang === 'km'
          ? `រកមិនទាន់ឃើញសារថ្មីទៅកាន់ ${botHandle || 'Bot នេះ'} ទេ! សូមបើក ${botHandle ? `https://t.me/${res.botUsername}` : 'Bot របស់អ្នក'} លើ Telegram ហើយផ្ញើ "Hi" (ឬយកលេខ ID ពី @userinfobot)។`
          : `No recent messages found for ${botHandle || 'this bot'}! Open ${botHandle ? `https://t.me/${res.botUsername}` : 'your bot'} on Telegram, press Start or send "Hi", then click Detect again (or copy your numeric ID from @userinfobot).`;
        setTelegramFeedback({ type: 'warn', text: msg, botUsername: res.botUsername || '' });
        setNotice(msg);
      } else {
        const primary = chats[chats.length - 1];
        setTelegramDraft((c) => ({ ...c, chatId: primary.id, enabled: true }));
        const msg = lang === 'km'
          ? `រកឃើញ Chat ID ៖ ${primary.id} (${primary.label})! សូមចុច "រក្សាទុក Telegram Settings" រួច "សាកល្បងផ្ញើសារ"។`
          : `Detected Chat ID: ${primary.id} (${primary.label})! Click Save Telegram Settings, then Send Test Alert.`;
        setTelegramFeedback({ type: 'ok', text: msg, botUsername: res.botUsername || '' });
        setNotice(msg);
      }
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setTelegramFeedback({ type: 'warn', text: error.message });
        setNotice(error.message);
      }
    } finally {
      setDetectingTelegramChat(false);
    }
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
    if (savingProduct) return;
    const form = new FormData(event.currentTarget);
    const oldPriceVal = form.get('oldPrice');
    const payload = {
      name: String(form.get('name') || ''),
      nameKm: String(form.get('nameKm') || ''),
      category: String(form.get('category') || 'Bags'),
      price: Number(form.get('price') || 0),
      oldPrice: oldPriceVal ? Number(oldPriceVal) : '',
      stock: Number(form.get('stock') || 0),
      color: String(form.get('color') || 'Classic'),
      tag: String(form.get('tag') || 'New'),
      image: String(form.get('image') || ''),
      description: String(form.get('description') || ''),
      descriptionKm: String(form.get('descriptionKm') || ''),
    };

    setSavingProduct(true);
    try {
      if (editingProduct) {
        await api.updateAdminProduct(editingProduct.id, payload, adminToken);
        setNotice(lang === 'km' ? `បានកែសម្រួល ${payload.name} ជោគជ័យ!` : `Updated ${payload.name} in MongoDB!`);
      } else {
        await api.createAdminProduct(payload, adminToken);
        setNotice(lang === 'km' ? 'បានបន្ថែមទំនិញថ្មីទៅក្នុង MongoDB!' : 'New product saved to MongoDB!');
      }
      setAdminProductModal(false);
      setEditingProduct(null);
      await Promise.all([refreshBackendData(), refreshAdminOverview()]);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickStockAdjust = async (product, delta) => {
    const nextStock = Math.max(0, (Number(product.stock) || 0) + delta);
    try {
      await api.updateAdminProduct(product.id, { stock: nextStock }, adminToken);
      setProducts((curr) => curr.map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p)));
      setAdminOverview((curr) => (curr ? {
        ...curr,
        products: (curr.products || []).map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p)),
      } : curr));
      setNotice(lang === 'km' ? `${product.name}: ស្តុក ${nextStock}` : `${product.name}: stock ${nextStock}`);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const handleUpdateOrderStatus = async (orderCode, patch) => {
    try {
      const res = await api.updateOrderStatus(orderCode, patch, adminToken);
      if (selectedAdminOrder && selectedAdminOrder.orderNumber === orderCode && res.order) {
        setSelectedAdminOrder(res.order);
      }
      await refreshAdminOverview();
      setNotice(lang === 'km' ? `បានកែប្រែស្ថានភាព #${orderCode}` : `Updated order #${orderCode}`);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const handleDeleteOrder = async (orderCode) => {
    try {
      await api.deleteAdminOrder(orderCode, adminToken);
      setConfirmDeleteOrder(null);
      if (selectedAdminOrder?.orderNumber === orderCode) setSelectedAdminOrder(null);
      await refreshAdminOverview();
      setNotice(lang === 'km' ? `បានលុបការកុម្ម៉ង់ #${orderCode}` : `Deleted order #${orderCode}`);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const handleConfirmAdminSession = async (orderCode) => {
    try {
      await api.confirmAdminSession(orderCode, {}, adminToken);
      await Promise.all([refreshBackendData(), refreshAdminOverview()]);
      setNotice(lang === 'km' ? `បានបញ្ជាក់ការបង់ប្រាក់ #${orderCode} រួចរាល់!` : `Confirmed payment for #${orderCode}!`);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const handleDismissAdminSession = async (orderCode) => {
    try {
      await api.deleteAdminSession(orderCode, adminToken);
      await refreshAdminOverview();
      setNotice(lang === 'km' ? `បានលុប Session #${orderCode}` : `Dismissed session #${orderCode}`);
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await api.deleteAdminProduct(productId, adminToken);
      setConfirmDeleteProdId(null);
      setProducts((current) => current.filter((p) => p.id !== productId));
      setAdminOverview((current) => (current ? {
        ...current,
        products: (current.products || []).filter((p) => p.id !== productId),
      } : current));
      await Promise.all([refreshBackendData(), refreshAdminOverview()]);
      setNotice(lang === 'km' ? 'បានលុបទំនិញពី MongoDB ជោគជ័យ!' : 'Product deleted from MongoDB!');
    } catch (error) {
      if (!handleAdminAuthError(error)) {
        setNotice(error.message);
      }
    }
  };

  const copyTextToClipboard = async (text, toastMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(toastMsg || (lang === 'km' ? 'បានចម្លងរួចរាល់!' : 'Copied to clipboard!'));
    } catch {
      setNotice(lang === 'km' ? 'មិនអាចចម្លងស្វ័យប្រវត្តិទេ' : 'Copy failed');
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('localbrand-session');
      localStorage.removeItem('localbrand-token');
      setAuthToken('');
      setSignedInEmail('');
      setMyOrders([]);
      setAccountSection('Profile');
      setNotice(lang === 'km' ? 'បានចាកចេញពីគណនី' : 'Signed out');
      go('home');
    } catch (error) {
      console.error('Could not sign out.', error);
    }
  };

  const openShop = (selectedCategory = 'All') => {
    setCategory(selectedCategory);
    setSearch('');
    go('shop');
  };

  const KhqrCard = ({ amount, orderId }) => {
    const activeOrderId = orderId || lastOrder?.orderNumber || '';
    const session = khqrSession && khqrSession.orderNumber === activeOrderId ? khqrSession : null;
    const mins = khqrSecondsLeft != null ? String(Math.floor(khqrSecondsLeft / 60)).padStart(2, '0') : '';
    const secs = khqrSecondsLeft != null ? String(khqrSecondsLeft % 60).padStart(2, '0') : '';
    const isExpired = khqrSecondsLeft === 0 && Boolean(session?.expiresAt);

    return (
      <div className="khqr-card">
        <div className="khqr-card-header">
          <span>KHQR</span>
          <span>Bakong 🇰🇭</span>
        </div>
        <div className="khqr-card-body">
          <div className="khqr-merchant">{session?.merchantName || khqrPublicStatus.merchantName || 'LOCALBRAND OFFICIAL'}</div>
          <div className="khqr-amount-usd">
            {session?.amountFormatted || money(amount)}
          </div>
          <div className="khqr-amount-khr">
            {session?.currency === 'KHR' ? `≈ ${money(amount)}` : `≈ ${toRiel(amount)}`}
          </div>

          {session?.configured && !isExpired && (
            <div className="khqr-currency-switch" role="group" aria-label="Switch KHQR currency">
              {['USD', 'KHR'].map((cur) => (
                <button
                  type="button"
                  key={cur}
                  className={session.currency === cur ? 'is-active' : ''}
                  disabled={khqrLoading}
                  onClick={() => requestOrderKhqr(activeOrderId, { currency: cur, regenerate: true })}
                >
                  {cur === 'USD' ? '$ USD' : '៛ KHR'}
                </button>
              ))}
            </div>
          )}

          {!backendStatus.dbConnected ? (
            <div className="khqr-status-box is-warn">
              {lang === 'km'
                ? 'សូមបើក Backend & MongoDB Atlas ដើម្បីបង្កើតកូដស្កេន Bakong KHQR ពិតប្រាកដ។'
                : 'Start Backend & MongoDB Atlas to generate real Bakong KHQR codes.'}
            </div>
          ) : khqrLoading || !session ? (
            <div className="khqr-qr-frame is-loading">
              <span>{lang === 'km' ? 'កំពុងបង្កើត KHQR...' : 'Generating KHQR...'}</span>
            </div>
          ) : !session.configured ? (
            <div className="khqr-status-box is-warn">
              <strong>{lang === 'km' ? 'មិនទាន់បានដាក់ Bakong Account ID ទេ' : 'Bakong Account ID Not Configured'}</strong>
              <p>
                {lang === 'km'
                  ? 'ម្ចាស់ហាងត្រូវបញ្ចូល Bakong ID (ឧ. name@aba ឬ @aclb) ក្នុង Admin → ការកំណត់ ជាមុនសិន។'
                  : 'Admin must enter a Bakong Account ID in Admin → Settings first.'}
              </p>
            </div>
          ) : isExpired ? (
            <div className="khqr-status-box is-warn">
              <strong>{lang === 'km' ? 'QR Code ផុតកំណត់ហើយ' : 'KHQR Expired'}</strong>
              <p>{lang === 'km' ? 'សូមចុចប៊ូតុងខាងក្រោមដើម្បីបង្កើត QR ថ្មី។' : 'Click below to generate a fresh dynamic KHQR.'}</p>
              <button
                type="button"
                className="khqr-btn khqr-btn-primary"
                style={{ marginTop: '10px' }}
                onClick={() => requestOrderKhqr(activeOrderId, { regenerate: true })}
              >
                ↻ {lang === 'km' ? 'បង្កើត QR ថ្មី' : 'Regenerate QR'}
              </button>
            </div>
          ) : (
            <>
              <div className="khqr-qr-frame">
                <div className="khqr-scan-laser" />
                <img src={session.qrDataUrl} alt={`Bakong KHQR for #${activeOrderId}`} className="khqr-qr-img" />
              </div>

              {khqrSecondsLeft != null && (
                <div className="khqr-timer-pill">
                  <span>⏳ {lang === 'km' ? 'ផុតកំណត់ក្នុង' : 'Expires in'} <strong>{mins}:{secs}</strong></span>
                </div>
              )}

              {session.autoVerifyEnabled && !khqrTokenError && (
                <div className="khqr-live-checking">
                  <i />
                  <span>{lang === 'km' ? 'កំពុងរង់ចាំស្កេន · ផ្ទៀងផ្ទាត់ផ្ទាល់ដោយស្វ័យប្រវត្តិ (Real-time)...' : 'Listening for Bakong payment in real-time...'}</span>
                </div>
              )}

              {khqrTokenError === 'rate_limited' && (
                <div className="khqr-status-box is-warn" style={{ marginTop: '10px' }}>
                  <strong>{lang === 'km' ? 'Bakong API ដល់កម្រិតប្រចាំថ្ងៃ (100/ថ្ងៃ)' : 'Bakong Daily Auto-Check Limit Reached'}</strong>
                  <p style={{ marginTop: '4px', fontSize: '12px' }}>
                    {lang === 'km'
                      ? 'អ្នកនៅតែអាចស្កេនបង់ប្រាក់តាម QR នេះបានធម្មតា រួចផ្ញើវិក្កយបត្រមក Telegram ខាងក្រោមដើម្បី Admin បញ្ជាក់ភ្លាមៗ!'
                      : 'Scan & pay normally, then send your payment slip via Telegram below for instant Admin confirmation.'}
                  </p>
                </div>
              )}

              {khqrTokenError === 'unavailable' && (
                <div className="khqr-status-box is-warn" style={{ marginTop: '10px' }}>
                  <strong>{lang === 'km' ? 'ប្រព័ន្ធពិនិត្យស្វ័យប្រវត្តិកំពុងផ្អាក' : 'Auto-Verify Temporarily Unavailable'}</strong>
                  <p style={{ marginTop: '4px', fontSize: '12px' }}>
                    {lang === 'km'
                      ? 'សូមស្កេនទូទាត់តាម QR នេះ ហើយផ្ញើវិក្កយបត្រមក Telegram ខាងក្រោម។'
                      : 'Scan & pay using this QR, then send your payment slip via Telegram below.'}
                  </p>
                </div>
              )}
            </>
          )}

          <p className="khqr-note">
            {lang === 'km' ? 'ស្កេនទូទាត់ជាមួយ ' : 'Scan with '}
            <strong>{lang === 'km' ? 'Bakong, ABA, ACLEDA, Wing ឬ App ធនាគារ' : 'Bakong, ABA, ACLEDA, Wing or any KHQR app'}</strong><br />
            <small style={{ color: 'var(--text-muted)' }}>
              {session?.bakongAccountId ? `${session.bakongAccountId} · ` : ''}Ref: #{activeOrderId}
            </small>
          </p>

          {session?.configured && !isExpired && (
            <div className="khqr-actions">
              <button
                type="button"
                className="khqr-btn khqr-btn-primary"
                onClick={() => handleDownloadKhqr(session.qrDataUrl, activeOrderId)}
              >
                {t.saveQr}
              </button>
              {session.autoVerifyEnabled && !khqrTokenError && (
                <button
                  type="button"
                  className="khqr-btn khqr-btn-verify"
                  disabled={khqrChecking}
                  onClick={() => verifyKhqrNow(activeOrderId)}
                >
                  {khqrChecking ? '...' : (lang === 'km' ? 'ពិនិត្យការទូទាត់' : 'Verify Paid')}
                </button>
              )}
              <button
                type="button"
                className="khqr-btn khqr-btn-outline"
                onClick={() => copyTextToClipboard(session.bakongAccountId || session.qrString, `${session.bakongAccountId} copied!`)}
              >
                {lang === 'km' ? 'ចម្លងគណនី' : 'Copy ID'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const Header = () => (
    <>
      <div className="announcement">
        <span className="announcement-text">
          <span className="live-beacon" /> 🇰🇭 {t.announcement}
        </span>
        <div className="announcement-controls">
          <button
            type="button"
            className="announcement-pill"
            onClick={() => setLang((curr) => curr === 'km' ? 'en' : 'km')}
            aria-label="Switch language"
            title="Language / ភាសា"
          >
            {lang === 'km' ? '🇰🇭 ខ្មែរ' : '🇺🇸 English'}
          </button>
          <button
            type="button"
            className="announcement-pill"
            onClick={() => setTheme((curr) => curr === 'light' ? 'dark' : 'light')}
            aria-label="Switch Light/Dark theme"
            title="Theme / ពន្លឺ"
          >
            {theme === 'light' ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </div>

      <header className="site-header">
        <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          <Icon name={mobileMenuOpen ? 'close' : 'menu'} />
        </button>
        <button className="wordmark" onClick={() => go('home')} aria-label="Localbrand home">
          localbrand<span>.</span>
        </button>

        <nav className={`main-nav ${mobileMenuOpen ? 'nav-open' : ''}`}>
          <button onClick={() => go('home')}>{t.home}</button>
          <button onClick={() => openShop()}>{t.shop}</button>
          <button onClick={() => openShop('Clothing')}>{t.clothing}</button>
          <button onClick={() => openShop('Bags')}>{t.bags}</button>
          <button onClick={() => openShop('Accessories')}>{t.accessories}</button>
          {mobileMenuOpen && (
            <div className="mobile-nav-toggles">
              <button
                type="button"
                className="mobile-nav-pill"
                onClick={() => setLang((curr) => curr === 'km' ? 'en' : 'km')}
              >
                {lang === 'km' ? '🇰🇭 ខ្មែរ' : '🇺🇸 English'}
              </button>
              <button
                type="button"
                className="mobile-nav-pill"
                onClick={() => setTheme((curr) => curr === 'light' ? 'dark' : 'light')}
              >
                {theme === 'light' ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          )}
        </nav>

        <label className="header-search">
          <Icon name="search" size={17} />
          <input
            aria-label="Search products"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage('shop'); }}
            onFocus={() => page !== 'shop' && go('shop')}
          />
        </label>

        <div className="header-actions">
          <button className="icon-button header-account" aria-label={t.myAccount} onClick={() => go('account')}>
            <Icon name="user" />
          </button>
          <button className="icon-button wishlist-action" aria-label={t.wishlist} onClick={() => go('wishlist')}>
            <Icon name="heart" />
            <span className="count-badge">{validWishlistCount}</span>
          </button>
          <button className="icon-button bag-action" aria-label={t.bag} onClick={() => go('cart')}>
            <Icon name="bag" />
            <span className="count-badge">{cartCount}</span>
          </button>
        </div>
      </header>
    </>
  );

  const ProductCard = ({ product }) => {
    const outOfStock = Number(product.stock ?? 0) <= 0;
    return (
      <article className="product-card">
        <div className="product-image-wrap">
          <button className="product-image-button" onClick={() => showProduct(product)} aria-label={`View ${product.name}`}>
            <img src={product.image} alt={product.name} loading="lazy" />
          </button>
          <span className={`product-tag ${outOfStock ? 'out-tag' : product.tag === 'Sale' ? 'sale-tag' : ''}`}>
            {outOfStock
              ? (lang === 'km' ? 'អស់ស្តុក' : 'Out of Stock')
              : (lang === 'km' ? (product.tagKm || product.tag) : product.tag)}
          </span>
          <button
            className={`product-heart ${wishlist.includes(product.id) ? 'is-saved' : ''}`}
            aria-label={wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => toggleWishlist(product)}
          >
            <Icon name="heart" />
          </button>
          <button
            className="quick-add"
            disabled={outOfStock}
            onClick={() => addToCart(product)}
          >
            {outOfStock ? (lang === 'km' ? 'អស់ស្តុក' : 'Out of Stock') : t.quickAdd}
            <span>{outOfStock ? '×' : '+'}</span>
          </button>
        </div>
        <button className="product-info" onClick={() => showProduct(product)}>
          <span className="product-category">
            {lang === 'km' ? (product.categoryKm || product.category) : product.category}
            <span>·</span>
            {lang === 'km' ? (product.colorKm || product.color) : product.color}
          </span>
          <span className="product-name">{lang === 'km' ? (product.nameKm || product.name) : product.name}</span>
          <span className="product-price">
            {money(product.price)} <small className="riel-sub">({toRiel(product.price)})</small>
            {product.oldPrice && <del>{money(product.oldPrice)}</del>}
          </span>
        </button>
      </article>
    );
  };

  const ProductGrid = ({ items }) => items.length
    ? (
      <div className="product-grid">
        {items.map((product, index) => (
          <div className="product-card-slot" key={product.id} style={{ animationDelay: `${index * 0.08}s` }}>
            {ProductCard({ product })}
          </div>
        ))}
      </div>
    )
    : (
      <div className="empty-state">
        <span className="empty-icon">⌕</span>
        <h3>{t.emptyProducts}</h3>
        <p>{t.emptyProductsDesc}</p>
        <button className="button button-dark" onClick={() => openShop()}>{t.viewAll}</button>
      </div>
    );

  const Footer = () => {
    const statusText = backendStatus.online
      ? (backendStatus.dbConnected ? 'Node.js + MongoDB Atlas' : 'Node.js API (DB Setup)')
      : 'Static Preview Mode';
    const dotClass = backendStatus.online
      ? (backendStatus.dbConnected ? 'is-connected' : 'is-warning')
      : '';

    return (
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <button className="wordmark footer-wordmark" onClick={() => go('home')}>
              localbrand<span>.</span>
            </button>
            <p>{lang === 'km' ? 'ផលិតផលប្រណីតសម្រាប់ជីវិតប្រចាំថ្ងៃនៅកម្ពុជា។' : 'Thoughtfully made essentials for everyday living in Cambodia.'}</p>
            <span className="footer-social">Telegram: @localbrand_kh · Facebook</span>
          </div>
          <div className="footer-column">
            <h4>{lang === 'km' ? 'ទំនិញទាំងអស់' : 'All Collections'}</h4>
            <button onClick={() => openShop()}>{t.all}</button>
            <button onClick={() => openShop('Bags')}>{t.bags}</button>
            <button onClick={() => openShop('Clothing')}>{t.clothing}</button>
            <button onClick={() => openShop('Accessories')}>{t.accessories}</button>
          </div>
          <div className="footer-column">
            <h4>{lang === 'km' ? 'សេវាកម្ម និងជំនួយ' : 'Help & Support'}</h4>
            <button onClick={() => go('account')}>{t.myAccount}</button>
            <button onClick={() => { setAccountSection('Order tracking'); go('account'); }}>{lang === 'km' ? 'តាមដានការដឹកជញ្ជូន' : 'Track Order'}</button>
            <button onClick={() => setNotice('Telegram: @localbrand_kh · Phone: 012 345 678')}>{lang === 'km' ? 'ទំនាក់ទំនង' : 'Contact Us'}</button>
            <button onClick={() => setNotice('KHQR, ABA, ACLEDA, COD')}>{lang === 'km' ? 'វិធីសាស្ត្រទូទាត់' : 'Payment Methods'}</button>
          </div>
          <div className="footer-newsletter">
            <h4>{lang === 'km' ? 'ទទួលដំណឹងថ្មីៗ' : 'Stay Connected'}</h4>
            <p>{lang === 'km' ? 'ចុះឈ្មោះដើម្បីទទួលការបញ្ចុះតម្លៃពិសេស WELCOME10។' : 'Get updates on latest collections and exclusive offers.'}</p>
            <form onSubmit={handleNewsletterSubscribe}>
              <input aria-label="Email for newsletter" type="text" required placeholder={lang === 'km' ? 'អ៊ីមែល ឬលេខទូរស័ព្ទ' : 'Email or phone'} />
              <button aria-label="Subscribe"><Icon name="arrow" /></button>
            </form>
            <small>{lang === 'km' ? 'យើងខ្ញុំគោរពសិទ្ធិឯកជនភាព និងសុវត្ថិភាពទិន្នន័យរបស់អ្នក។' : 'We respect your privacy and never spam.'}</small>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Localbrand Cambodia. All rights reserved.</span>
          <span className="backend-pill" title={backendStatus.dbError || statusText}>
            <span className={`backend-dot ${dotClass}`} />
            {statusText}
          </span>
          <div>
            <button onClick={() => setNotice('VET Express & J&T Express: 1-2 ថ្ងៃ')}>{lang === 'km' ? 'ការដឹកជញ្ជូន' : 'Shipping'}</button>
            <button onClick={() => setNotice('KHQR, ABA, ACLEDA, COD')}>{lang === 'km' ? 'ការទូទាត់' : 'Payment'}</button>
            <button onClick={() => setNotice('7-day return policy')}>{lang === 'km' ? 'គោលការណ៍ប្តូរ' : 'Returns'}</button>
          </div>
        </div>
      </footer>
    );
  };

  const SectionHeading = ({ eyebrow, title, text, action, onAction }) => (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {text && <p className="section-description">{text}</p>}
      </div>
      {action && (
        <button className="text-link" onClick={onAction}>
          {action} <Icon name="arrow" size={16} />
        </button>
      )}
    </div>
  );

  const HomePage = () => (
    <>
      <main>
        <section className="hero">
          <div className="hero-glow-orb hero-glow-orb-1" />
          <div className="hero-glow-orb hero-glow-orb-2" />
          <div className="hero-content">
            <p className="eyebrow">{t.heroEyebrow}</p>
            <h1>
              {t.heroTitle1}<br />
              <em>{t.heroTitle2}</em>
            </h1>
            <p className="hero-copy">{t.heroCopy}</p>
            <button className="button button-dark" onClick={() => openShop()}>
              {t.heroCta} <Icon name="arrow" size={16} />
            </button>
            <div className="hero-note">
              <span>✳</span> {t.heroNote}
            </div>
          </div>
          <div className="hero-image">
            <img src={cmsMedia.heroImage || defaultCmsMedia.heroImage} alt="Localbrand premium collection" />
            <span className="hero-image-caption">{cmsMedia.heroCaption || t.heroCaption}</span>
            <span className="hero-image-index">01 — 04</span>
          </div>
          <span className="hero-vertical">THE EVERYDAY EDIT · CAMBODIA 2026</span>
        </section>

        <section className="promise-strip">
          <div><span>01</span><p>{t.p1}</p></div>
          <div><span>02</span><p>{t.p2}</p></div>
          <div><span>03</span><p>{t.p3}</p></div>
          <div><span>04</span><p>{t.p4}</p></div>
        </section>

        <section className="home-section category-section">
          {SectionHeading({
            eyebrow: t.catEyebrow,
            title: t.catTitle,
            action: t.viewAll,
            onAction: () => openShop(),
          })}
          {(() => {
            const categoryMeta = [
              ['Bags', lang === 'km' ? 'កាតាប & កាបូប' : 'Bags'],
              ['Clothing', lang === 'km' ? 'សម្លៀកបំពាក់' : 'Clothing'],
              ['Shoes', lang === 'km' ? 'ស្បែកជើង' : 'Shoes'],
              ['Accessories', lang === 'km' ? 'គ្រឿងតុបតែង' : 'Accessories'],
              ['Travel', lang === 'km' ? 'ធ្វើដំណើរ' : 'Travel'],
            ];
            const activeCategories = categoryMeta
              .map(([catKey, title]) => {
                const matched = products.filter((p) => p.category === catKey);
                return {
                  catKey,
                  title,
                  count: matched.length,
                  image: cmsMedia.categoryImages?.[catKey] || matched[0]?.image || defaultCategoryImages[catKey],
                };
              })
              .filter((c) => c.count > 0);

            if (!activeCategories.length) {
              return (
                <div className="empty-state">
                  <span className="empty-icon">⌕</span>
                  <h3>{t.emptyProducts}</h3>
                  <p>{lang === 'km' ? 'មិនទាន់មានប្រភេទទំនិញទេ។ សូមបន្ថែមទំនិញក្នុង Admin។' : 'No active product categories yet.'}</p>
                </div>
              );
            }

            return (
              <div className="category-grid">
                {activeCategories.map((cat, index) => (
                  <button key={cat.catKey} className={`category-card category-card-${index + 1}`} onClick={() => openShop(cat.catKey)}>
                    <img src={cat.image} alt={cat.title} />
                    <span className="category-overlay">
                      <span className="category-kicker">{cat.count} {lang === 'km' ? 'មុខទំនិញ' : 'ITEMS'}</span>
                      <strong>{cat.title}</strong>
                      <span className="category-subtitle">{cat.catKey}</span>
                    </span>
                    <span className="category-arrow"><Icon name="arrow" /></span>
                  </button>
                ))}
              </div>
            );
          })()}
        </section>

        <section className="home-section bestsellers-section">
          {SectionHeading({
            eyebrow: t.bestEyebrow,
            title: t.bestTitle,
            text: t.bestText,
            action: t.viewAll,
            onAction: () => openShop(),
          })}
          {ProductGrid({ items: products.slice(0, 4) })}
        </section>

        <section className="story-banner">
          <div className="story-image">
            <img src={cmsMedia.storyImage || defaultCmsMedia.storyImage} alt="Localbrand craft studio" />
          </div>
          <div className="story-copy">
            <p className="eyebrow">{t.storyEyebrow}</p>
            <h2>
              {t.storyTitle1}<br />
              <em>{t.storyTitle2}</em>
            </h2>
            <p>{t.storyCopy}</p>
            <button className="text-link" onClick={() => setNotice('Telegram: @localbrand_kh')}>
              {t.learnMore} <Icon name="arrow" size={16} />
            </button>
            <span className="story-mark">L</span>
          </div>
        </section>

        <section className="home-section arrivals-section">
          {SectionHeading({
            eyebrow: t.newEyebrow,
            title: t.newTitle,
            action: t.viewAll,
            onAction: () => { setSort('newest'); openShop(); },
          })}
          {ProductGrid({ items: products.filter((product) => product.tag === 'New') })}
        </section>

        <section className="promo-banner">
          <div className="promo-text">
            <p className="eyebrow">{t.promoEyebrow}</p>
            <h2>
              {t.promoTitle1}<br />
              <em>{t.promoTitle2}</em>
            </h2>
            <p>{t.promoCopy}</p>
            <button className="button button-outline" onClick={() => document.querySelector('.footer-newsletter input')?.focus()}>
              {t.promoCta} <Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="promo-decoration">
            <span>10</span>
            <small>% OFF<br />{lang === 'km' ? 'ការកុម្ម៉ង់ដំបូង' : 'YOUR FIRST ORDER'}</small>
            <i>✳</i>
          </div>
        </section>
      </main>
    </>
  );

  const ShopPage = () => (
    <main className="page-container shop-page">
      <div className="page-intro">
        <p className="eyebrow">{lang === 'km' ? 'ទំនិញគុណភាពខ្ពស់ · Good Things Live Here' : 'Good Things Live Here'}</p>
        <h1>{t.shop}<span>.</span></h1>
        <p>{lang === 'km' ? 'បណ្តុំទំនិញរចនាឡើងយ៉ាងសម្រិតសម្រាំងសម្រាប់ជីវិតប្រចាំថ្ងៃរបស់អ្នក។' : 'Considered essentials created for everyday life in Cambodia.'}</p>
      </div>

      <div className="shop-toolbar">
        <div className="category-filters">
          {[
            ['All', t.all],
            ['Bags', t.bags],
            ['Clothing', t.clothing],
            ['Shoes', lang === 'km' ? 'ស្បែកជើង' : 'Shoes'],
            ['Accessories', t.accessories],
            ['Travel', t.travel],
          ].map(([key, label]) => (
            <button key={key} className={category === key ? 'filter-active' : ''} onClick={() => setCategory(key)}>
              {label}
            </button>
          ))}
        </div>
        <div className="sort-control">
          <span>{filteredProducts.length} {lang === 'km' ? 'មុខទំនិញ' : 'items'}</span>
          <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="newest">{lang === 'km' ? 'ថ្មីបំផុត (Newest)' : 'Newest'}</option>
            <option value="price-low">{lang === 'km' ? 'តម្លៃ៖ ទាបទៅខ្ពស់' : 'Price: Low to High'}</option>
            <option value="price-high">{lang === 'km' ? 'តម្លៃ៖ ខ្ពស់ទៅទាប' : 'Price: High to Low'}</option>
          </select>
        </div>
      </div>

      {ProductGrid({ items: filteredProducts })}
    </main>
  );

  const CartPage = () => (
    <main className="page-container checkout-page">
      <p className="eyebrow">{t.bag}</p>
      <h1>{t.bag}<span>.</span></h1>
      {!cart.length ? (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="bag" size={30} /></span>
          <h3>{t.cartEmpty}</h3>
          <p>{t.cartEmptyDesc}</p>
          <button className="button button-dark" onClick={() => openShop()}>
            {t.viewAll} <Icon name="arrow" size={16} />
          </button>
        </div>
      ) : (
        <div className="checkout-layout">
          <div className="cart-items">
            {cart.map((item) => {
              const liveProduct = products.find((p) => p.id === item.id) || item;
              const maxStock = Math.max(0, Number(liveProduct?.stock ?? item.stock ?? 0));
              return (
                <article className="cart-item" key={item.id}>
                  <button className="cart-image" onClick={() => setSelectedProduct(liveProduct)}>
                    <img src={item.image} alt={item.name} />
                  </button>
                  <div className="cart-item-copy">
                    <p className="product-category">
                      {lang === 'km' ? (item.categoryKm || item.category) : item.category} · {lang === 'km' ? (item.colorKm || item.color) : item.color}{item.selectedSize ? ` · Size ${item.selectedSize}` : ''}
                    </p>
                    <h3>{lang === 'km' ? (item.nameKm || item.name) : item.name}</h3>
                    <p>{money(item.price)} <small className="riel-sub">({toRiel(item.price)})</small></p>
                    <div className="quantity-control">
                      <button aria-label="Decrease quantity" onClick={() => updateQuantity(item.id, -1)}><Icon name="minus" size={14} /></button>
                      <span>{item.quantity}</span>
                      <button aria-label="Increase quantity" disabled={item.quantity >= maxStock} onClick={() => updateQuantity(item.id, 1)}><Icon name="plus" size={14} /></button>
                    </div>
                  </div>
                  <button className="remove-item" onClick={() => setCart((current) => current.filter((product) => product.id !== item.id))}>
                    {t.delete}
                  </button>
                </article>
              );
            })}
          </div>

          <aside className="order-summary">
            <h2>{t.orderSummary}</h2>
            <div className="coupon-field">
              <form onSubmit={applyCoupon}>
                <input placeholder={t.couponCode} aria-label="Discount code" value={coupon} onChange={(event) => setCoupon(event.target.value)} />
                <button>{t.apply}</button>
              </form>
              <small>{t.couponTip}</small>
            </div>
            {couponApplied && (
              <p className="discount-note">{t.discount} <span>−{money(discount)} ({toRiel(discount)})</span></p>
            )}
            <div className="summary-row">
              <span>{t.subtotal}</span>
              <span>{money(subtotal)} <small className="riel-sub">({toRiel(subtotal)})</small></span>
            </div>
            <div className="summary-row">
              <span>{t.shipping}</span>
              <span className={isPhnomPenh || (subtotal - discount) >= 50 ? 'discount-note' : ''}>
                {isPhnomPenh
                  ? (lang === 'km' ? 'ឥតគិតថ្លៃ (ភ្នំពេញ)' : 'Free Delivery (Phnom Penh)')
                  : (subtotal - discount) >= 50
                    ? (lang === 'km' ? 'ឥតគិតថ្លៃ (Free $50+)' : 'Free (over $50)')
                    : (lang === 'km' ? 'ភ្នំពេញ Free · ខេត្ត $2.00–$2.50' : 'Phnom Penh Free · Provinces $2.00–$2.50')}
              </span>
            </div>
            <div className="summary-total">
              <span>{t.total}</span>
              <div>
                <strong>{money(subtotal - discount)}</strong>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600', marginTop: '2px' }}>
                  ≈ {toRiel(subtotal - discount)}
                </div>
              </div>
            </div>
            <button className="button button-dark full-button" onClick={startCheckout}>
              {isCustomerAuthenticated
                ? t.checkout
                : (lang === 'km' ? 'ចូលគណនីដើម្បីទិញ (Sign in to Checkout)' : 'Sign in to Checkout')}
              <Icon name="arrow" size={16} />
            </button>
            <div className="secure-note">
              🚚 <strong>{lang === 'km' ? 'សេវាដឹកជញ្ជូន៖' : 'Delivery:'}</strong> {lang === 'km' ? 'ភ្នំពេញ Free Delivery · 25 ខេត្ត VET & J&T' : 'Free in Phnom Penh · VET & J&T Nationwide'}<br />
              💳 <strong>{lang === 'km' ? 'ទូទាត់ប្រាក់៖' : 'Payments:'}</strong> Bakong KHQR & COD
            </div>
          </aside>
        </div>
      )}
    </main>
  );

  const CheckoutPage = () => {
    if (!isCustomerAuthenticated) {
      return (
        <main className="page-container checkout-page">
          <div className="empty-state checkout-auth-gate">
            <span className="empty-icon"><Icon name="user" size={28} /></span>
            <p className="eyebrow">{lang === 'km' ? 'តម្រូវឲ្យចូលគណនី' : 'ACCOUNT REQUIRED'}</p>
            <h1>{lang === 'km' ? 'សូមចូលគណនីជាមុនសិន' : 'Sign in to continue'}<span>.</span></h1>
            <p>
              {lang === 'km'
                ? 'ដើម្បីសុវត្ថិភាព និងរក្សាទុកប្រវត្តិការកុម្ម៉ង់ សូមចូលគណនី ឬបង្កើតគណនីថ្មីមុនពេលបន្ត Checkout។'
                : 'Sign in or create an account before placing an order — just like ZANDO & TEN11.'}
            </p>
            <div className="account-actions" style={{ justifyContent: 'center' }}>
              <button
                type="button"
                className="button button-dark"
                onClick={() => { setRedirectAfterAuth('checkout'); setAuthMode('Login'); go('auth'); }}
              >
                {lang === 'km' ? 'ចូលគណនី (Sign In)' : 'Sign In'} <Icon name="arrow" size={16} />
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={() => { setRedirectAfterAuth('checkout'); setAuthMode('Register'); go('auth'); }}
              >
                {lang === 'km' ? 'បង្កើតគណនីថ្មី (Register)' : 'Create Account'}
              </button>
            </div>
          </div>
        </main>
      );
    }

    return (
      <main className="page-container checkout-page">
        <div className="checkout-top-bar">
          <button type="button" className="checkout-back-link" onClick={() => go('cart')}>
            ← {t.bag}
          </button>
          <div className="checkout-stepper" aria-label="Checkout progress">
            <span className="is-done"><i>✓</i> {t.bag}</span>
            <span className="step-sep" />
            <span className="is-active"><i>2</i> {t.checkoutTitle}</span>
            <span className="step-sep" />
            <span><i>3</i> {lang === 'km' ? 'បង់ប្រាក់' : 'Payment'}</span>
          </div>
        </div>

        <div className="checkout-header">
          <div>
            <p className="eyebrow">{t.checkoutTitle}</p>
            <h1>{t.checkoutTitle}<span>.</span></h1>
          </div>
          <p className="checkout-header-sub">
            {isPhnomPenh
              ? (lang === 'km' ? '🎉 ដឹកជញ្ជូនឥតគិតថ្លៃ (Free Delivery) ក្នុងរាជធានីភ្នំពេញ' : '🎉 Free Delivery unlocked for Phnom Penh')
              : (lang === 'km' ? 'ដឹកជញ្ជូនរហ័សទូទាំង 25 ខេត្ត/ក្រុង' : 'Fast nationwide courier delivery')}
          </p>
        </div>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={placeOrder}>
            <div className="checkout-form-section checkout-card">
              <p className="eyebrow">{t.shippingDetails}</p>
              <h2>{t.recipientAddress}</h2>
              <div className="form-grid">
                <label>
                  {t.nameLabel}
                  <input required autoComplete="name" placeholder={lang === 'km' ? 'ឧ. ចាន់ សុខា' : 'e.g. Sokha Chan'} value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                </label>
                <label>
                  {t.phoneLabel}
                  <input required type="tel" autoComplete="tel" placeholder="012 345 678" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                </label>
                <label className="form-span">
                  {t.provinceLabel}
                  <select required value={selectedProvince} onChange={(e) => setSelectedProvince(e.target.value)}>
                    {cambodiaProvinces.map((prov) => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {t.districtLabel}
                  <input required placeholder={lang === 'km' ? 'ឧ. ខណ្ឌទួលគោក / សង្កាត់បឹងកក់២' : 'e.g. Toul Kork / Boeng Kak 2'} value={customerDistrict} onChange={(e) => setCustomerDistrict(e.target.value)} />
                </label>
                <label>
                  {t.addressLabel}
                  <input required placeholder={lang === 'km' ? 'ឧ. ផ្ទះលេខ 12 ផ្លូវ 289' : 'e.g. #12, St. 289'} value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />
                </label>
                <label className="form-span">
                  {t.noteLabel}
                  <input placeholder={lang === 'km' ? 'ឧ. ហៅទូរស័ព្ទមុនមកដល់ ឬផ្ញើទុកនៅសាខា VET Express' : 'e.g. Call before delivery'} value={customerNote} onChange={(e) => setCustomerNote(e.target.value)} />
                </label>
              </div>
            </div>

            <div className="checkout-form-section checkout-card">
              <p className="eyebrow">{t.carrierSection}</p>
              <h2>{t.carrierTitle}</h2>
              <div className="method-grid">
                <label className={`method-card ${shippingCarrier === 'VET' ? 'is-selected' : ''}`}>
                  <input type="radio" name="shippingCarrier" checked={shippingCarrier === 'VET'} onChange={() => setShippingCarrier('VET')} />
                  <div className="method-info">
                    <div className="method-title-row">
                      <span className="badge-carrier badge-vet">VET Express</span>
                      <span className="method-price">
                        {isPhnomPenh
                          ? (lang === 'km' ? 'Free (ភ្នំពេញ)' : 'Free')
                          : (subtotal - discount >= 50 ? 'Free' : '$2.00')}
                      </span>
                    </div>
                    <strong>{t.vetTitle}</strong>
                    <small>{t.vetDesc}</small>
                  </div>
                </label>
                <label className={`method-card ${shippingCarrier === 'JND' ? 'is-selected' : ''}`}>
                  <input type="radio" name="shippingCarrier" checked={shippingCarrier === 'JND'} onChange={() => setShippingCarrier('JND')} />
                  <div className="method-info">
                    <div className="method-title-row">
                      <span className="badge-carrier badge-jnt">J&T Express</span>
                      <span className="method-price">
                        {isPhnomPenh
                          ? (lang === 'km' ? 'Free (ភ្នំពេញ)' : 'Free')
                          : (subtotal - discount >= 50 ? 'Free' : '$2.50')}
                      </span>
                    </div>
                    <strong>{t.jntTitle}</strong>
                    <small>{t.jntDesc}</small>
                  </div>
                </label>
              </div>
            </div>

            <div className="checkout-form-section checkout-card">
              <p className="eyebrow">{t.paymentSection}</p>
              <h2>{t.paymentTitle}</h2>
              <div className="method-grid">
                <label className={`method-card ${paymentMethod !== 'COD' ? 'is-selected' : ''}`}>
                  <input type="radio" name="payment" checked={paymentMethod !== 'COD'} onChange={() => setPaymentMethod('KHQR')} />
                  <div className="method-info">
                    <div className="method-title-row">
                      <span className="badge-carrier badge-khqr">KHQR</span>
                    </div>
                    <strong>{t.khqrTitle}</strong>
                    <small>{t.khqrDesc}</small>
                  </div>
                </label>
                <label className={`method-card ${paymentMethod === 'COD' ? 'is-selected' : ''}`}>
                  <input type="radio" name="payment" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                  <div className="method-info">
                    <div className="method-title-row">
                      <span className="badge-carrier badge-cod">COD</span>
                    </div>
                    <strong>{t.codTitle}</strong>
                    <small>{t.codDesc}</small>
                  </div>
                </label>
              </div>
            </div>

            <button className="button button-dark full-button checkout-submit-btn" type="submit" disabled={submittingOrder}>
              <span>
                {submittingOrder ? (lang === 'km' ? 'កំពុងបញ្ជូន...' : 'Processing...') : `${t.confirmOrder} · ${money(grandTotal)}`}
                <small style={{ display: 'block', fontSize: '11.5px', fontWeight: '500', opacity: 0.85 }}>
                  ≈ {toRiel(grandTotal)}
                </small>
              </span>
              <Icon name="arrow" size={18} />
            </button>
          </form>

          <aside className="order-summary checkout-summary-sticky">
            <div className="checkout-summary-head">
              <h2>{t.orderSummary}</h2>
              <button type="button" className="checkout-edit-bag" onClick={() => go('cart')}>
                {lang === 'km' ? 'កែកន្ត្រក' : 'Edit'} ({cartCount})
              </button>
            </div>

            <div className="summary-product-list">
              {cart.map((item) => (
                <div className="summary-product" key={item.id}>
                  <div className="summary-product-thumb">
                    <img src={item.image} alt={item.name} />
                    <span className="summary-qty-badge">{item.quantity}</span>
                  </div>
                  <div className="summary-product-meta">
                    <strong>{lang === 'km' ? (item.nameKm || item.name) : item.name}</strong>
                    <small>
                      {[lang === 'km' ? (item.colorKm || item.color) : item.color, item.selectedSize].filter(Boolean).join(' · ')}
                    </small>
                  </div>
                  <span className="summary-product-price">{money(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="coupon-field" style={{ marginTop: '14px' }}>
              <form onSubmit={applyCoupon}>
                <input placeholder={t.couponCode} aria-label="Discount code" value={coupon} onChange={(event) => setCoupon(event.target.value)} />
                <button type="submit">{t.apply}</button>
              </form>
              <small>{t.couponTip}</small>
            </div>

            <div className="summary-breakdown">
              <div className="summary-row">
                <span>{t.subtotal}</span>
                <span>{money(subtotal)}</span>
              </div>
              {couponApplied && (
                <div className="summary-row discount-note">
                  <span>{t.discount}</span>
                  <span>−{money(discount)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>{t.shipping} ({shippingCarrier === 'VET' ? 'VET' : 'J&T'})</span>
                <span className={shippingFee === 0 ? 'discount-note' : ''}>
                  {shippingFee === 0
                    ? (isPhnomPenh ? (lang === 'km' ? 'ឥតគិតថ្លៃ (ភ្នំពេញ)' : 'Free (Phnom Penh)') : (lang === 'km' ? 'ឥតគិតថ្លៃ (Free)' : 'Free'))
                    : money(shippingFee)}
                </span>
              </div>
            </div>

            <div className="summary-total">
              <span>{t.total}</span>
              <div style={{ textAlign: 'right' }}>
                <strong>{money(grandTotal)}</strong>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: '600', marginTop: '2px' }}>
                  ≈ {toRiel(grandTotal)}
                </div>
              </div>
            </div>

            <div className="checkout-trust-footer">
              <span>🚚 {shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'} · {isPhnomPenh ? (lang === 'km' ? 'ដឹកជញ្ជូនហ្វ្រីក្នុងភ្នំពេញ' : 'Free Phnom Penh Delivery') : selectedProvince.split(' ')[0]}</span>
              <span>🔒 {lang === 'km' ? 'ទូទាត់សុវត្ថិភាព · ផ្ទៀងផ្ទាត់ភ្លាមៗ' : 'Safe & Encrypted Checkout'}</span>
            </div>
          </aside>
        </div>
      </main>
    );
  };

  const WishlistPage = () => (
    <main className="page-container shop-page">
      <p className="eyebrow">{t.wishlist}</p>
      <h1>{t.wishlist}<span>.</span></h1>
      {wishlist.length ? (
        ProductGrid({ items: products.filter((product) => wishlist.includes(product.id)) })
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="heart" size={30} /></span>
          <h3>{lang === 'km' ? 'មិនទាន់មានទំនិញក្នុងបញ្ជីចង់បាន' : 'Your wishlist is empty'}</h3>
          <p>{lang === 'km' ? 'ចុចលើរូបបេះដូងលើទំនិញណាមួយដើម្បីរក្សាទុកសម្រាប់ថ្ងៃក្រោយ។' : 'Click the heart icon on any piece to save it for later.'}</p>
          <button className="button button-dark" onClick={() => openShop()}>{t.viewAll} <Icon name="arrow" size={16} /></button>
        </div>
      )}
    </main>
  );

  const AccountPage = () => {
    const accountTabs = [
      ['Profile', lang === 'km' ? 'ព័ត៌មានគណនី' : 'Profile'],
      ['My orders', lang === 'km' ? 'ការកុម្ម៉ង់របស់ខ្ញុំ' : 'My Orders'],
      ['Order tracking', lang === 'km' ? 'តាមដានការដឹកជញ្ជូន' : 'Order Tracking'],
      ['Addresses', lang === 'km' ? 'អាសយដ្ឋានដឹកជញ្ជូន' : 'Addresses'],
      ['Wishlist', lang === 'km' ? 'បញ្ជីចង់បាន' : 'Wishlist'],
    ];

    const displayedOrders = (myOrders.length ? myOrders : (lastOrder ? [lastOrder] : []))
      .filter((ord) => ord.paymentMethod === 'COD' || ord.paymentStatus === 'Paid');

    return (
      <main className="page-container account-page">
        <p className="eyebrow">{t.myAccount}</p>
        <h1>{t.myAccount}<span>.</span></h1>
        <div className="account-layout">
          <nav className="account-nav">
            {accountTabs.map(([key, label]) => (
              <button
                className={accountSection === key ? 'account-tab-active' : ''}
                key={key}
                onClick={() => key === 'Wishlist' ? go('wishlist') : setAccountSection(key)}
              >
                {label}<span>→</span>
              </button>
            ))}
            {signedInEmail && (
              <button onClick={logout}>{lang === 'km' ? 'ចាកចេញ (Log out)' : 'Log out'} <span>→</span></button>
            )}
          </nav>
          <section className="account-content">
            {accountSection === 'Profile' && (
              <>
                <p className="eyebrow">{signedInEmail ? (lang === 'km' ? 'បានចូលប្រើប្រាស់' : 'Signed in') : (lang === 'km' ? 'សូមស្វាគមន៍' : 'Welcome')}</p>
                <h2>{lang === 'km' ? 'សួស្តី!' : 'Welcome back!'}</h2>
                {signedInEmail ? (
                  <>
                    <p>{lang === 'km' ? 'បានចូលប្រើប្រាស់ជា' : 'Signed in as'} <strong>{signedInEmail}</strong>.</p>
                    <button className="button button-light" onClick={logout}>Log out</button>
                  </>
                ) : (
                  <>
                    <p>{lang === 'km' ? 'ចូលប្រើ ឬបង្កើតគណនីថ្មីដើម្បីរក្សាទុកប្រវត្តិទិញទំនិញ និងអាសយដ្ឋានដឹកជញ្ជូន។' : 'Sign in or create an account to view your order history and saved delivery addresses.'}</p>
                    <div className="account-actions">
                      <button className="button button-dark" onClick={() => { setAuthMode('Login'); go('auth'); }}>Sign in <Icon name="arrow" size={16} /></button>
                      <button className="button button-light" onClick={() => { setAuthMode('Register'); go('auth'); }}>Register</button>
                    </div>
                  </>
                )}
              </>
            )}

            {accountSection === 'My orders' && (
              <>
                <p className="eyebrow">{t.myOrders}</p>
                <h2>{t.myOrders}</h2>
                {displayedOrders.length ? (
                  <div className="my-orders-list">
                    {displayedOrders.map((ord) => (
                      <div className="my-order-item" key={ord.orderNumber}>
                        <div>
                          <strong>#{ord.orderNumber}</strong>
                          <small>
                            {ord.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'} · {ord.paymentMethod} · {money(ord.total)}
                          </small>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {ord.paymentMethod !== 'COD' && ord.paymentStatus !== 'Paid' && ord.status !== 'Cancelled' && backendStatus.dbConnected && (
                            <button
                              type="button"
                              className="admin-view-btn"
                              onClick={() => {
                                setLastOrder(ord);
                                setOrderNumber(ord.orderNumber);
                                setKhqrSession(null);
                                go('confirmation');
                              }}
                            >
                              {lang === 'km' ? 'ស្កេន KHQR' : 'Pay KHQR'}
                            </button>
                          )}
                          <span className={`status-pill ${(ord.paymentStatus === 'Paid' ? 'paid' : (ord.status || 'processing')).toLowerCase()}`}>
                            {ord.paymentStatus === 'Paid' ? 'Paid' : (ord.status || 'Processing')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="account-empty">
                    <span>✳</span>
                    <p>{lang === 'km' ? 'ប្រវត្តិនៃការកុម្ម៉ង់ទំនិញនឹងបង្ហាញនៅទីនេះ។' : 'No previous orders found.'}</p>
                    <button className="text-link" onClick={() => go('cart')}>{t.bag} <Icon name="arrow" size={16} /></button>
                  </div>
                )}
              </>
            )}

            {accountSection === 'Order tracking' && (
              <>
                <p className="eyebrow">VET Express & J&T Express</p>
                <h2>{lang === 'km' ? 'តាមដានការដឹកជញ្ជូន' : 'Track Order'}</h2>
                <form onSubmit={handleOrderTrack} className="tracking-form">
                  <label>
                    {t.orderNumberLabel}
                    <input required placeholder="e.g. VET-KH123456 / JT-KH123456" value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} />
                  </label>
                  <button className="button button-dark">{lang === 'km' ? 'ស្វែងរក' : 'Track'} <Icon name="arrow" size={16} /></button>
                </form>

                {trackingResult && (
                  <div className="tracking-result-card">
                    <div className="tracking-result-head">
                      <strong>#{trackingResult.orderNumber}</strong>
                      <span className={`status-pill ${String(trackingResult.status || 'Processing').toLowerCase()}`}>
                        {trackingResult.status}
                      </span>
                    </div>
                    <div className="tracking-result-grid">
                      <div>
                        <small>{t.carrierLabel}</small>
                        <span>{trackingResult.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}</span>
                      </div>
                      <div>
                        <small>{t.paymentLabel}</small>
                        <span>{trackingResult.paymentMethod} ({trackingResult.paymentStatus})</span>
                      </div>
                      <div>
                        <small>{t.destinationLabel}</small>
                        <span>{trackingResult.customerDistrict}, {trackingResult.selectedProvince?.split(' ')[0]}</span>
                      </div>
                      <div>
                        <small>{t.total}</small>
                        <span>{money(trackingResult.total)} (៛{Number(trackingResult.totalKhr || 0).toLocaleString()})</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {accountSection === 'Addresses' && (
              <>
                <p className="eyebrow">{lang === 'km' ? 'អាសយដ្ឋាន' : 'Saved Address'}</p>
                <h2>{t.recipientAddress}</h2>
                <p>{customerAddress ? `${customerAddress}, ${customerDistrict}, ${selectedProvince}` : (lang === 'km' ? 'លោកអ្នកអាចបញ្ចូលអាសយដ្ឋាននៅពេលទូទាត់ប្រាក់ (Checkout)។' : 'Your address will appear here once saved at checkout.')}</p>
              </>
            )}
          </section>
        </div>
      </main>
    );
  };

  const AuthPage = () => (
    <main className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Localbrand Cambodia</p>
        <h1>{authMode}<span>.</span></h1>
        <p>{authMode === 'Login' ? (lang === 'km' ? 'រីករាយដែលបានជួបលោកអ្នកម្តងទៀត។' : 'Welcome back.') : (lang === 'km' ? 'បង្កើតគណនីថ្មីសម្រាប់ការទិញទំនិញ។' : 'Create an account for quick checkout.')}</p>
        {redirectAfterAuth === 'checkout' && (
          <div className="auth-checkout-note">
            🔒 {lang === 'km' ? 'សូមចូលគណនី ឬបង្កើតគណនីជាមុនសិន ដើម្បីបន្ត Checkout ទិញទំនិញ។' : 'Please sign in or create an account to proceed with checkout.'}
          </div>
        )}
        <form onSubmit={handleAuthSubmit}>
          <label>
            {lang === 'km' ? 'អ៊ីមែល (Email)' : 'Email address'}
            <input name="email" required type="email" autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>
            {lang === 'km' ? 'ពាក្យសម្ងាត់ (Password)' : 'Password'}
            <input name="password" required type="password" minLength="8" autoComplete={authMode === 'Register' ? 'new-password' : 'current-password'} placeholder="••••••••" />
          </label>
          {authMode === 'Register' && (
            <label>
              {lang === 'km' ? 'បញ្ជាក់ពាក្យសម្ងាត់' : 'Confirm Password'}
              <input name="confirmPassword" required type="password" minLength="8" autoComplete="new-password" placeholder="••••••••" />
            </label>
          )}
          <button className="button button-dark full-button" type="submit">
            {authMode === 'Login' ? (lang === 'km' ? 'ចូលប្រើប្រាស់ (Sign in)' : 'Sign In') : (lang === 'km' ? 'បង្កើតគណនី (Register)' : 'Register')} <Icon name="arrow" size={16} />
          </button>
        </form>
        <div className="auth-switch">
          {authMode === 'Login' ? (
            <span>{lang === 'km' ? 'មិនទាន់មានគណនី? ' : 'No account? '} <button onClick={() => setAuthMode('Register')}>{lang === 'km' ? 'បង្កើតគណនី' : 'Register'}</button></span>
          ) : (
            <span>{lang === 'km' ? 'មានគណនីរួចហើយ? ' : 'Have an account? '} <button onClick={() => setAuthMode('Login')}>{lang === 'km' ? 'ចូលប្រើប្រាស់' : 'Sign In'}</button></span>
          )}
        </div>
      </div>
    </main>
  );

  const ConfirmationPage = () => {
    const activeCode = lastOrder?.orderNumber || orderNumber;
    const isPaid = lastOrder?.paymentStatus === 'Paid';
    const isCod = lastOrder?.paymentMethod === 'COD';
    const isAwaitingPayment = !isCod && !isPaid;
    const ordItems = lastOrder?.items || [];
    const cleanThankYou = String(t.thankYouOrder || '').replace(/[!។.]+$/, '');

    if (isAwaitingPayment) {
      return (
        <main className="page-container confirmation-page confirm-shell">
          <div className="khqr-gateway-topbar">
            <button type="button" className="checkout-back-link" onClick={handleCancelKhqrPayment}>
              ← {lang === 'km' ? 'បោះបង់ & ត្រឡប់ទៅ Checkout' : 'Cancel & Back to Checkout'}
            </button>
            <div className="checkout-stepper" aria-label="Payment progress">
              <span className="is-done"><i>✓</i> {t.bag}</span>
              <span className="step-sep" />
              <span className="is-done"><i>✓</i> {t.checkoutTitle}</span>
              <span className="step-sep" />
              <span className="is-active"><i>3</i> {lang === 'km' ? 'ស្កេនបង់ប្រាក់' : 'Scan to Pay'}</span>
            </div>
          </div>

          <div className="confirm-grid khqr-gateway-grid">
            <div className="confirm-receipt-col">
              <section className="confirm-card">
                <div className="confirm-card-head">
                  <div>
                    <p className="eyebrow" style={{ marginBottom: '4px' }}>
                      {lang === 'km' ? 'ដំណាក់កាលទូទាត់ប្រាក់ · BAKONG KHQR' : 'PAYMENT CHECKOUT · BAKONG KHQR'}
                    </p>
                    <h2>{lang === 'km' ? 'សូមស្កេនទូទាត់ប្រាក់ដើម្បីបញ្ជាក់ការកុម្ម៉ង់' : 'Complete payment to confirm your order'}</h2>
                  </div>
                  <span className="status-pill pending">{lang === 'km' ? 'រង់ចាំបង់ប្រាក់' : 'Pending'}</span>
                </div>

                <div className="order-details-card">
                  <div className="order-details-row">
                    <span>{t.orderNumberLabel}</span>
                    <span style={{ color: 'var(--blue-primary)' }}>#{activeCode}</span>
                  </div>
                  <div className="order-details-row">
                    <span>{t.recipientLabel}</span>
                    <span>{lastOrder?.customerName} · {lastOrder?.customerPhone}</span>
                  </div>
                  <div className="order-details-row">
                    <span>{t.destinationLabel}</span>
                    <span>{[lastOrder?.customerAddress, lastOrder?.customerDistrict, lastOrder?.selectedProvince].filter(Boolean).join(', ')}</span>
                  </div>
                  <div className="order-details-row">
                    <span>{t.carrierLabel}</span>
                    <span>{lastOrder?.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}</span>
                  </div>
                </div>
              </section>

              <section className="confirm-card">
                <div className="confirm-card-head">
                  <h2>{lang === 'km' ? 'សរុបទំនិញត្រូវបង់ប្រាក់' : 'Payment Summary'}</h2>
                  <small>{ordItems.length} {lang === 'km' ? 'មុខ' : 'items'}</small>
                </div>

                {ordItems.length > 0 && (
                  <div className="confirm-items-list">
                    {ordItems.map((it, idx) => (
                      <div className="confirm-item-row" key={`${it.productId ?? it.id ?? idx}`}>
                        {it.image && <img src={it.image} alt={it.name} />}
                        <div className="confirm-item-info">
                          <strong>{lang === 'km' ? (it.nameKm || it.name) : it.name}</strong>
                          <small>{[it.color, `Qty ${it.quantity}`].filter(Boolean).join(' · ')}</small>
                        </div>
                        <span>{money(Number(it.price || 0) * Number(it.quantity || 1))}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="confirm-totals">
                  {lastOrder?.subtotal != null && (
                    <div><span>{t.subtotal}</span><span>{money(lastOrder.subtotal)}</span></div>
                  )}
                  {Number(lastOrder?.discount) > 0 && (
                    <div className="discount-note"><span>{t.discount}</span><span>−{money(lastOrder.discount)}</span></div>
                  )}
                  <div>
                    <span>{t.shipping}</span>
                    <span>{Number(lastOrder?.shippingFee || 0) === 0 ? (lang === 'km' ? 'ឥតគិតថ្លៃ (Free)' : 'Free') : money(lastOrder?.shippingFee)}</span>
                  </div>
                  <div className="is-grand">
                    <span>{t.total}</span>
                    <span>
                      <strong>{money(lastOrder?.total || 0)}</strong>
                      <small> ≈ {toRiel(lastOrder?.total || 0)}</small>
                    </span>
                  </div>
                </div>
              </section>
            </div>

            <aside className="confirm-pay-col">
              <div className="confirm-khqr-wrap">
                {KhqrCard({ amount: lastOrder?.total || 0, orderId: activeCode })}
                {(!khqrSession?.autoVerifyEnabled || khqrTokenError) && (
                  <a href="https://t.me/localbrand_kh" target="_blank" rel="noreferrer" className="telegram-cta" style={{ width: '100%' }}>
                    {t.sendTelegramSlip}
                  </a>
                )}
              </div>
            </aside>
          </div>
        </main>
      );
    }

    return (
      <main className="page-container confirmation-page confirm-shell">
        <div className="confirm-banner">
          <div className="confirm-banner-left">
            <div className="confirmation-mark is-paid">
              <Icon name="check" size={30} />
            </div>
            <div>
              <p className="eyebrow">
                {isPaid
                  ? (lang === 'km' ? 'បានទូទាត់ប្រាក់រួចរាល់ · ORDER CONFIRMED' : 'PAYMENT SUCCESSFUL · ORDER CONFIRMED')
                  : t.orderConfirmed}
              </p>
              <h1>
                {isPaid
                  ? (lang === 'km' ? 'បានទូទាត់ប្រាក់រួចរាល់' : 'Payment Successful')
                  : cleanThankYou}
                <span>.</span>
              </h1>
              <p className="confirmation-copy">
                {lang === 'km'
                  ? `អរគុណ! យើងខ្ញុំបានទទួល${isPaid ? 'ការទូទាត់តាម Bakong KHQR និង' : ''}ការកុម្ម៉ង់របស់អ្នករួចរាល់ហើយ កំពុងរៀបចំផ្ញើតាម ${lastOrder?.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}។`
                  : `Thank you! We received your ${isPaid ? 'Bakong KHQR payment and ' : ''}order and are preparing shipment via ${lastOrder?.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}.`}
              </p>
            </div>
          </div>

          <div className="confirm-ref-box">
            <span>{t.orderNumberLabel}</span>
            <button
              type="button"
              className="confirm-ref-copy"
              onClick={() => copyTextToClipboard(activeCode, `#${activeCode} copied`)}
              title="Click to copy order number"
            >
              <strong>#{activeCode}</strong>
              <Icon name="copy" size={15} />
            </button>
            <div className="confirm-ref-badges">
              <span className={`status-pill ${isPaid ? 'paid' : 'processing'}`}>
                {isPaid ? (lang === 'km' ? 'បានទូទាត់' : 'Paid') : 'COD'}
              </span>
              <span className={`status-pill ${String(lastOrder?.status || 'Processing').toLowerCase()}`}>
                {lastOrder?.status || 'Processing'}
              </span>
            </div>
          </div>
        </div>

        <div className="confirm-grid">
          <div className="confirm-receipt-col">
            <section className="confirm-card">
              <div className="confirm-card-head">
                <h2>{lang === 'km' ? 'ព័ត៌មានដឹកជញ្ជូន' : 'Delivery Details'}</h2>
                <span className={`badge-carrier ${lastOrder?.shippingCarrier === 'VET' ? 'badge-vet' : 'badge-jnt'}`}>
                  {lastOrder?.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}
                </span>
              </div>
              <div className="order-details-card">
                <div className="order-details-row">
                  <span>{t.recipientLabel}</span>
                  <span>{lastOrder?.customerName} · {lastOrder?.customerPhone}</span>
                </div>
                <div className="order-details-row">
                  <span>{t.destinationLabel}</span>
                  <span>{[lastOrder?.customerAddress, lastOrder?.customerDistrict, lastOrder?.selectedProvince].filter(Boolean).join(', ')}</span>
                </div>
                <div className="order-details-row">
                  <span>{t.paymentLabel}</span>
                  <span>{isPaid ? 'KHQR (Bakong)' : 'Cash on Delivery (COD)'}</span>
                </div>
                {lastOrder?.customerNote && (
                  <div className="order-details-row">
                    <span>{lang === 'km' ? 'កំណត់ចំណាំ' : 'Note'}</span>
                    <span>{lastOrder.customerNote}</span>
                  </div>
                )}
              </div>
            </section>

            <section className="confirm-card">
              <div className="confirm-card-head">
                <h2>{lang === 'km' ? 'បញ្ជីទំនិញ & វិក្កយបត្រ' : 'Items & Receipt'}</h2>
                <small>{ordItems.length} {lang === 'km' ? 'មុខ' : 'items'}</small>
              </div>

              {ordItems.length > 0 && (
                <div className="confirm-items-list">
                  {ordItems.map((it, idx) => (
                    <div className="confirm-item-row" key={`${it.productId ?? it.id ?? idx}`}>
                      {it.image && <img src={it.image} alt={it.name} />}
                      <div className="confirm-item-info">
                        <strong>{lang === 'km' ? (it.nameKm || it.name) : it.name}</strong>
                        <small>{[it.color, `Qty ${it.quantity}`].filter(Boolean).join(' · ')}</small>
                      </div>
                      <span>{money(Number(it.price || 0) * Number(it.quantity || 1))}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="confirm-totals">
                {lastOrder?.subtotal != null && (
                  <div><span>{t.subtotal}</span><span>{money(lastOrder.subtotal)}</span></div>
                )}
                {Number(lastOrder?.discount) > 0 && (
                  <div className="discount-note"><span>{t.discount}</span><span>−{money(lastOrder.discount)}</span></div>
                )}
                {lastOrder?.shippingFee != null && (
                  <div><span>{t.shipping}</span><span>{Number(lastOrder.shippingFee) === 0 ? 'Free' : money(lastOrder.shippingFee)}</span></div>
                )}
                <div className="is-grand">
                  <span>{t.total}</span>
                  <span>
                    <strong>{money(lastOrder?.total || 0)}</strong>
                    <small> ≈ {toRiel(lastOrder?.total || 0)}</small>
                  </span>
                </div>
              </div>
            </section>

            <div className="confirm-actions">
              <button type="button" className="button button-dark" onClick={() => { setAccountSection('My orders'); go('account'); }}>
                {t.myOrders}
              </button>
              <button type="button" className="button button-outline" onClick={() => openShop()}>
                {t.continueShopping} <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>

          <aside className="confirm-pay-col">
            {isPaid ? (
              <div className="khqr-paid-card">
                <div className="khqr-paid-icon"><Icon name="check" size={28} /></div>
                <h3>{lang === 'km' ? 'បានទូទាត់ប្រាក់រួចរាល់!' : 'Payment Successful!'}</h3>
                <p>
                  {lang === 'km'
                    ? `ទទួលបាន ${money(lastOrder.total)} (${toRiel(lastOrder.total)}) សម្រាប់ការកុម្ម៉ង់ #${activeCode}`
                    : `Received ${money(lastOrder.total)} (${toRiel(lastOrder.total)}) for Order #${activeCode}`}
                </p>
                <div className="khqr-paid-meta">
                  {lastOrder.payerAccountId && <span>From: <strong>{lastOrder.payerAccountId}</strong></span>}
                  {lastOrder.paidAt && <span>Paid at: <strong>{new Date(lastOrder.paidAt).toLocaleString()}</strong></span>}
                  {lastOrder.khqrHash && <span>Tx: <code>{lastOrder.khqrHash.slice(0, 16)}…</code></span>}
                </div>
              </div>
            ) : (
              <div className="confirm-cod-card">
                <span className="badge-carrier badge-cod">Cash on Delivery</span>
                <h3>{lang === 'km' ? 'ទូទាត់សាច់ប្រាក់ពេលទទួលទំនិញ' : 'Pay Cash on Delivery'}</h3>
                <p>{t.codNote}</p>
                <div className="confirm-cod-amount">
                  <span>{lang === 'km' ? 'ទឹកប្រាក់ត្រូវត្រៀម' : 'Amount Due'}</span>
                  <strong>{money(lastOrder?.total || 0)}</strong>
                  <small>≈ {toRiel(lastOrder?.total || 0)}</small>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    );
  };

  const adminLogout = () => {
    setAdminAuthenticated(false);
    setAdminToken('');
    setAdminOverview(null);
    localStorage.removeItem('localbrand-admin-token');
    setNotice(lang === 'km' ? 'បានចាកចេញពី Admin' : 'Signed out of Admin');
    go('admin-login');
  };

  const AdminLoginPage = () => (
    <main className="admin-login-page">
      <div className="hero-glow-orb hero-glow-orb-1" />
      <div className="hero-glow-orb hero-glow-orb-2" />
      <div className="admin-login-topbar">
        <button
          type="button"
          className="admin-ghost-pill"
          onClick={() => setLang((curr) => curr === 'km' ? 'en' : 'km')}
        >
          {lang === 'km' ? '🇰🇭 ខ្មែរ' : '🇺🇸 English'}
        </button>
        <button
          type="button"
          className="admin-ghost-pill"
          onClick={() => setTheme((curr) => curr === 'light' ? 'dark' : 'light')}
        >
          {theme === 'light' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>
      <div className="admin-login-card animate-scale-up">
        <div className="admin-login-shield">
          <Icon name="shield" size={26} />
        </div>
        <button type="button" className="admin-login-brand" onClick={() => go('home')}>
          localbrand<span>.</span>
        </button>
        <div className="admin-login-badge">
          STUDIO ADMIN PORTAL · {backendStatus.dbConnected ? 'MONGODB LIVE' : 'NODE.JS API'}
        </div>
        <h1>{lang === 'km' ? 'សូមស្វាគមន៍ Admin' : 'Admin Sign In'}<span>.</span></h1>
        <p className="admin-login-copy">
          {lang === 'km' ? 'ចូលគ្រប់គ្រងហាង ទំនិញ ការកុម្ម៉ង់ និងប្រព័ន្ធទូទាត់ KHQR។' : 'Authenticate to access real-time orders, inventory & analytics.'}
        </p>

        {adminLoginError && (
          <div className="admin-login-error" role="alert">
            <span>⚠️</span> {adminLoginError}
          </div>
        )}

        <form onSubmit={handleAdminLogin}>
          <label>
            {lang === 'km' ? 'អ៊ីមែល (Admin Email)' : 'Admin Email'}
            <input name="email" required type="email" autoComplete="username" defaultValue="admin@localbrand.com.kh" placeholder="admin@localbrand.com.kh" />
          </label>
          <label>
            {lang === 'km' ? 'ពាក្យសម្ងាត់ (Password)' : 'Password'}
            <div className="admin-password-wrap">
              <input
                name="password"
                required
                type={showAdminPassword ? 'text' : 'password'}
                minLength="6"
                autoComplete="current-password"
                placeholder="••••••••"
              />
              <button
                type="button"
                className="admin-eye-btn"
                aria-label="Toggle password visibility"
                onClick={() => setShowAdminPassword((prev) => !prev)}
              >
                <Icon name="eye" size={18} />
              </button>
            </div>
          </label>
          <button className="button button-dark full-button" type="submit">
            {lang === 'km' ? 'ចូលប្រព័ន្ធគ្រប់គ្រង' : 'Sign in to Studio'} <Icon name="arrow" size={16} />
          </button>
        </form>
        <button type="button" className="admin-login-back-btn" onClick={() => go('home')}>
          ← {lang === 'km' ? 'ត្រឡប់ទៅកាន់ហាងទំនិញវិញ' : 'Back to storefront'}
        </button>
      </div>
    </main>
  );

  const AdminPage = () => {
    if (backendStatus.online && !adminToken) {
      return AdminLoginPage();
    }

    const liveOrders = adminOverview?.orders || [];
    const livePendingSessions = adminOverview?.pendingSessions || [];
    const liveProducts = adminOverview?.products || products;
    const liveCustomers = adminOverview?.customers || [];
    const liveSubscribers = adminOverview?.subscribers || [];
    const metrics = adminOverview?.metrics;

    const totalOrders = metrics?.ordersCount ?? liveOrders.length;
    const vetCount = metrics?.vetCount ?? 0;
    const jntCount = metrics?.jntCount ?? 0;
    const carrierTotal = Math.max(1, vetCount + jntCount);
    const vetPct = Math.round((vetCount / carrierTotal) * 100);
    const jntPct = vetCount + jntCount > 0 ? 100 - vetPct : 0;

    const prepaidCount = metrics?.prepaidCount ?? 0;
    const codCount = metrics?.codCount ?? 0;
    const payTotal = Math.max(1, prepaidCount + codCount);
    const prepaidPct = Math.round((prepaidCount / payTotal) * 100);
    const codPct = prepaidCount + codCount > 0 ? 100 - prepaidPct : 0;

    const activeOrdersList = liveOrders.filter((o) => o.status !== 'Cancelled');
    const paidSales = activeOrdersList
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingSales = activeOrdersList
      .filter((o) => o.paymentStatus !== 'Paid')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const avgOrderValue = activeOrdersList.length > 0
      ? (metrics?.totalSales ?? 0) / activeOrdersList.length
      : (totalOrders > 0 ? (metrics?.totalSales ?? 0) / totalOrders : 0);

    const lowStockProducts = liveProducts.filter((p) => Number(p.stock) <= 10);

    // Build dynamic SVG chart coordinates from recent non-cancelled orders
    const chartOrders = activeOrdersList.slice(0, 6).reverse();
    const chartValues = chartOrders.length >= 2
      ? chartOrders.map((o) => Number(o.total || 0))
      : [48, 86, 72, 134, 168, Math.max(40, metrics?.totalSales ?? 195)];
    const maxChartVal = Math.max(1, ...chartValues);
    const chartPoints = chartValues.map((val, idx) => {
      const x = Math.round((idx / Math.max(1, chartValues.length - 1)) * 560) + 20;
      const y = Math.round(148 - (val / maxChartVal) * 118);
      return {
        x,
        y,
        val,
        label: chartOrders[idx] ? `#${chartOrders[idx].orderNumber}` : `W${idx + 1}`,
      };
    });
    const chartLinePath = chartPoints.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.x} ${pt.y}`).join(' ');
    const chartAreaPath = `${chartLinePath} L${chartPoints[chartPoints.length - 1].x} 180 L${chartPoints[0].x} 180 Z`;

    const adminTabLabels = {
      Overview: lang === 'km' ? 'ទិដ្ឋភាពទូទៅ' : 'Dashboard',
      Products: lang === 'km' ? 'ទំនិញ' : 'Products',
      Categories: lang === 'km' ? 'ប្រភេទទំនិញ' : 'Categories',
      Orders: lang === 'km' ? 'ការកុម្ម៉ង់' : 'Orders',
      Customers: lang === 'km' ? 'អតិថិជន' : 'Customers',
      Payments: lang === 'km' ? 'ការទូទាត់ប្រាក់' : 'Payments',
      Reviews: lang === 'km' ? 'មតិអតិថិជន' : 'Reviews',
      Promotions: lang === 'km' ? 'ប្រូម៉ូសិន' : 'Promotions',
      CMS: lang === 'km' ? 'រូបភាព & ទំព័រហាង' : 'Storefront Media',
      Reports: lang === 'km' ? 'របាយការណ៍' : 'Reports',
      Settings: lang === 'km' ? 'ការកំណត់' : 'Settings',
    };

    const adminIconMap = {
      Overview: 'dashboard',
      Products: 'box',
      Categories: 'tag',
      Orders: 'truck',
      Customers: 'users',
      Payments: 'card',
      Reviews: 'spark',
      Promotions: 'tag',
      CMS: 'image',
      Reports: 'chart',
      Settings: 'settings',
    };

    const filteredAdminProducts = liveProducts.filter((p) => {
      if (adminProductFilter === 'All') return true;
      if (adminProductFilter === 'Low Stock') return Number(p.stock) <= 10;
      return p.category === adminProductFilter;
    });

    const filteredAdminOrders = liveOrders.filter((o) => {
      if (adminOrderFilter === 'All') return true;
      if (adminOrderFilter === 'Pending Payment') {
        return (o.paymentStatus || 'Pending') === 'Pending' && o.status !== 'Cancelled';
      }
      return o.status === adminOrderFilter;
    });

    const buildOrderRows = (list) => list.map((o) => [
      {
        type: 'orderRef',
        order: o,
        orderNumber: o.orderNumber,
        createdAt: o.createdAt,
        text: `#${o.orderNumber} ${o.customerName} ${o.customerPhone || ''}`,
      },
      {
        type: 'customerCell',
        name: o.customerName,
        phone: o.customerPhone,
        province: o.selectedProvince?.split(' ')[0] || 'KH',
        text: `${o.customerName} ${o.customerPhone || ''} ${o.selectedProvince || ''}`,
      },
      {
        type: 'carrierBadge',
        carrier: o.shippingCarrier,
        text: o.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express',
      },
      o.paymentMethod,
      o.paymentStatus || 'Pending',
      { type: 'price', price: o.total, text: `${money(o.total)} ${toRiel(o.total)}` },
      o.status,
      { type: 'orderActions', order: o, isLive: backendStatus.dbConnected, text: 'View Delete' },
    ]);

    const previewOrderRow = [['#VET-KH10481', 'ចាន់ សុខា (Phnom Penh)', 'VET Express', 'ABA KHQR', 'Paid', '$273.00', 'Processing', 'Preview']];

    const recentOrderRows = liveOrders.length
      ? buildOrderRows(liveOrders.slice(0, 6))
      : (!backendStatus.dbConnected ? previewOrderRow : []);

    const fullOrderRows = liveOrders.length
      ? buildOrderRows(filteredAdminOrders)
      : (!backendStatus.dbConnected && adminOrderFilter === 'All' ? previewOrderRow : []);

    const data = {
      Products: {
        description: lang === 'km' ? 'បន្ថែម កែសម្រួល និងគ្រប់គ្រងស្តុកទំនិញផ្ទាល់ក្នុង MongoDB Atlas។' : 'Create, edit, restock & manage your live MongoDB store catalog.',
        columns: ['Product', 'Category', 'Price', 'Stock', 'Status', ...(backendStatus.dbConnected ? ['Action'] : [])],
        rows: filteredAdminProducts.map((p) => [
          { type: 'product', id: p.id, name: p.name, nameKm: p.nameKm, image: p.image, color: p.color, text: `${p.name} ${p.nameKm || ''} ${p.color || ''}` },
          lang === 'km' ? (p.categoryKm || p.category) : p.category,
          { type: 'price', price: p.price, oldPrice: p.oldPrice, text: `${money(p.price)} ${toRiel(p.price)}` },
          { type: 'stockEdit', product: p, count: p.stock, isLive: backendStatus.dbConnected, text: String(p.stock) },
          p.tag,
          ...(backendStatus.dbConnected ? [{ type: 'productActions', product: p, text: 'Edit Delete' }] : []),
        ]),
      },
      Categories: {
        description: lang === 'km' ? 'ចុចលើប្រភេទណាមួយ ដើម្បីចូលទៅមើលបញ្ជីទំនិញក្នុងប្រភេទនោះ។' : 'Click a category row to jump directly to matching inventory.',
        columns: ['Category', 'Products', 'Low Stock', 'Visibility', 'Action'],
        rows: ['Bags', 'Clothing', 'Shoes', 'Accessories', 'Travel'].map((cat) => {
          const items = liveProducts.filter((p) => p.category === cat);
          const low = items.filter((p) => Number(p.stock) <= 10).length;
          return [
            cat,
            `${items.length} items`,
            low > 0 ? `${low} low` : 'Healthy',
            'Published',
            { type: 'categoryAction', category: cat, text: cat },
          ];
        }),
      },
      Orders: {
        description: lang === 'km' ? 'គ្រប់គ្រងការកុម្ម៉ង់ VET Express & J&T Express និងចម្លងប័ណ្ណដឹកជញ្ជូន។' : 'Fulfill live VET Express & J&T orders, update status & copy shipping slips.',
        columns: ['Order', 'Customer', 'Carrier', 'Method', 'Payment Status', 'Total', 'Status', 'Action'],
        rows: fullOrderRows,
      },
      Customers: {
        description: lang === 'km' ? 'បញ្ជីអតិថិជន និងការចំណាយសរុបពីការកុម្ម៉ង់។' : 'Customer directory aggregated from active store orders.',
        columns: ['Customer', 'Phone / Telegram', 'Province', 'Orders', 'Spent'],
        rows: liveCustomers.length
          ? liveCustomers.map((c) => [
            c.name,
            { type: 'copyTextCell', value: c.phone, text: c.phone },
            c.province,
            `${c.ordersCount || 1}x`,
            { type: 'price', price: c.spent, text: `${money(c.spent)} ${toRiel(c.spent)}` },
          ])
          : (!backendStatus.dbConnected ? [['ចាន់ សុខា', '012 888 999', 'Phnom Penh', '2x', '$482.00']] : []),
      },
      Payments: {
        description: lang === 'km' ? 'ផ្ទៀងផ្ទាត់ការទូទាត់ KHQR, ABA, ACLEDA និង COD។' : 'Reconcile KHQR, ABA, ACLEDA, and Cash-on-Delivery payments.',
        columns: ['Order', 'Customer', 'Method', 'Amount', 'Payment Status', 'Action'],
        rows: liveOrders.length
          ? liveOrders.map((o) => [
            { type: 'orderRef', order: o, orderNumber: o.orderNumber, createdAt: o.createdAt, text: `#${o.orderNumber} ${o.customerName}` },
            o.customerName,
            o.paymentMethod,
            { type: 'price', price: o.total, text: `${money(o.total)} ${toRiel(o.total)}` },
            o.paymentStatus || 'Pending',
            { type: 'orderActions', order: o, isLive: false, text: 'View' },
          ])
          : (!backendStatus.dbConnected ? [['#VET-KH10481', 'ចាន់ សុខា', 'KHQR', '$273.00', 'Paid', 'Preview']] : []),
      },
      Reviews: {
        description: lang === 'km' ? 'មតិយោបល់ និងការវាយតម្លៃរបស់អតិថិជន។' : 'Customer reviews & verified feedback.',
        columns: ['Customer', 'Product', 'Rating', 'Date', 'Status'],
        rows: [['សុខា ភ្នំពេញ', 'The Everyday Tote', '★★★★★', 'Today', 'Published'], ['វិសាល សៀមរាប', 'Everyday Mini Crossbody', '★★★★☆', 'Yesterday', 'Pending']],
      },
      Promotions: {
        description: lang === 'km' ? `កូដបញ្ចុះតម្លៃ និងអ្នកតាមដានថ្មីចំនួន ${liveSubscribers.length} នាក់។` : `Promo campaigns & ${liveSubscribers.length} newsletter subscribers.`,
        columns: ['Code / Subscriber', 'Offer / Contact', 'Locale', 'Status', 'Action'],
        rows: [
          ['WELCOME10', '10% off first order', 'ALL', 'Active', { type: 'copyAction', value: 'WELCOME10', label: lang === 'km' ? 'ចម្លង' : 'Copy', text: 'WELCOME10' }],
          ...liveSubscribers.slice(0, 50).map((s) => [
            'Subscriber',
            s.contact,
            s.lang?.toUpperCase() || 'KM',
            'Active',
            { type: 'copyAction', value: s.contact, label: lang === 'km' ? 'ចម្លង' : 'Copy', text: s.contact },
          ]),
        ],
      },
      CMS: {
        description: lang === 'km' ? 'ការកំណត់ទំព័រសំខាន់ៗក្នុងហាង។' : 'Content management across storefront pages.',
        columns: ['Page', 'Last updated', 'Visibility'],
        rows: [['Home banner', 'Today', 'Published'], ['About us', 'Sep 28, 2026', 'Published'], ['Cambodia Delivery Policy', 'Today', 'Published']],
      },
      Reports: {
        description: lang === 'km' ? 'របាយការណ៍លក់ និងការដឹកជញ្ជូនផ្ទាល់ពី MongoDB។' : 'Live MongoDB sales, payment collection & courier analytics.',
        columns: ['Report', 'Metric', 'Result', 'Breakdown'],
        rows: [
          ['Total Revenue', 'Non-Cancelled Orders', money(metrics?.totalSales ?? 0), toRiel(metrics?.totalSales ?? 0)],
          ['Paid Revenue', 'Collected Payments', money(paidSales), toRiel(paidSales)],
          ['Pending COD / Unpaid', 'Awaiting Settlement', money(pendingSales), toRiel(pendingSales)],
          ['VET vs J&T', 'Courier Split', `${vetCount} VET · ${jntCount} J&T`, `${vetPct}% / ${jntPct}%`],
          ['Payment Ratio', 'Prepaid vs COD', `${prepaidCount} KHQR/Bank · ${codCount} COD`, `${prepaidPct}% / ${codPct}%`],
        ],
      },
      Settings: {
        description: lang === 'km' ? 'កំណត់គណនី Bakong KHQR ពិតប្រាកដ និងព័ត៌មានតភ្ជាប់ Server។' : 'Configure live Bakong KHQR receiving account & API connectivity.',
        columns: ['Setting', 'Current value', 'Status'],
        rows: [
          ['Node.js Backend API', backendStatus.online ? 'Connected (Express API)' : 'Not Running', backendStatus.online ? 'Active' : 'Pending'],
          ['MongoDB Atlas', backendStatus.dbConnected ? 'local.yyvs10a.mongodb.net' : 'Needs <db_password> in backend/.env', backendStatus.dbConnected ? 'Published' : 'Pending'],
          ['Bakong KHQR Account', bakongDraft.bakongAccountId || 'Not configured yet', bakongDraft.bakongAccountId ? 'Active' : 'Pending'],
          [
            'Bakong Auto-Verify API',
            bakongDraft.hasApiToken
              ? `${bakongDraft.tokenExpired ? 'EXPIRED' : 'Active'} (${bakongDraft.apiTokenMask})${bakongDraft.tokenExpiresAt ? ` · exp ${new Date(bakongDraft.tokenExpiresAt).toLocaleDateString()}` : ''}`
              : 'Needs Developer Token',
            bakongDraft.hasApiToken && !bakongDraft.tokenExpired ? 'Active' : 'Pending',
          ],
          ['Admin Route', `${basePath}/admin`, 'Active'],
          [
            'Telegram Order Alerts',
            telegramDraft.configured
              ? `${telegramDraft.enabled ? 'Enabled' : 'Paused'} · Chat ${telegramDraft.chatId} (${telegramDraft.botTokenMask})`
              : 'Needs Bot Token & Chat ID',
            telegramDraft.configured && telegramDraft.enabled ? 'Active' : 'Pending',
          ],
          ['Delivery Partners', 'VET Express & J&T Express (25 Provinces)', 'Configured'],
        ],
      },
    };

    const rawSectionData = data[adminSection];
    const query = adminSearch.trim().toLowerCase();
    const sectionData = rawSectionData
      ? {
        ...rawSectionData,
        rows: query
          ? rawSectionData.rows.filter((r) => r.some((cell) => String(cell?.text ?? cell).toLowerCase().includes(query)))
          : rawSectionData.rows,
      }
      : null;

    const overviewOrdersData = {
      ...data.Orders,
      rows: query
        ? recentOrderRows.filter((r) => r.some((cell) => String(cell?.text ?? cell).toLowerCase().includes(query)))
        : recentOrderRows,
    };

    return (
      <div className="admin-layout">
        {adminMobileOpen && (
          <div className="admin-drawer-backdrop" onClick={() => setAdminMobileOpen(false)} />
        )}
        <aside className={`admin-sidebar ${adminMobileOpen ? 'is-open' : ''}`}>
          <div className="admin-sidebar-head">
            <button className="admin-brand" onClick={() => go('home')}>
              localbrand<span>.</span><small>STUDIO ADMIN</small>
            </button>
            <button className="admin-drawer-close" aria-label="Close sidebar" onClick={() => setAdminMobileOpen(false)}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <p className="admin-sidebar-label">{lang === 'km' ? 'ម៉ឺនុយគ្រប់គ្រង' : 'WORKSPACE'}</p>
          <nav>
            {adminLinks.map(([sectionKey]) => (
              <button
                key={sectionKey}
                className={adminSection === sectionKey ? 'admin-link-active' : ''}
                onClick={() => {
                  setAdminSection(sectionKey);
                  setConfirmDeleteProdId(null);
                  setConfirmDeleteOrder(null);
                  setAdminMobileOpen(false);
                }}
              >
                <span className="admin-link-icon"><Icon name={adminIconMap[sectionKey] || 'dashboard'} size={17} /></span>
                <span>{adminTabLabels[sectionKey] || sectionKey}</span>
                {sectionKey === 'Orders' && <span className="admin-nav-count">{liveOrders.length || 0}</span>}
                {sectionKey === 'Products' && <span className="admin-nav-count is-soft">{liveProducts.length}</span>}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-bottom">
            <div className="admin-profile">
              <span className="admin-avatar">A</span>
              <span><strong>Admin Studio</strong><small>Node.js + MongoDB</small></span>
            </div>
            <div className="admin-sidebar-actions">
              <button className="back-to-store" onClick={() => go('home')}>← {lang === 'km' ? 'ហាង' : 'Storefront'}</button>
              <button className="admin-signout-btn" onClick={adminLogout}>
                <Icon name="logout" size={15} /> {lang === 'km' ? 'ចេញ' : 'Sign out'}
              </button>
            </div>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div className="admin-topbar-left">
              <button className="admin-mobile-toggle" aria-label="Open sidebar" onClick={() => setAdminMobileOpen(true)}>
                <Icon name="menu" size={20} />
              </button>
              <div className="admin-breadcrumb">
                <span>Studio</span> / <strong>{adminTabLabels[adminSection] || adminSection}</strong>
              </div>
            </div>

            <div className="admin-topbar-search">
              <Icon name="search" size={15} />
              <input
                aria-label="Filter table"
                placeholder={lang === 'km' ? 'ស្វែងរកទំនិញ លេខកុម្ម៉ង់ ឬអតិថិជន...' : 'Search orders, products, phone...'}
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
              />
              {adminSearch && (
                <button
                  type="button"
                  className="admin-search-clear"
                  aria-label="Clear search"
                  onClick={() => setAdminSearch('')}
                >
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>

            <div className="admin-top-actions">
              <span className={`admin-store-status ${backendStatus.dbConnected ? 'is-live' : ''}`}>
                <i /> {backendStatus.dbConnected ? 'MongoDB Atlas' : 'Preview'}
              </span>
              <button
                type="button"
                className={`admin-icon-pill admin-refresh-btn ${adminRefreshing ? 'is-spinning' : ''}`}
                title={lang === 'km' ? 'ផ្ទុកទិន្នន័យថ្មីពី MongoDB' : 'Refresh live data'}
                aria-label="Refresh live data"
                onClick={handleManualAdminRefresh}
                disabled={adminRefreshing}
              >
                <Icon name="refresh" size={15} />
              </button>
              <button type="button" className="admin-icon-pill" title="Switch language" onClick={() => setLang((c) => c === 'km' ? 'en' : 'km')}>
                {lang === 'km' ? '🇰🇭' : '🇺🇸'}
              </button>
              <button type="button" className="admin-icon-pill" title="Toggle theme" onClick={() => setTheme((c) => c === 'light' ? 'dark' : 'light')}>
                {theme === 'light' ? '☀️' : '🌙'}
              </button>
              <button type="button" onClick={() => go('home')}>{lang === 'km' ? 'មើលហាង' : 'View store'} ↗</button>
              <button type="button" className="admin-top-logout" onClick={adminLogout}>{lang === 'km' ? 'ចាកចេញ' : 'Log out'}</button>
            </div>
          </header>

          <div className="admin-content">
            {!backendStatus.dbConnected && (
              <div className="admin-db-banner">
                <span>
                  {backendStatus.online
                    ? `⚠️ Node.js API is running, but MongoDB Atlas needs your password: ${backendStatus.dbError || 'Update MONGODB_URI in backend/.env and restart server.'}`
                    : 'ℹ️ Running in offline preview mode. Start backend server to sync live MongoDB Atlas data.'}
                </span>
              </div>
            )}

            <div className="admin-page-title">
              <div>
                <p className="eyebrow">LOCALBRAND STUDIO · CAMBODIA</p>
                <h1>{adminTabLabels[adminSection] || adminSection}<span>.</span></h1>
                <p>
                  {adminSection === 'Overview'
                    ? (lang === 'km' ? 'ទិន្នន័យលក់ និងការដឹកជញ្ជូនផ្ទាល់ពី MongoDB Atlas។' : 'Real-time store metrics, inventory & order fulfillment synced with MongoDB.')
                    : sectionData?.description}
                </p>
              </div>
              <div className="admin-title-actions">
                {adminSection === 'Overview' && (
                  <button type="button" className="admin-secondary-btn" onClick={() => setAdminSection('CMS')}>
                    <Icon name="image" size={15} /> {lang === 'km' ? 'កែរូបភាពហាង' : 'Storefront Media'}
                  </button>
                )}
                {adminSection === 'CMS' && (
                  <button
                    type="button"
                    className="admin-add-btn"
                    disabled={savingCms}
                    onClick={() => handleSaveCmsMedia()}
                  >
                    <Icon name="check" size={15} /> {savingCms ? (lang === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...') : (lang === 'km' ? 'រក្សាទុករូបភាពទាំងអស់' : 'Save Storefront Media')}
                  </button>
                )}
                {backendStatus.dbConnected && (adminSection === 'Overview' || adminSection === 'Products' || adminSection === 'Categories') && (
                  <button type="button" className="admin-add-btn" onClick={() => openProductEditor(null)}>
                    + {lang === 'km' ? 'បន្ថែមទំនិញថ្មី' : 'Add Product'}
                  </button>
                )}
              </div>
            </div>

            {adminSection === 'Overview' ? (
              <>
                <div className="admin-metrics">
                  {[
                    [lang === 'km' ? 'ចំណូលសរុប' : 'Total Sales', money(metrics?.totalSales ?? 0), toRiel(metrics?.totalSales ?? 0), 'card', '01', () => setAdminSection('Reports')],
                    [lang === 'km' ? 'ការកុម្ម៉ង់' : 'Orders', String(totalOrders), `${vetCount} VET · ${jntCount} J&T`, 'truck', '02', () => { setAdminOrderFilter('All'); setAdminSection('Orders'); }],
                    [lang === 'km' ? 'ទំនិញក្នុងស្តុក' : 'Products', String(metrics?.productsCount ?? liveProducts.length), `${metrics?.lowStockCount ?? lowStockProducts.length} ${lang === 'km' ? 'ស្តុកជិតអស់' : 'low stock'}`, 'box', '03', () => { setAdminProductFilter((metrics?.lowStockCount ?? lowStockProducts.length) > 0 ? 'Low Stock' : 'All'); setAdminSection('Products'); }],
                    [lang === 'km' ? 'អតិថិជន' : 'Customers', String(metrics?.customersCount ?? 0), `${metrics?.subscribersCount ?? 0} ${lang === 'km' ? 'អ្នកតាមដាន' : 'subscribers'}`, 'users', '04', () => setAdminSection('Customers')],
                  ].map(([label, number, sub, iconName, index, onJump]) => (
                    <article
                      className="admin-metric admin-metric-clickable"
                      key={index}
                      onClick={onJump}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onJump(); }}
                    >
                      <div className="admin-metric-top">
                        <span className="admin-metric-icon"><Icon name={iconName} size={18} /></span>
                        <small>{index} →</small>
                      </div>
                      <span className="admin-metric-label">{label}</span>
                      <strong>{number}</strong>
                      <p className="admin-metric-sub">↗ {sub}</p>
                    </article>
                  ))}
                </div>

                <div className="admin-analytics-grid">
                  <section className="admin-panel admin-chart-card">
                    <div className="admin-panel-heading">
                      <div>
                        <h2>{lang === 'km' ? 'ចំណូល និងការកុម្ម៉ង់' : 'Revenue & Order Velocity'}</h2>
                        <p>{lang === 'km' ? 'សង្ខេបទិន្នន័យហិរញ្ញវត្ថុ USD & KHR' : 'Live trend across active orders in USD & Riel'}</p>
                      </div>
                      <div className="admin-chart-pills">
                        <span className="is-paid">{lang === 'km' ? 'បានបង់' : 'Paid'}: {money(paidSales)}</span>
                        <span>{lang === 'km' ? 'មធ្យម' : 'Avg'}: {money(avgOrderValue)}</span>
                      </div>
                    </div>
                    <div className="admin-chart-wrap">
                      <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="admin-area-svg" role="img" aria-label="Sales trajectory chart">
                        <defs>
                          <linearGradient id="adminBlueFill" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>
                        <path d={chartAreaPath} fill="url(#adminBlueFill)" />
                        <path d={chartLinePath} fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        {chartPoints.map((pt, idx) => (
                          <circle
                            key={`${pt.label}-${idx}`}
                            cx={pt.x}
                            cy={pt.y}
                            r={idx === chartPoints.length - 1 ? 6 : 4.5}
                            fill={idx === chartPoints.length - 1 ? '#2563eb' : '#ffffff'}
                            stroke={idx === chartPoints.length - 1 ? '#ffffff' : '#2563eb'}
                            strokeWidth="2.5"
                          >
                            <title>{`${pt.label}: ${money(pt.val)}`}</title>
                          </circle>
                        ))}
                      </svg>
                      <div className="admin-chart-labels">
                        {chartPoints.map((pt) => <span key={pt.label}>{pt.label}</span>)}
                      </div>
                    </div>
                  </section>

                  <section className="admin-panel admin-logistics-card">
                    <div className="admin-panel-heading">
                      <div>
                        <h2>{lang === 'km' ? 'ការដឹកជញ្ជូន & ការទូទាត់' : 'Cambodia Split'}</h2>
                        <p>VET Express vs J&T · KHQR vs COD</p>
                      </div>
                    </div>

                    <div className="admin-split-group">
                      <div className="admin-split-row">
                        <span>VET Express ({vetCount})</span>
                        <strong>{vetPct}%</strong>
                      </div>
                      <div className="admin-progress"><span style={{ width: `${vetPct}%`, background: '#dc2626' }} /></div>

                      <div className="admin-split-row">
                        <span>J&T Express ({jntCount})</span>
                        <strong>{jntPct}%</strong>
                      </div>
                      <div className="admin-progress"><span style={{ width: `${jntPct}%`, background: '#ea580c' }} /></div>

                      <div className="admin-split-row" style={{ marginTop: '14px' }}>
                        <span>KHQR / ABA / ACLEDA ({prepaidCount})</span>
                        <strong>{prepaidPct}%</strong>
                      </div>
                      <div className="admin-progress"><span style={{ width: `${prepaidPct}%`, background: '#2563eb' }} /></div>

                      <div className="admin-split-row">
                        <span>Cash on Delivery ({codCount})</span>
                        <strong>{codPct}%</strong>
                      </div>
                      <div className="admin-progress"><span style={{ width: `${codPct}%`, background: '#16a34a' }} /></div>
                    </div>

                    <div className="admin-mini-head">
                      <strong>{lowStockProducts.length ? (lang === 'km' ? 'ទំនិញស្តុកជិតអស់' : 'Low Stock Restock') : (lang === 'km' ? 'ទំនិញពេញនិយម' : 'Quick Inventory')}</strong>
                      <button type="button" onClick={() => setAdminSection('Products')}>
                        {lang === 'km' ? 'ទាំងអស់' : 'Manage'} →
                      </button>
                    </div>
                    <div className="admin-mini-products">
                      {(lowStockProducts.length ? lowStockProducts : liveProducts).slice(0, 3).map((p) => (
                        <div className="admin-mini-prod" key={p.id}>
                          <img src={p.image} alt="" />
                          <div>
                            <strong>{p.name}</strong>
                            <small>{p.stock} {lang === 'km' ? 'ក្នុងស្តុក' : 'in stock'}</small>
                          </div>
                          {backendStatus.dbConnected ? (
                            <div className="admin-mini-stock-btns">
                              <button type="button" onClick={() => handleQuickStockAdjust(p, 5)} title="+5 stock">+5</button>
                              <button type="button" onClick={() => openProductEditor(p)} title="Edit product">
                                <Icon name="edit" size={13} />
                              </button>
                            </div>
                          ) : (
                            <span>{money(p.price)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <section className="admin-panel" style={{ marginTop: '24px' }}>
                  <div className="admin-panel-heading">
                    <div>
                      <h2>{lang === 'km' ? 'ការកុម្ម៉ង់ថ្មីៗ' : 'Recent Orders'}</h2>
                      <p>{lang === 'km' ? 'ចុចលេខកុម្ម៉ង់ ដើម្បីមើលលម្អិត ឬប្តូរស្ថានភាពផ្ទាល់នៅទីនេះ។' : 'Click an order # to inspect items & copy courier slip, or update status inline.'}</p>
                    </div>
                    <button type="button" onClick={() => setAdminSection('Orders')}>{lang === 'km' ? 'មើលទាំងអស់' : 'All orders'} →</button>
                  </div>
                  {AdminTable({
                    data: overviewOrdersData,
                    interactiveOrders: backendStatus.dbConnected && liveOrders.length > 0,
                  })}
                </section>
              </>
            ) : adminSection === 'CMS' ? (
              <div className="admin-cms-wrap">
                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>{lang === 'km' ? 'រូបភាព Hero & Brand Story លើទំព័រដើម' : 'Homepage Hero & Brand Story Banners'}</h2>
                      <p>{lang === 'km' ? 'អ្នកអាចបង្ហោះរូបពីកុំព្យូទ័រ/ទូរស័ព្ទ ឬបិទភ្ជាប់ Link URL បានដោយផ្ទាល់។' : 'Upload photos directly from your device or paste any image URL.'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const reset = normalizeCmsClient(defaultCmsMedia);
                        setCmsDraft(reset);
                      }}
                    >
                      ↺ {lang === 'km' ? 'ដាក់រូបដើមវិញ' : 'Reset Draft to Defaults'}
                    </button>
                  </div>

                  <div className="admin-cms-banners">
                    <article className="admin-cms-card">
                      <div className="admin-cms-preview">
                        <img src={cmsDraft.heroImage || defaultCmsMedia.heroImage} alt="Hero banner preview" />
                        <span className="admin-cms-badge">HERO BANNER · 01</span>
                      </div>
                      <div className="admin-cms-body">
                        <h3>{lang === 'km' ? 'រូបភាពធំលើគេ (Hero Image)' : 'Homepage Hero Image'}</h3>
                        <p>{lang === 'km' ? 'បង្ហាញនៅផ្នែកខាងលើបំផុតនៃទំព័រដើម។' : 'Main visual shown at the top of the storefront.'}</p>
                        <label className="admin-cms-label">
                          {lang === 'km' ? 'ចំណងជើងលើរូប (ស្រេចចិត្ត)' : 'Hero Caption Badge (Optional)'}
                          <input
                            value={cmsDraft.heroCaption || ''}
                            placeholder={t.heroCaption}
                            onChange={(e) => setCmsDraft((c) => ({ ...c, heroCaption: e.target.value }))}
                          />
                        </label>
                        <label className="admin-cms-label">
                          {lang === 'km' ? 'តំណរូបភាព URL' : 'Image URL'}
                          <input
                            value={cmsDraft.heroImage || ''}
                            placeholder="https://..."
                            onChange={(e) => setCmsDraft((c) => ({ ...c, heroImage: e.target.value }))}
                          />
                        </label>
                        <div className="admin-cms-actions">
                          <label className="admin-upload-btn">
                            <Icon name="upload" size={14} />
                            <span>{uploadingMediaKey === 'heroImage' ? (lang === 'km' ? 'កំពុងអាន...' : 'Loading...') : (lang === 'km' ? 'ជ្រើសរូបពីម៉ាស៊ីន' : 'Upload Photo')}</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                handleMediaFileUpload(e.target.files?.[0], 'heroImage');
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="admin-view-btn"
                            onClick={() => setCmsDraft((c) => ({ ...c, heroImage: defaultCmsMedia.heroImage, heroCaption: '' }))}
                          >
                            ↺ {lang === 'km' ? 'លំនាំដើម' : 'Default'}
                          </button>
                        </div>
                      </div>
                    </article>

                    <article className="admin-cms-card">
                      <div className="admin-cms-preview">
                        <img src={cmsDraft.storyImage || defaultCmsMedia.storyImage} alt="Brand story preview" />
                        <span className="admin-cms-badge">BRAND STORY · STUDIO</span>
                      </div>
                      <div className="admin-cms-body">
                        <h3>{lang === 'km' ? 'រូបភាពផ្នែក Brand Story ("ទិញតិច. ស្រឡាញ់យូរអង្វែង.")' : 'Brand Story Banner Image'}</h3>
                        <p>{lang === 'km' ? 'បង្ហាញនៅផ្នែករឿងរ៉ាវម៉ាកយីហោលើទំព័រដើម។' : 'Displayed in the editorial "Buy less. Love longer." section.'}</p>
                        <label className="admin-cms-label">
                          {lang === 'km' ? 'តំណរូបភាព URL' : 'Image URL'}
                          <input
                            value={cmsDraft.storyImage || ''}
                            placeholder="https://..."
                            onChange={(e) => setCmsDraft((c) => ({ ...c, storyImage: e.target.value }))}
                          />
                        </label>
                        <div className="admin-cms-actions">
                          <label className="admin-upload-btn">
                            <Icon name="upload" size={14} />
                            <span>{uploadingMediaKey === 'storyImage' ? (lang === 'km' ? 'កំពុងអាន...' : 'Loading...') : (lang === 'km' ? 'ជ្រើសរូបពីម៉ាស៊ីន' : 'Upload Photo')}</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                handleMediaFileUpload(e.target.files?.[0], 'storyImage');
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            className="admin-view-btn"
                            onClick={() => setCmsDraft((c) => ({ ...c, storyImage: defaultCmsMedia.storyImage }))}
                          >
                            ↺ {lang === 'km' ? 'លំនាំដើម' : 'Default'}
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                </section>

                <section className="admin-panel" style={{ marginTop: '22px' }}>
                  <div className="admin-panel-heading">
                    <div>
                      <h2>{lang === 'km' ? 'រូបភាពប្រភេទទំនិញ (Explore by Category)' : 'Category Cover Images'}</h2>
                      <p>{lang === 'km' ? 'បើទុកទទេ ប្រព័ន្ធនឹងទាញយករូបទំនិញដំបូងក្នុងប្រភេទនោះដោយស្វ័យប្រវត្តិ។' : 'Leave blank to automatically use the 1st product photo in that category.'}</p>
                    </div>
                    <button
                      type="button"
                      className="admin-add-btn"
                      disabled={savingCms}
                      onClick={() => handleSaveCmsMedia()}
                    >
                      <Icon name="check" size={15} /> {savingCms ? (lang === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...') : (lang === 'km' ? 'រក្សាទុកទាំងអស់' : 'Save Changes')}
                    </button>
                  </div>

                  <div className="admin-cms-categories">
                    {[
                      ['Bags', lang === 'km' ? 'កាតាប & កាបូប' : 'Bags'],
                      ['Clothing', lang === 'km' ? 'សម្លៀកបំពាក់' : 'Clothing'],
                      ['Shoes', lang === 'km' ? 'ស្បែកជើង' : 'Shoes'],
                      ['Accessories', lang === 'km' ? 'គ្រឿងតុបតែង' : 'Accessories'],
                      ['Travel', lang === 'km' ? 'ធ្វើដំណើរ' : 'Travel'],
                    ].map(([catKey, labelKm]) => {
                      const customVal = cmsDraft.categoryImages?.[catKey] || '';
                      const matched = liveProducts.filter((p) => p.category === catKey);
                      const resolvedPreview = customVal || matched[0]?.image || defaultCategoryImages[catKey];
                      return (
                        <article className="admin-cms-cat-card" key={catKey}>
                          <div className="admin-cms-cat-preview">
                            <img src={resolvedPreview} alt={catKey} />
                            <span className={`admin-cms-tag ${customVal ? 'is-custom' : ''}`}>
                              {customVal ? (lang === 'km' ? 'រូបផ្ទាល់ខ្លួន' : 'Custom') : (lang === 'km' ? 'ស្វ័យប្រវត្តិ' : 'Auto')}
                            </span>
                          </div>
                          <div className="admin-cms-cat-body">
                            <strong>{catKey} · {labelKm}</strong>
                            <small>{matched.length} {lang === 'km' ? 'មុខទំនិញ' : 'products'}</small>
                            <input
                              value={customVal}
                              placeholder={lang === 'km' ? 'បិទភ្ជាប់ Link URL ឬបង្ហោះរូប...' : 'Paste image URL or upload...'}
                              onChange={(e) => setCmsDraft((c) => ({
                                ...c,
                                categoryImages: { ...c.categoryImages, [catKey]: e.target.value },
                              }))}
                            />
                            <div className="admin-cms-actions">
                              <label className="admin-upload-btn is-compact">
                                <Icon name="upload" size={13} />
                                <span>{uploadingMediaKey === `category-${catKey}` ? '...' : (lang === 'km' ? 'បង្ហោះរូប' : 'Upload')}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  hidden
                                  onChange={(e) => {
                                    handleMediaFileUpload(e.target.files?.[0], `category-${catKey}`);
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {customVal && (
                                <button
                                  type="button"
                                  className="admin-view-btn"
                                  onClick={() => setCmsDraft((c) => ({
                                    ...c,
                                    categoryImages: { ...c.categoryImages, [catKey]: '' },
                                  }))}
                                >
                                  ↺ Auto
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            ) : (
              <>
                {adminSection === 'Settings' && (
                  <>
                  <section className="admin-panel admin-bakong-panel" style={{ marginBottom: '22px' }}>
                    <div className="admin-panel-heading">
                      <div>
                        <h2>{lang === 'km' ? 'កំណត់ការទូទាត់ពិតតាម Bakong KHQR' : 'Bakong KHQR Live Payment Gateway'}</h2>
                        <p>
                          {lang === 'km'
                            ? 'បញ្ចូល Bakong Account ID (ដូចជា @aba, @aclb, @wing, @bakong) ដើម្បីទទួលប្រាក់ចូលកុងពិត និងដាក់ Token ពី api-bakong.nbc.gov.kh ដើម្បីផ្ទៀងផ្ទាត់ស្វ័យប្រវត្តិ។'
                            : 'Enter your real Bakong Account ID (@aba, @aclb, @bakong...) to accept live bank scans and add an NBC Bakong Developer Token for auto-verification.'}
                        </p>
                      </div>
                      <span className={`status-pill ${bakongDraft.bakongAccountId && (!bakongDraft.hasApiToken || !bakongDraft.tokenExpired) ? 'paid' : 'pending'}`}>
                        {!bakongDraft.bakongAccountId
                          ? (lang === 'km' ? 'ត្រូវការ Account ID' : 'Needs Setup')
                          : bakongDraft.tokenExpired
                            ? (lang === 'km' ? 'API Token ផុតកំណត់ — ត្រូវ Renew' : 'Token Expired — Renew')
                            : bakongDraft.hasApiToken
                              ? (lang === 'km' ? 'Live Real-Time Ready' : 'Real-Time Active')
                              : (lang === 'km' ? 'គ្មាន API Token' : 'Manual Mode')}
                      </span>
                    </div>

                    {bakongDraft.tokenExpired && (
                      <div className="khqr-status-box is-warn" style={{ marginBottom: '16px' }}>
                        <strong>
                          {lang === 'km'
                            ? `⚠️ Bakong API Token បានផុតកំណត់តាំងពីថ្ងៃ ${new Date(bakongDraft.tokenExpiresAt).toLocaleDateString()}`
                            : `⚠️ Your Bakong API Token expired on ${new Date(bakongDraft.tokenExpiresAt).toLocaleDateString()}`}
                        </strong>
                        <p>
                          {lang === 'km'
                            ? 'សូមបញ្ចូលអ៊ីមែលដែលបានចុះឈ្មោះនៅ api-bakong.nbc.gov.kh ខាងក្រោម រួចចុច "Renew Token" ឬបិទភ្ជាប់ Token ថ្មី ដើម្បីឲ្យផ្ទៀងផ្ទាត់ការស្កេន Real-Time ដំណើរការ។'
                            : 'Enter your registered Bakong Developer email below and click Renew Token Now (or paste a fresh token) to enable real-time payment detection.'}
                        </p>
                      </div>
                    )}

                    <div className={`admin-bakong-grid ${bakongTestQr ? 'has-preview' : ''}`}>
                      <form onSubmit={(e) => handleSaveBakongConfig(e)} className="admin-bakong-form">
                        <label>
                          {lang === 'km' ? 'ប្រភេទគណនី (Account Type)' : 'Account Type'}
                          <select
                            value={bakongDraft.accountType || 'individual'}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, accountType: e.target.value }))}
                          >
                            <option value="individual">Individual (Personal / SME Bakong ID)</option>
                            <option value="merchant">Merchant (Bank MID + Acquiring Bank)</option>
                          </select>
                        </label>

                        <label>
                          Bakong Account ID *
                          <input
                            required
                            placeholder="yourname@aclb / yourname@aba / 012345678@bakong"
                            value={bakongDraft.bakongAccountId || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, bakongAccountId: e.target.value }))}
                          />
                        </label>

                        <label>
                          {lang === 'km' ? 'ឈ្មោះហាងលើ KHQR (Merchant Name)' : 'Merchant Name (Max 25 chars)'}
                          <input
                            maxLength={25}
                            placeholder="LOCALBRAND SHOP"
                            value={bakongDraft.merchantName || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, merchantName: e.target.value }))}
                          />
                        </label>

                        <label>
                          {lang === 'km' ? 'ទីក្រុង (City)' : 'Merchant City'}
                          <input
                            maxLength={15}
                            placeholder="Phnom Penh"
                            value={bakongDraft.merchantCity || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, merchantCity: e.target.value }))}
                          />
                        </label>

                        <label>
                          {lang === 'km' ? 'រូបិយប័ណ្ណលំនាំដើម (Currency)' : 'Default Currency'}
                          <select
                            value={bakongDraft.currency || 'USD'}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, currency: e.target.value }))}
                          >
                            <option value="USD">USD ($)</option>
                            <option value="KHR">KHR (៛ Riel)</option>
                          </select>
                        </label>

                        <label>
                          {lang === 'km' ? 'លេខទូរស័ព្ទ (ស្រេចចិត្ត)' : 'Mobile Number (Optional)'}
                          <input
                            placeholder="85512345678"
                            value={bakongDraft.mobileNumber || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, mobileNumber: e.target.value }))}
                          />
                        </label>

                        {bakongDraft.accountType === 'merchant' && (
                          <>
                            <label>
                              Merchant ID (Bank MID) *
                              <input
                                required
                                placeholder="e.g. 123456789"
                                value={bakongDraft.merchantId || ''}
                                onChange={(e) => setBakongDraft((c) => ({ ...c, merchantId: e.target.value }))}
                              />
                            </label>
                            <label>
                              Acquiring Bank *
                              <input
                                required
                                placeholder="e.g. ABA Bank / ACLEDA Bank"
                                value={bakongDraft.acquiringBank || ''}
                                onChange={(e) => setBakongDraft((c) => ({ ...c, acquiringBank: e.target.value }))}
                              />
                            </label>
                          </>
                        )}

                        <label className="admin-bakong-span">
                          {lang === 'km' ? 'អ៊ីមែលចុះឈ្មោះ Bakong (សម្រាប់ Renew Token ស្វ័យប្រវត្តិ)' : 'Registered Bakong Developer Email (for Auto-Renew / Renew Button)'}
                          <input
                            type="email"
                            placeholder="registered_email@example.com (from api-bakong.nbc.gov.kh)"
                            value={bakongDraft.developerEmail || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, developerEmail: e.target.value }))}
                          />
                        </label>

                        <label className="admin-bakong-span">
                          Bakong Developer API Token ({bakongDraft.hasApiToken ? `${bakongDraft.tokenExpired ? 'EXPIRED' : 'Active'} ${bakongDraft.apiTokenMask}` : 'Optional — for auto-verify'})
                          <input
                            type="password"
                            autoComplete="new-password"
                            placeholder={bakongDraft.hasApiToken ? 'Leave blank to keep existing token, or paste new token' : 'Paste Bearer JWT token from api-bakong.nbc.gov.kh'}
                            value={bakongDraft.apiToken || ''}
                            onChange={(e) => setBakongDraft((c) => ({ ...c, apiToken: e.target.value }))}
                          />
                        </label>

                        <div className="admin-bakong-span admin-bakong-actions">
                          <button type="submit" className="admin-add-btn" disabled={savingBakong || !backendStatus.dbConnected}>
                            {savingBakong ? (lang === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...') : (lang === 'km' ? 'រក្សាទុក & សាកល្បង KHQR' : 'Save & Test KHQR')}
                          </button>
                          <button
                            type="button"
                            className="admin-secondary-btn"
                            disabled={renewingBakong || !backendStatus.dbConnected || !bakongDraft.developerEmail}
                            onClick={handleRenewBakongToken}
                          >
                            {renewingBakong ? (lang === 'km' ? 'កំពុង Renew...' : 'Renewing...') : (lang === 'km' ? '↻ Renew Token ឥឡូវ' : '↻ Renew Bakong Token')}
                          </button>
                          {bakongDraft.hasApiToken && (
                            <button
                              type="button"
                              className="admin-delete-btn"
                              disabled={savingBakong}
                              onClick={() => handleSaveBakongConfig(null, { clearToken: true })}
                            >
                              {lang === 'km' ? 'លុប API Token' : 'Clear Token'}
                            </button>
                          )}
                        </div>
                      </form>

                      {bakongTestQr?.qrDataUrl && (
                        <div className="admin-bakong-test-card">
                          <div className="khqr-card-header">
                            <span>TEST KHQR</span>
                            <span>{bakongDraft.currency === 'KHR' ? '៛4,100' : '$1.00'}</span>
                          </div>
                          <div style={{ padding: '14px', textAlign: 'center' }}>
                            <img src={bakongTestQr.qrDataUrl} alt="Live Bakong KHQR Test" style={{ width: '165px', height: '165px', margin: '0 auto', borderRadius: '6px' }} />
                            <strong style={{ display: 'block', marginTop: '8px', fontSize: '12.5px' }}>{bakongDraft.merchantName}</strong>
                            <small style={{ color: 'var(--text-muted)', fontSize: '11.5px', wordBreak: 'break-all' }}>{bakongDraft.bakongAccountId}</small>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="admin-panel admin-bakong-panel" style={{ marginBottom: '22px' }}>
                    <div className="admin-panel-heading">
                      <div>
                        <h2>{lang === 'km' ? '✈️ ជូនដំណឹង Telegram ភ្លាមៗពេលមានការកុម្ម៉ង់' : '✈️ Instant Telegram Admin Order Alerts'}</h2>
                        <p>
                          {lang === 'km'
                            ? 'ផ្ញើសារជូនដំណឹងមក Telegram របស់ Admin ភ្លាមៗនៅពេលអតិថិជនបញ្ជាទិញទំនិញ (COD ឬ ស្កេន Bakong KHQR រួចរាល់)។'
                            : 'Send real-time Telegram alerts to Admin immediately whenever a COD or paid Bakong KHQR order completes.'}
                        </p>
                      </div>
                      <span className={`status-pill ${telegramDraft.configured && telegramDraft.enabled ? 'paid' : 'pending'}`}>
                        {!telegramDraft.configured
                          ? (lang === 'km' ? 'ត្រូវការ Bot & Chat ID' : 'Needs Setup')
                          : telegramDraft.enabled
                            ? (lang === 'km' ? 'កំពុងដំណើរការ' : 'Telegram Active')
                            : (lang === 'km' ? 'បានផ្អាក' : 'Paused')}
                      </span>
                    </div>

                    <div className="admin-telegram-guide">
                      <strong>{lang === 'km' ? 'របៀបភ្ជាប់រហ័ស (៣ ជំហាន)៖' : 'Quick 3-Step Setup:'}</strong>
                      <span>
                        {lang === 'km'
                          ? '១) យក Bot Token ពី @BotFather (/newbot) · ២) បើក Bot ថ្មីរបស់អ្នក (ឧ. @Localbran_bot) លើ Telegram រួចចុច Start (/start) · ៣) បិទភ្ជាប់ Token ខាងក្រោម រួចចុច "🔍 ស្វែងរក Chat ID" (មិនមែនដាក់ @..._bot ក្នុងប្រអប់ Chat ID ទេ) ហើយចុច Save & Send Test។'
                          : '1) Copy Bot Token from @BotFather (/newbot) · 2) Open your new bot (e.g. @Localbran_bot) on Telegram and press Start (/start) · 3) Paste the Token below and click "🔍 Detect My Chat ID" (do not type @..._bot as Chat ID), then Save & Send Test.'}
                      </span>
                    </div>

                    {/^@[A-Za-z0-9_]+bot$/i.test(String(telegramDraft.chatId || '').trim()) && (
                      <div className="khqr-status-box is-warn" style={{ marginBottom: '14px' }}>
                        <strong>
                          {lang === 'km'
                            ? `⚠️ "${telegramDraft.chatId}" គឺជាឈ្មោះ Bot មិនមែន Chat ID ទេ! សូមចុច Start ក្នុង Bot របស់អ្នកលើ Telegram រួចចុចប៊ូតុង "🔍 ស្វែងរក Chat ID" ខាងក្រោម។`
                            : `⚠️ "${telegramDraft.chatId}" is your bot username, not your Chat ID! Open your bot in Telegram, press Start, then click "🔍 Detect My Chat ID" below.`}
                        </strong>
                      </div>
                    )}

                    {telegramFeedback && (
                      <div className={`khqr-status-box ${telegramFeedback.type === 'ok' ? 'is-paid' : 'is-warn'}`} style={{ marginBottom: '14px' }}>
                        <strong>{telegramFeedback.text}</strong>
                        {telegramFeedback.type === 'warn' && telegramFeedback.botUsername && (
                          <p style={{ marginTop: '6px' }}>
                            <a
                              href={`https://t.me/${telegramFeedback.botUsername}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-link"
                            >
                              {lang === 'km'
                                ? `បើក @${telegramFeedback.botUsername} លើ Telegram ឥឡូវនេះ ↗`
                                : `Open @${telegramFeedback.botUsername} on Telegram ↗`}
                            </a>
                          </p>
                        )}
                      </div>
                    )}

                    <form onSubmit={(e) => handleSaveTelegramConfig(e)} className="admin-bakong-form">
                      <label className="admin-bakong-span admin-toggle-row">
                        <input
                          type="checkbox"
                          checked={Boolean(telegramDraft.enabled)}
                          onChange={(e) => setTelegramDraft((c) => ({ ...c, enabled: e.target.checked }))}
                        />
                        <span>
                          {lang === 'km'
                            ? 'បើកការផ្ញើសារ Telegram ភ្លាមៗពេលមានការកុម្ម៉ង់ថ្មី (COD & Bakong Paid)'
                            : 'Enable instant Telegram order notifications on confirmed orders (COD & Bakong Paid)'}
                        </span>
                      </label>

                      <label>
                        {lang === 'km'
                          ? `Telegram Bot Token (${telegramDraft.hasBotToken ? `រក្សាទុក ${telegramDraft.botTokenMask}` : 'ពី @BotFather'})`
                          : `Telegram Bot Token (${telegramDraft.hasBotToken ? `Saved ${telegramDraft.botTokenMask}` : 'From @BotFather'})`}
                        <input
                          type="password"
                          autoComplete="new-password"
                          placeholder={telegramDraft.hasBotToken ? 'Leave blank to keep existing Bot Token, or paste new one' : '123456789:ABCdefGHIjklmNOPqrsTUVwxyz...'}
                          value={telegramDraft.botToken || ''}
                          onChange={(e) => setTelegramDraft((c) => ({ ...c, botToken: e.target.value }))}
                        />
                      </label>

                      <label>
                        {lang === 'km' ? 'Telegram Admin Chat ID * (លេខ ID មិនមែន @...bot)' : 'Telegram Admin Chat ID * (Numeric ID, not @...bot)'}
                        <input
                          placeholder="e.g. 987654321 or -1001234567890"
                          value={telegramDraft.chatId || ''}
                          onChange={(e) => setTelegramDraft((c) => ({ ...c, chatId: e.target.value }))}
                        />
                      </label>

                      <div className="admin-bakong-span admin-bakong-actions">
                        <button
                          type="button"
                          className="admin-secondary-btn"
                          disabled={detectingTelegramChat || !backendStatus.dbConnected}
                          onClick={handleDetectTelegramChat}
                        >
                          {detectingTelegramChat ? (lang === 'km' ? 'កំពុងស្វែងរក...' : 'Detecting...') : (lang === 'km' ? '🔍 ស្វែងរក Chat ID ស្វ័យប្រវត្តិ' : '🔍 Detect My Chat ID')}
                        </button>
                        <button type="submit" className="admin-add-btn" disabled={savingTelegram || !backendStatus.dbConnected}>
                          {savingTelegram ? (lang === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...') : (lang === 'km' ? 'រក្សាទុក Telegram Settings' : 'Save Telegram Settings')}
                        </button>
                        <button
                          type="button"
                          className="admin-secondary-btn"
                          disabled={testingTelegram || !backendStatus.dbConnected}
                          onClick={handleTestTelegramConfig}
                        >
                          {testingTelegram ? (lang === 'km' ? 'កំពុងផ្ញើសាកល្បង...' : 'Sending Test...') : (lang === 'km' ? '✈️ សាកល្បងផ្ញើសារ Telegram' : '✈️ Send Test Alert')}
                        </button>
                        {telegramDraft.hasBotToken && (
                          <button
                            type="button"
                            className="admin-delete-btn"
                            disabled={savingTelegram}
                            onClick={() => handleSaveTelegramConfig(null, { clearToken: true })}
                          >
                            {lang === 'km' ? 'លុប Bot Token' : 'Clear Bot Token'}
                          </button>
                        )}
                      </div>
                    </form>
                  </section>
                  </>
                )}

                <section className="admin-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <h2>{adminTabLabels[adminSection] || adminSection}</h2>
                      <p>{sectionData?.description}</p>
                    </div>
                    {adminSection === 'Products' && (
                      <div className="admin-filter-pills" role="group" aria-label="Filter products">
                        {['All', 'Bags', 'Clothing', 'Shoes', 'Accessories', 'Travel', 'Low Stock'].map((pill) => {
                          const count = pill === 'All'
                            ? liveProducts.length
                            : pill === 'Low Stock'
                              ? lowStockProducts.length
                              : liveProducts.filter((p) => p.category === pill).length;
                          return (
                            <button
                              type="button"
                              key={pill}
                              className={`admin-filter-pill ${adminProductFilter === pill ? 'is-active' : ''}`}
                              onClick={() => setAdminProductFilter(pill)}
                            >
                              {pill} <span>{count}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {adminSection === 'Orders' && (
                      <div className="admin-filter-pills" role="group" aria-label="Filter orders">
                        {['All', 'Processing', 'Confirmed', 'Shipped', 'Delivered', 'Pending Payment', 'Cancelled'].map((pill) => {
                          const count = pill === 'All'
                            ? liveOrders.length
                            : pill === 'Pending Payment'
                              ? liveOrders.filter((o) => (o.paymentStatus || 'Pending') === 'Pending' && o.status !== 'Cancelled').length
                              : liveOrders.filter((o) => o.status === pill).length;
                          return (
                            <button
                              type="button"
                              key={pill}
                              className={`admin-filter-pill ${adminOrderFilter === pill ? 'is-active' : ''}`}
                              onClick={() => setAdminOrderFilter(pill)}
                            >
                              {pill} <span>{count}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {sectionData && AdminTable({
                    data: sectionData,
                    interactiveOrders: (adminSection === 'Orders' || adminSection === 'Payments') && backendStatus.dbConnected && liveOrders.length > 0,
                  })}
                </section>

                {adminSection === 'Payments' && livePendingSessions.length > 0 && (
                  <section className="admin-panel" style={{ marginTop: '22px' }}>
                    <div className="admin-panel-heading">
                      <div>
                        <h2>{lang === 'km' ? 'Session កំពុងរង់ចាំបង់ KHQR (រយៈពេល 2 ម៉ោង)' : 'Awaiting Bakong KHQR Checkouts (2h TTL)'}</h2>
                        <p>
                          {lang === 'km'
                            ? 'ប្រសិនបើ Bakong ដល់កម្រិតប្រចាំថ្ងៃ ឬអតិថិជនផ្ញើវិក្កយបត្រតាម Telegram អ្នកអាចចុចបញ្ជាក់បង់ប្រាក់នៅទីនេះ។'
                            : 'Active KHQR sessions not yet marked Paid. Confirm manually only after verifying the customer’s bank slip.'}
                        </p>
                      </div>
                    </div>
                    <div className="admin-table-scroll">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {livePendingSessions.map((sess) => (
                            <tr key={sess.orderNumber}>
                              <td><strong>#{sess.orderNumber}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{sess.createdAt ? new Date(sess.createdAt).toLocaleString() : ''}</small></td>
                              <td>{sess.customerName}<br /><small style={{ color: 'var(--text-muted)' }}>{sess.customerPhone}</small></td>
                              <td><strong>{money(sess.total || 0)}</strong><br /><small style={{ color: 'var(--text-muted)' }}>{toRiel(sess.total || 0)}</small></td>
                              <td><span className="status-pill pending">{sess.status || 'Pending'}</span></td>
                              <td>
                                <div className="admin-order-action-group">
                                  <button type="button" className="admin-view-btn" onClick={() => handleConfirmAdminSession(sess.orderNumber)}>
                                    ✓ {lang === 'km' ? 'បញ្ជាក់បានបង់' : 'Confirm Paid'}
                                  </button>
                                  <button type="button" className="admin-delete-btn" onClick={() => handleDismissAdminSession(sess.orderNumber)}>
                                    {lang === 'km' ? 'លុប' : 'Dismiss'}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    );
  };

  const AdminTable = ({ data, interactiveOrders = false }) => (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead>
          <tr>{data.columns.map((column) => <th key={column}>{column}</th>)}</tr>
        </thead>
        <tbody>
          {data.rows.length === 0 ? (
            <tr>
              <td colSpan={data.columns.length} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                {lang === 'km' ? 'មិនមានទិន្នន័យត្រូវគ្នាទេ។' : 'No matching records found.'}
              </td>
            </tr>
          ) : data.rows.map((row, index) => {
            const rawOrderCode = row[0] && typeof row[0] === 'object'
              ? (row[0].orderNumber || row[0].order?.orderNumber || '')
              : String(row[0]).replace('#', '');

            return (
              <tr key={`${rawOrderCode || row[0]?.id || row[0]}-${index}`}>
                {row.map((cell, cellIndex) => {
                  const colName = data.columns[cellIndex];

                  if (cell && typeof cell === 'object' && cell.type === 'product') {
                    return (
                      <td key={`prod-${cell.id}-${cellIndex}`}>
                        <div className="admin-prod-cell">
                          {cell.image && <img src={cell.image} alt={cell.name} />}
                          <div>
                            <strong>{cell.name}</strong>
                            <small>{cell.nameKm || cell.color}</small>
                          </div>
                        </div>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'price') {
                    return (
                      <td key={`price-${cellIndex}`}>
                        <div className="admin-price-cell">
                          <strong>{money(cell.price)}</strong>
                          {cell.oldPrice > cell.price && <del>{money(cell.oldPrice)}</del>}
                          <small>{toRiel(cell.price)}</small>
                        </div>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'stockEdit') {
                    const count = Number(cell.count || 0);
                    const pillClass = count === 0 ? 'cancelled' : count <= 10 ? 'pending' : 'paid';
                    return (
                      <td key={`stock-${cell.product?.id ?? cellIndex}`}>
                        {cell.isLive ? (
                          <div className="admin-stock-stepper">
                            <button
                              type="button"
                              aria-label="Decrease stock"
                              disabled={count <= 0}
                              onClick={() => handleQuickStockAdjust(cell.product, -1)}
                            >
                              −
                            </button>
                            <span className={`status-pill ${pillClass}`}>{count}</span>
                            <button
                              type="button"
                              aria-label="Increase stock"
                              onClick={() => handleQuickStockAdjust(cell.product, 1)}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <span className={`status-pill ${pillClass}`}>{count} left</span>
                        )}
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'productActions') {
                    const isConfirming = confirmDeleteProdId === cell.product.id;
                    return (
                      <td key={`p-act-${cell.product.id}-${cellIndex}`}>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-edit-btn"
                            onClick={() => openProductEditor(cell.product)}
                          >
                            <Icon name="edit" size={14} /> {lang === 'km' ? 'កែ' : 'Edit'}
                          </button>
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                className="admin-confirm-del-btn"
                                onClick={() => handleDeleteProduct(cell.product.id)}
                              >
                                {lang === 'km' ? 'បញ្ជាក់?' : 'Confirm?'}
                              </button>
                              <button
                                type="button"
                                className="admin-cancel-btn"
                                aria-label="Cancel delete"
                                onClick={() => setConfirmDeleteProdId(null)}
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="admin-delete-btn"
                              onClick={() => setConfirmDeleteProdId(cell.product.id)}
                            >
                              {lang === 'km' ? 'លុប' : 'Delete'}
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'orderRef') {
                    return (
                      <td key={`ord-${cell.orderNumber}-${cellIndex}`}>
                        <button
                          type="button"
                          className="admin-order-link"
                          onClick={() => setSelectedAdminOrder(cell.order)}
                        >
                          <strong>#{cell.orderNumber}</strong>
                          {cell.createdAt && <small>{new Date(cell.createdAt).toLocaleDateString()}</small>}
                        </button>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'customerCell') {
                    return (
                      <td key={`cust-${cellIndex}`}>
                        <div className="admin-customer-cell">
                          <strong>{cell.name}</strong>
                          <small>{[cell.phone, cell.province].filter(Boolean).join(' · ')}</small>
                        </div>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'carrierBadge') {
                    return (
                      <td key={`car-${cellIndex}`}>
                        <span className={`admin-carrier-pill ${cell.carrier === 'VET' ? 'is-vet' : 'is-jnt'}`}>
                          {cell.carrier === 'VET' ? 'VET Express' : 'J&T Express'}
                        </span>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'orderActions') {
                    const code = cell.order.orderNumber;
                    const isConfirming = confirmDeleteOrder === code;
                    return (
                      <td key={`o-act-${code}-${cellIndex}`}>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-view-btn"
                            onClick={() => setSelectedAdminOrder(cell.order)}
                          >
                            <Icon name="eye" size={14} /> {lang === 'km' ? 'មើល' : 'View'}
                          </button>
                          {cell.isLive && (isConfirming ? (
                            <>
                              <button
                                type="button"
                                className="admin-confirm-del-btn"
                                onClick={() => handleDeleteOrder(code)}
                              >
                                {lang === 'km' ? 'បញ្ជាក់?' : 'Confirm?'}
                              </button>
                              <button
                                type="button"
                                className="admin-cancel-btn"
                                aria-label="Cancel delete order"
                                onClick={() => setConfirmDeleteOrder(null)}
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="admin-delete-btn"
                              onClick={() => setConfirmDeleteOrder(code)}
                            >
                              {lang === 'km' ? 'លុប' : 'Delete'}
                            </button>
                          ))}
                        </div>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'categoryAction') {
                    return (
                      <td key={`cat-act-${cell.category}-${cellIndex}`}>
                        <button
                          type="button"
                          className="admin-edit-btn"
                          onClick={() => { setAdminProductFilter(cell.category); setAdminSection('Products'); }}
                        >
                          {lang === 'km' ? 'មើលទំនិញ →' : 'Filter products →'}
                        </button>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'copyAction') {
                    return (
                      <td key={`cp-${cellIndex}`}>
                        <button
                          type="button"
                          className="admin-view-btn"
                          onClick={() => copyTextToClipboard(cell.value, `${cell.value} copied`)}
                        >
                          <Icon name="copy" size={14} /> {cell.label || 'Copy'}
                        </button>
                      </td>
                    );
                  }

                  if (cell && typeof cell === 'object' && cell.type === 'copyTextCell') {
                    return (
                      <td key={`cpt-${cellIndex}`}>
                        <button
                          type="button"
                          className="admin-copy-inline"
                          onClick={() => copyTextToClipboard(cell.value, `${cell.value} copied`)}
                          title="Click to copy"
                        >
                          {cell.value} <Icon name="copy" size={12} />
                        </button>
                      </td>
                    );
                  }

                  if (interactiveOrders && colName === 'Status') {
                    return (
                      <td key={`${cell}-${cellIndex}`}>
                        <select
                          className="admin-select-inline"
                          value={cell}
                          onChange={(e) => handleUpdateOrderStatus(rawOrderCode, { status: e.target.value })}
                        >
                          {['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    );
                  }

                  if (interactiveOrders && colName === 'Payment Status') {
                    return (
                      <td key={`${cell}-${cellIndex}`}>
                        <select
                          className="admin-select-inline"
                          value={cell}
                          onChange={(e) => handleUpdateOrderStatus(rawOrderCode, { paymentStatus: e.target.value })}
                        >
                          {['Pending', 'Paid'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    );
                  }

                  if (['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled', 'Paid', 'Pending', 'Active', 'Published', 'Healthy'].includes(cell)) {
                    return (
                      <td key={`${cell}-${cellIndex}`}>
                        <span className={`status-pill ${String(cell).toLowerCase()}`}>{cell}</span>
                      </td>
                    );
                  }

                  return <td key={`${cell}-${cellIndex}`}>{cell}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      {page !== 'admin' && page !== 'admin-login' && Header()}
      {page === 'home' && HomePage()}
      {page === 'shop' && ShopPage()}
      {page === 'cart' && CartPage()}
      {page === 'checkout' && CheckoutPage()}
      {page === 'wishlist' && WishlistPage()}
      {page === 'account' && AccountPage()}
      {page === 'auth' && AuthPage()}
      {page === 'confirmation' && ConfirmationPage()}
      {page === 'admin-login' && AdminLoginPage()}
      {page === 'admin' && AdminPage()}
      {page !== 'admin' && page !== 'admin-login' && Footer()}

      {adminProductModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setAdminProductModal(false);
              setEditingProduct(null);
            }
          }}
        >
          <section className="admin-modal-card admin-product-editor-modal" role="dialog" aria-modal="true" aria-label={editingProduct ? 'Edit product' : 'Add product'}>
            <button
              className="modal-close icon-button"
              onClick={() => {
                setAdminProductModal(false);
                setEditingProduct(null);
              }}
            >
              <Icon name="close" />
            </button>
            <div className="admin-modal-head">
              <div>
                <span className="eyebrow">MONGODB ATLAS CATALOG</span>
                <h2>{editingProduct ? (lang === 'km' ? 'កែសម្រួលព័ត៌មានទំនិញ' : 'Edit Product') : (lang === 'km' ? 'បន្ថែមទំនិញថ្មី' : 'Add Product')}</h2>
              </div>
              {productFormImage && (
                <div className="admin-image-preview">
                  <img src={productFormImage} alt="Product preview" />
                </div>
              )}
            </div>
            <form
              key={editingProduct ? `edit-${editingProduct.id}` : 'create-new'}
              onSubmit={handleSaveProduct}
              className="form-grid"
            >
              <label>
                Product Name (EN) *
                <input name="name" required placeholder="Silk Crossbody Bag" defaultValue={editingProduct?.name || ''} />
              </label>
              <label>
                Product Name (KM)
                <input name="nameKm" placeholder="កាបូបស្ពាយ..." defaultValue={editingProduct?.nameKm || ''} />
              </label>
              <label>
                Category *
                <select name="category" defaultValue={editingProduct?.category || 'Bags'}>
                  <option value="Bags">Bags</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Shoes">Shoes</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Travel">Travel</option>
                </select>
              </label>
              <label>
                Tag
                <select name="tag" defaultValue={editingProduct?.tag || 'New'}>
                  <option value="New">New</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="Sale">Sale</option>
                  <option value="Limited">Limited</option>
                </select>
              </label>
              <label>
                Price (USD) *
                <input name="price" required type="number" step="0.01" min="0.01" placeholder="85" defaultValue={editingProduct?.price ?? ''} />
              </label>
              <label>
                Compare / Old Price (Optional)
                <input name="oldPrice" type="number" step="0.01" min="0" placeholder="110" defaultValue={editingProduct?.oldPrice ?? ''} />
              </label>
              <label>
                Stock *
                <input name="stock" required type="number" min="0" defaultValue={editingProduct?.stock ?? 15} />
              </label>
              <label>
                Color
                <input name="color" placeholder="Midnight Blue" defaultValue={editingProduct?.color || ''} />
              </label>
              <div className="form-span admin-image-input-wrap">
                <label>
                  Image URL *
                  <input
                    name="image"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={productFormImage}
                    onChange={(e) => setProductFormImage(e.target.value)}
                  />
                </label>
                <label className="admin-upload-btn">
                  <Icon name="upload" size={14} />
                  <span>{uploadingMediaKey === 'product' ? (lang === 'km' ? 'កំពុងអាន...' : 'Reading...') : (lang === 'km' ? 'បង្ហោះរូបពីម៉ាស៊ីន' : 'Upload Photo')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      handleMediaFileUpload(e.target.files?.[0], 'product');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <label className="form-span">
                Description (EN)
                <input name="description" placeholder="Thoughtfully made everyday piece." defaultValue={editingProduct?.description || ''} />
              </label>
              <label className="form-span">
                Description (KM)
                <input name="descriptionKm" placeholder="ផលិតផលគុណភាពខ្ពស់សម្រាប់ប្រើប្រាស់ប្រចាំថ្ងៃ..." defaultValue={editingProduct?.descriptionKm || ''} />
              </label>
              <div className="form-span admin-modal-footer-btns">
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => { setAdminProductModal(false); setEditingProduct(null); }}
                >
                  {lang === 'km' ? 'បោះបង់' : 'Cancel'}
                </button>
                <button className="button button-dark" type="submit" disabled={savingProduct}>
                  {savingProduct
                    ? (lang === 'km' ? 'កំពុងរក្សាទុក...' : 'Saving...')
                    : editingProduct
                      ? (lang === 'km' ? 'រក្សាទុកការកែប្រែ' : 'Save Changes')
                      : (lang === 'km' ? 'បន្ថែមទៅ MongoDB' : 'Add to MongoDB Atlas')}
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedAdminOrder && (() => {
        const ord = selectedAdminOrder;
        const slipText = [
          `LOCALBRAND ORDER #${ord.orderNumber}`,
          `Customer: ${ord.customerName} | Phone: ${ord.customerPhone}`,
          `Carrier: ${ord.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}`,
          `Address: ${ord.selectedProvince}, ${ord.customerDistrict}, ${ord.customerAddress}`,
          ord.customerNote ? `Note: ${ord.customerNote}` : '',
          `Payment: ${ord.paymentMethod} (${ord.paymentStatus || 'Pending'}) — ${money(ord.total)} (${toRiel(ord.total)})`,
          `Items: ${(ord.items || []).map((it) => `${it.name} x${it.quantity}`).join(', ')}`,
        ].filter(Boolean).join('\n');

        return (
          <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAdminOrder(null); }}>
            <section className="admin-modal-card admin-order-modal" role="dialog" aria-modal="true" aria-label={`Order ${ord.orderNumber}`}>
              <button className="modal-close icon-button" onClick={() => setSelectedAdminOrder(null)}>
                <Icon name="close" />
              </button>

              <div className="admin-order-modal-head">
                <div>
                  <span className="eyebrow">ORDER FULFILLMENT · CAMBODIA</span>
                  <h2>#{ord.orderNumber}</h2>
                  {ord.createdAt && <small>{new Date(ord.createdAt).toLocaleString()}</small>}
                </div>
                <button
                  type="button"
                  className="admin-copy-slip-btn"
                  onClick={() => copyTextToClipboard(slipText, lang === 'km' ? 'បានចម្លងព័ត៌មានដឹកជញ្ជូន!' : 'Shipping slip copied!')}
                >
                  <Icon name="copy" size={15} /> {lang === 'km' ? 'ចម្លងប័ណ្ណដឹកជញ្ជូន' : 'Copy VET / J&T Slip'}
                </button>
              </div>

              <div className="admin-order-info-grid">
                <div className="admin-order-info-box">
                  <h3>{lang === 'km' ? 'ព័ត៌មានអ្នកទិញ & ដឹកជញ្ជូន' : 'Recipient & Courier'}</h3>
                  <p><strong>{ord.customerName}</strong></p>
                  <p>
                    <button
                      type="button"
                      className="admin-copy-inline"
                      onClick={() => copyTextToClipboard(ord.customerPhone, 'Phone copied')}
                    >
                      {ord.customerPhone} <Icon name="copy" size={12} />
                    </button>
                  </p>
                  <p className="admin-order-addr">
                    <span className={`admin-carrier-pill ${ord.shippingCarrier === 'VET' ? 'is-vet' : 'is-jnt'}`}>
                      {ord.shippingCarrier === 'VET' ? 'VET Express' : 'J&T Express'}
                    </span>{' '}
                    {ord.selectedProvince} · {ord.customerDistrict}
                  </p>
                  <p className="admin-order-addr">{ord.customerAddress}</p>
                  {ord.customerNote && <p className="admin-order-note">Note: {ord.customerNote}</p>}
                </div>

                <div className="admin-order-info-box">
                  <h3>{lang === 'km' ? 'ការដឹកជញ្ជូន & ទូទាត់' : 'Fulfillment & Payment'}</h3>
                  <div className="admin-order-controls">
                    <label>
                      Order Status
                      {backendStatus.dbConnected ? (
                        <select
                          className="admin-select-inline"
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.orderNumber, { status: e.target.value })}
                        >
                          {['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`status-pill ${String(ord.status).toLowerCase()}`}>{ord.status}</span>
                      )}
                    </label>
                    <label>
                      Payment ({ord.paymentMethod})
                      {backendStatus.dbConnected ? (
                        <select
                          className="admin-select-inline"
                          value={ord.paymentStatus || 'Pending'}
                          onChange={(e) => handleUpdateOrderStatus(ord.orderNumber, { paymentStatus: e.target.value })}
                        >
                          {['Pending', 'Paid'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`status-pill ${String(ord.paymentStatus || 'Pending').toLowerCase()}`}>{ord.paymentStatus || 'Pending'}</span>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <div className="admin-order-items">
                <h3>{lang === 'km' ? 'បញ្ជីទំនិញ' : 'Ordered Items'} ({(ord.items || []).length})</h3>
                {(ord.items || []).map((item, idx) => (
                  <div className="admin-order-item-row" key={`${item.productId}-${idx}`}>
                    {item.image && <img src={item.image} alt={item.name} />}
                    <div>
                      <strong>{item.name}</strong>
                      <small>{[item.color, `${money(item.price)} × ${item.quantity}`].filter(Boolean).join(' · ')}</small>
                    </div>
                    <span>{money(Number(item.price || 0) * Number(item.quantity || 1))}</span>
                  </div>
                ))}
              </div>

              <div className="admin-order-totals">
                <div><span>Subtotal</span><strong>{money(ord.subtotal)}</strong></div>
                {Number(ord.discount) > 0 && (
                  <div><span>Discount {ord.couponCode ? `(${ord.couponCode})` : ''}</span><strong>−{money(ord.discount)}</strong></div>
                )}
                <div><span>Shipping</span><strong>{Number(ord.shippingFee) === 0 ? 'Free' : money(ord.shippingFee)}</strong></div>
                <div className="is-grand">
                  <span>Total</span>
                  <strong>{money(ord.total)} <small>({toRiel(ord.total)})</small></strong>
                </div>
              </div>
            </section>
          </div>
        );
      })()}

      {selectedProduct && (() => {
        const rawDesc = (lang === 'km' ? (selectedProduct.descriptionKm || selectedProduct.description) : selectedProduct.description) || '';
        const skuMatch = rawDesc.match(/^Code\.\s*([A-Za-z0-9-]+)\s*(.*)$/i);
        const skuCode = skuMatch?.[1] || `LB-${String(selectedProduct.id).padStart(4, '0')}`;
        const cleanDesc = skuMatch ? skuMatch[2] : rawDesc;
        const sizeOptions = getProductSizes(selectedProduct);
        const discountPct = selectedProduct.oldPrice && selectedProduct.oldPrice > selectedProduct.price
          ? Math.round(((selectedProduct.oldPrice - selectedProduct.price) / selectedProduct.oldPrice) * 100)
          : 0;

        return (
          <div className="modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setSelectedProduct(null); }}>
            <section className="product-modal product-modal-v2" role="dialog" aria-modal="true" aria-label={selectedProduct.name}>
              <button className="modal-close icon-button" aria-label="Close product details" onClick={() => setSelectedProduct(null)}>
                <Icon name="close" />
              </button>

              <div className="modal-image modal-image-v2">
                <img src={selectedProduct.image} alt={selectedProduct.name} />
                <span className={`modal-image-tag ${selectedProduct.tag === 'Sale' ? 'is-sale' : ''}`}>
                  {lang === 'km' ? (selectedProduct.tagKm || selectedProduct.tag) : selectedProduct.tag}
                </span>
                <span className="modal-image-badge">
                  ✓ {lang === 'km' ? 'ផលិតផលសុទ្ធ 100% · Localbrand' : '100% Authentic · Cambodia'}
                </span>
              </div>

              <div className="modal-details modal-details-v2">
                <div className="modal-top-meta">
                  <span className="modal-cat-pill">
                    {lang === 'km' ? (selectedProduct.categoryKm || selectedProduct.category) : selectedProduct.category} · {lang === 'km' ? (selectedProduct.colorKm || selectedProduct.color) : selectedProduct.color}
                  </span>
                  <span className="modal-sku-pill">CODE {skuCode}</span>
                </div>

                <h2>{lang === 'km' ? (selectedProduct.nameKm || selectedProduct.name) : selectedProduct.name}</h2>

                <div className="modal-price-row">
                  <div className="modal-price-values">
                    <strong>{money(selectedProduct.price)}</strong>
                    <span className="modal-riel-pill">{toRiel(selectedProduct.price)}</span>
                    {selectedProduct.oldPrice && <del>{money(selectedProduct.oldPrice)}</del>}
                    {discountPct > 0 && <span className="modal-discount-badge">-{discountPct}%</span>}
                  </div>
                  <span className={`modal-stock-pill ${selectedProduct.stock <= 10 ? 'is-low' : ''}`}>
                    <i /> {selectedProduct.stock > 0 ? `${selectedProduct.stock} ${lang === 'km' ? 'ក្នុងស្តុក' : 'in stock'}` : (lang === 'km' ? 'អស់ស្តុក' : 'Out of stock')}
                  </span>
                </div>

                <div className="modal-rating-bar">
                  <span className="modal-stars">★★★★★</span>
                  <strong>4.9</strong>
                  <span>·</span>
                  <button type="button">{lang === 'km' ? '26 ការវាយតម្លៃ' : '26 verified reviews'}</button>
                </div>

                <p className="modal-description-v2">{cleanDesc}</p>

                <div className="modal-variant-block">
                  <div className="modal-variant-head">
                    <span>{lang === 'km' ? 'ទំហំ (Size)' : 'Select Size'}</span>
                    <small>{detailSize}</small>
                  </div>
                  <div className="modal-size-grid">
                    {sizeOptions.map((sz) => (
                      <button
                        type="button"
                        key={sz}
                        className={`modal-size-chip ${detailSize === sz ? 'is-selected' : ''}`}
                        onClick={() => setDetailSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="modal-action-row">
                  <div className="quantity-control modal-qty-box">
                    <button type="button" aria-label="Decrease quantity" disabled={Number(selectedProduct.stock ?? 0) <= 0 || detailQuantity <= 1} onClick={() => setDetailQuantity((quantity) => Math.max(1, quantity - 1))}><Icon name="minus" size={14} /></button>
                    <span>{detailQuantity}</span>
                    <button type="button" aria-label="Increase quantity" disabled={Number(selectedProduct.stock ?? 0) <= 0 || detailQuantity >= Number(selectedProduct.stock ?? 0)} onClick={() => setDetailQuantity((quantity) => Math.min(Math.max(1, selectedProduct.stock), quantity + 1))}><Icon name="plus" size={14} /></button>
                  </div>
                  <button
                    type="button"
                    className="button button-dark modal-add-btn"
                    disabled={Number(selectedProduct.stock ?? 0) <= 0}
                    onClick={() => { addToCart(selectedProduct, detailQuantity, detailSize); setSelectedProduct(null); }}
                  >
                    <span>
                      {Number(selectedProduct.stock ?? 0) <= 0
                        ? (lang === 'km' ? 'អស់ពីស្តុកហើយ' : 'Out of Stock')
                        : `${t.addToBag} · ${money(selectedProduct.price * detailQuantity)}`}
                    </span>
                    <Icon name="bag" size={17} />
                  </button>
                </div>

                <button type="button" className={`modal-wishlist-v2 ${wishlist.includes(selectedProduct.id) ? 'is-saved' : ''}`} onClick={() => toggleWishlist(selectedProduct)}>
                  <Icon name="heart" size={17} />
                  {wishlist.includes(selectedProduct.id)
                    ? (lang === 'km' ? 'បានរក្សាទុកក្នុងបញ្ជីចង់បាន' : 'Saved in Wishlist')
                    : (lang === 'km' ? 'រក្សាទុកក្នុងបញ្ជីចង់បាន' : 'Add to Wishlist')}
                </button>

                <div className="modal-trust-grid">
                  <div>
                    <strong>🚚 VET & J&T</strong>
                    <small>{lang === 'km' ? 'ដឹក 1–2 ថ្ងៃ' : '1–2 Day Courier'}</small>
                  </div>
                  <div>
                    <strong>💳 KHQR · ABA</strong>
                    <small>{lang === 'km' ? 'ACLEDA / COD' : 'Instant Pay'}</small>
                  </div>
                  <div>
                    <strong>🎁 {lang === 'km' ? 'ដឹកហ្វ្រី' : 'Free Ship'}</strong>
                    <small>{lang === 'km' ? 'ភ្នំពេញ & $50+' : 'Phnom Penh & $50+'}</small>
                  </div>
                </div>
              </div>
            </section>
          </div>
        );
      })()}

      {notice && (
        <div className="toast" role="status">
          <span>✳</span>{notice}
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}><Icon name="close" size={15} /></button>
        </div>
      )}
    </>
  );
}

export default App;
