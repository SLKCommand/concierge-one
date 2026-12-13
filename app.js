/* Errand Boy — marketplace demo (customer + vendor + live tracking).
   Everything is simulated in the browser: orders live in localStorage and sync between
   tabs of the same browser with BroadcastChannel. No payments, no real personal data. */
(function () {
'use strict';

// ---------- Keys & constants ----------
const LS = { orders: 'c1m-orders', lang: 'concierge-one-lang', role: 'c1m-role', auto: 'c1m-autoplay', vendor: 'c1m-vendor', cart: 'c1m-cart' };
const TRIP_MS = 70000;                // demo drive time (sped up)
const AUTO_DELAYS = { placed: 3500, accepted: 3000, preparing: 6000, ready: 2500 };
const DELIVERY_FEE = 3.99;
const HOME = { lat: 25.9318, lng: -80.1795 }; // demo drop-off point in North Miami Beach (not a real customer address)

const CATS = ['all', 'food', 'grocery', 'pharmacy', 'rides', 'errands'];
const CAT_EMOJI = { all: '✨', food: '🍽️', grocery: '🛒', pharmacy: '💊', rides: '🚗', errands: '📦' };

const VENDORS = [
  { id: 'sababa', cat: 'food', emoji: '🥙', bg: '#f2e4c6', lat: 25.9283, lng: -80.1665, rating: 4.8, mins: '20–30',
    name: { en: 'Sababa Grill', he: 'סבבה גריל' }, tag: { en: 'Shawarma, falafel & grill plates', he: 'שווארמה, פלאפל וצלחות גריל' },
    items: [
      { id: 's1', e: '🌯', p: 14.5, n: { en: 'Shawarma laffa', he: 'שווארמה בלאפה' }, d: { en: 'Chicken shawarma, tahini, Israeli salad', he: 'שווארמת עוף, טחינה, סלט ישראלי' } },
      { id: 's2', e: '🧆', p: 9, n: { en: 'Falafel pita', he: 'פלאפל בפיתה' }, d: { en: 'Five balls, hummus, pickles', he: 'חמישה כדורים, חומוס, חמוצים' } },
      { id: 's3', e: '🍢', p: 24, n: { en: 'Mixed grill plate', he: 'צלחת מעורב ירושלמי' }, d: { en: 'Kebab, chicken, rice and salads', he: 'קבב, עוף, אורז וסלטים' } },
      { id: 's4', e: '🥣', p: 8, n: { en: 'Hummus & pita', he: 'חומוס ופיתה' }, d: { en: 'Warm hummus with olive oil', he: 'חומוס חם עם שמן זית' } },
      { id: 's5', e: '🍋', p: 4, n: { en: 'Fresh lemonade', he: 'לימונדה טבעית' }, d: { en: 'With mint', he: 'עם נענע' } }
    ] },
  { id: 'bagels', cat: 'food', emoji: '🥯', bg: '#f6dcc8', lat: 25.9420, lng: -80.1720, rating: 4.7, mins: '15–25',
    name: { en: 'Ocean Bagels', he: 'אושן בייגלס' }, tag: { en: 'Bagels, lox & coffee', he: 'בייגלים, סלמון וקפה' },
    items: [
      { id: 'b1', e: '🥯', p: 5.5, n: { en: 'Everything bagel', he: 'בייגל אברית׳ינג' }, d: { en: 'With cream cheese', he: 'עם גבינת שמנת' } },
      { id: 'b2', e: '🐟', p: 16, n: { en: 'Lox platter', he: 'מגש סלמון מעושן' }, d: { en: 'Lox, onion, capers, tomato', he: 'סלמון, בצל, צלפים, עגבנייה' } },
      { id: 'b3', e: '🥪', p: 11, n: { en: 'Tuna melt', he: 'טונה מלט' }, d: { en: 'On a toasted bagel', he: 'על בייגל קלוי' } },
      { id: 'b4', e: '🧊', p: 4.5, n: { en: 'Iced coffee', he: 'קפה קר' }, d: { en: 'Large', he: 'גדול' } }
    ] },
  { id: 'crumb', cat: 'food', emoji: '🥐', bg: '#f4e7cf', lat: 25.9365, lng: -80.1870, rating: 4.9, mins: '20–35',
    name: { en: 'Golden Crumb Bakery', he: 'מאפיית גולדן קראמב' }, tag: { en: 'Pastries, babka & cakes', he: 'מאפים, בבקה ועוגות' },
    items: [
      { id: 'c1', e: '🥐', p: 3.75, n: { en: 'Butter croissant', he: 'קרואסון חמאה' }, d: { en: 'Baked this morning', he: 'נאפה הבוקר' } },
      { id: 'c2', e: '🍫', p: 14, n: { en: 'Chocolate babka', he: 'בבקה שוקולד' }, d: { en: 'Whole loaf', he: 'כיכר שלמה' } },
      { id: 'c3', e: '🥮', p: 12, n: { en: 'Rugelach box', he: 'קופסת רוגלך' }, d: { en: 'A dozen, mixed', he: 'תריסר, מעורב' } },
      { id: 'c4', e: '🎂', p: 38, n: { en: 'Birthday cake', he: 'עוגת יום הולדת' }, d: { en: 'Serves 10', he: 'ל-10 סועדים' } }
    ] },
  { id: 'fresh', cat: 'grocery', emoji: '🛒', bg: '#dcefd9', lat: 25.9230, lng: -80.1950, rating: 4.6, mins: '30–45',
    name: { en: 'Fresh Market NMB', he: 'פרש מרקט' }, tag: { en: 'Groceries & household staples', he: 'מצרכים ומוצרי בית' },
    items: [
      { id: 'f1', e: '🥛', p: 4.99, n: { en: 'Milk, 1 gallon', he: 'חלב, גלון' }, d: { en: 'Whole milk', he: 'חלב מלא' } },
      { id: 'f2', e: '🍞', p: 6.5, n: { en: 'Challah', he: 'חלה' }, d: { en: 'Fresh, braided', he: 'טרייה, קלועה' } },
      { id: 'f3', e: '🥚', p: 5.25, n: { en: 'Eggs, dozen', he: 'ביצים, תריסר' }, d: { en: 'Large, brown', he: 'גדולות, חומות' } },
      { id: 'f4', e: '🍌', p: 2.4, n: { en: 'Bananas', he: 'בננות' }, d: { en: 'One bunch', he: 'אשכול אחד' } },
      { id: 'f5', e: '🥑', p: 4.5, n: { en: 'Avocados (3)', he: 'אבוקדו (3)' }, d: { en: 'Ripe today', he: 'בשלים להיום' } },
      { id: 'f6', e: '🕯️', p: 3.99, n: { en: 'Shabbat candles', he: 'נרות שבת' }, d: { en: 'Box of 12', he: 'קופסה של 12' } }
    ] },
  { id: 'care', cat: 'pharmacy', emoji: '💊', bg: '#dde9f5', lat: 25.9470, lng: -80.1650, rating: 4.7, mins: '25–40',
    name: { en: 'CarePlus Pharmacy', he: 'בית מרקחת קר-פלוס' }, tag: { en: 'Over-the-counter & essentials', he: 'תרופות ללא מרשם ומוצרי יסוד' },
    items: [
      { id: 'p1', e: '💊', p: 8.99, n: { en: 'Pain reliever', he: 'משכך כאבים' }, d: { en: '50 tablets', he: '50 טבליות' } },
      { id: 'p2', e: '🧴', p: 10.5, n: { en: 'Cough syrup', he: 'סירופ לשיעול' }, d: { en: 'Honey lemon', he: 'דבש ולימון' } },
      { id: 'p3', e: '🩹', p: 5.49, n: { en: 'Bandages', he: 'פלסטרים' }, d: { en: 'Assorted sizes', he: 'מידות שונות' } },
      { id: 'p4', e: '🌡️', p: 14, n: { en: 'Digital thermometer', he: 'מדחום דיגיטלי' }, d: { en: 'Fast read', he: 'קריאה מהירה' } }
    ] },
  { id: 'coastal', cat: 'rides', emoji: '🚘', bg: '#e6e1f3', lat: 25.9180, lng: -80.1760, rating: 4.9, mins: '5–10',
    name: { en: 'Coastal Car Service', he: 'שירות נהגים קוסטל' }, tag: { en: 'Rides, airport runs, hourly driver', he: 'נסיעות, הסעות לשדה, נהג לפי שעה' },
    items: [
      { id: 'r1', e: '🚗', p: 15, n: { en: 'Local ride (up to 5 mi)', he: 'נסיעה מקומית (עד 8 ק״מ)' }, d: { en: 'Sedan, up to 4 people', he: 'רכב פרטי, עד 4 נוסעים' } },
      { id: 'r2', e: '✈️', p: 45, n: { en: 'Airport – FLL', he: 'שדה תעופה – פורט לודרדייל' }, d: { en: 'Flat rate', he: 'מחיר קבוע' } },
      { id: 'r3', e: '🛫', p: 55, n: { en: 'Airport – MIA', he: 'שדה תעופה – מיאמי' }, d: { en: 'Flat rate', he: 'מחיר קבוע' } },
      { id: 'r4', e: '⏱️', p: 40, n: { en: 'Hourly driver', he: 'נהג לפי שעה' }, d: { en: 'Per hour', he: 'לשעה' } }
    ] },
  { id: 'errands', cat: 'errands', emoji: '📦', bg: '#f3e0dc', lat: 25.9300, lng: -80.2000, rating: 4.8, mins: '30–60',
    name: { en: 'Quick Errands', he: 'סידורים מהירים' }, tag: { en: 'Pickups, drop-offs, dry cleaning', he: 'איסופים, משלוחים, ניקוי יבש' },
    items: [
      { id: 'e1', e: '📦', p: 12, n: { en: 'Pick up a package', he: 'איסוף חבילה' }, d: { en: 'From any local store', he: 'מכל חנות באזור' } },
      { id: 'e2', e: '👔', p: 15, n: { en: 'Dry cleaning run', he: 'שליחות לניקוי יבש' }, d: { en: 'Drop-off or pickup', he: 'מסירה או איסוף' } },
      { id: 'e3', e: '✉️', p: 10, n: { en: 'Post office drop-off', he: 'מסירה בדואר' }, d: { en: 'Up to 3 items', he: 'עד 3 פריטים' } },
      { id: 'e4', e: '🧾', p: 25, n: { en: 'Custom errand (30 min)', he: 'שליחות מותאמת (30 דק׳)' }, d: { en: 'Tell us what you need', he: 'ספרו לנו מה צריך' } }
    ] }
];

const DRIVERS = [
  { n: { en: 'David L.', he: 'דוד ל.' }, car: { en: 'White Toyota Camry', he: 'טויוטה קאמרי לבנה' }, plate: 'DMO 4821', r: 4.9 },
  { n: { en: 'Maria G.', he: 'מריה ג.' }, car: { en: 'Silver Honda Accord', he: 'הונדה אקורד כסופה' }, plate: 'DMO 7730', r: 4.8 },
  { n: { en: 'Yossi K.', he: 'יוסי ק.' }, car: { en: 'Black Tesla Model 3', he: 'טסלה מודל 3 שחורה' }, plate: 'DMO 1155', r: 5.0 },
  { n: { en: 'Andre P.', he: 'אנדרה פ.' }, car: { en: 'Blue Kia Niro', he: 'קיה נירו כחולה' }, plate: 'DMO 3092', r: 4.9 }
];

// ---------- Translations ----------
const T = {
  en: {
    customer: 'Customer', vendor: 'Vendor', autoplay: 'Auto-play', demoStrip: 'Demo only · no real orders, payments or personal data',
    hello: 'Good to see you', heroTitle: 'Anything, delivered.', heroSub: 'Food, groceries, pharmacy, rides and errands from local vendors — tracked live.',
    search: 'Search vendors or items', cat_all: 'All', cat_food: 'Food', cat_grocery: 'Grocery', cat_pharmacy: 'Pharmacy', cat_rides: 'Rides', cat_errands: 'Errands',
    nearby: 'Vendors near you', noResults: 'Nothing matches that search.', min: 'min', back: 'Back', add: 'Add', menu: 'Menu',
    viewCart: 'View cart', cart: 'Your cart', cartEmpty: 'Your cart is empty.', browse: 'Browse vendors', subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total',
    deliverTo: 'Deliver to', demoAddress: 'Demo address · North Miami Beach, FL', payDemo: 'Place order · demo, no charge',
    payNote: 'This is a demo. No card is collected and nothing is charged. In the real app this would be Apple Pay / Google Pay / card through a payment provider.',
    oneVendor: 'Your cart has items from another vendor. Start a new cart?', newCart: 'Start new cart', keep: 'Keep current cart',
    home: 'Home', orders: 'Orders', track: 'Track', noOrders: 'No orders yet. Pick a vendor and place one!', activeOrder: 'Active order', trackOrder: 'Track order', pastOrders: 'Past orders', activeOrders: 'Active orders',
    st_placed: 'Order placed', st_accepted: 'Accepted by vendor', st_preparing: 'Preparing', st_ready: 'Ready for pickup', st_ontheway: 'Driver on the way', st_delivered: 'Delivered',
    sd_placed: 'Waiting for the vendor to confirm', sd_accepted: 'The vendor confirmed your order', sd_preparing: 'Your order is being prepared', sd_ready: 'Waiting for a driver', sd_ontheway: 'Your driver is heading to you', sd_delivered: 'Enjoy! Thanks for ordering',
    eta: 'Arriving in', arrived: 'Arrived', demoTime: 'demo time, sped up', yourDriver: 'Your driver', call: 'Call', message: 'Message', callDemo: 'Demo only — calling and messaging the driver would work in the real app.',
    orderNo: 'Order', items: 'items', item: 'item', placedAt: 'Placed', reorder: 'Order again',
    whichVendor: 'Which vendor are you?', incoming: 'Incoming & active', done: 'Completed', vendorEmpty: 'No orders yet for this vendor. Switch to Customer and place one, or open this page in a second tab as the customer.',
    accept: 'Accept order', startPrep: 'Start preparing', markReady: 'Mark ready', assign: 'Assign driver', assigning: 'Finding a driver…', watch: 'Watch driver', waitingCustomer: 'Waiting for customer to receive',
    newOrderFor: 'New order for', autoOn: 'Auto-play is ON — the vendor side will move orders forward by itself.', autoOff: 'Auto-play is OFF — switch to Vendor to accept and dispatch orders.',
    settings: 'Settings', autoplayLong: 'Auto-play the vendor side', autoplayHelp: 'Great for showing it on one phone: orders get accepted, prepared and dispatched automatically.',
    language: 'Language', reset: 'Reset demo', resetHelp: 'Clears all demo orders and the cart on this device.', resetConfirm: 'Clear all demo orders?', resetDone: 'Demo reset',
    install: 'Install as an app', installIos: 'iPhone: open in Safari → Share button → “Add to Home Screen”.', installAndroid: 'Android: open in Chrome → ⋮ menu → “Install app” / “Add to Home screen”.', installNow: 'Install now',
    classic: 'Classic Errand Boy page', about: 'About this demo', aboutText: 'Everything here is simulated in your browser. Two tabs in the same browser stay in sync (customer in one, vendor in the other). The map is real OpenStreetMap; the driver and route are simulated.',
    close: 'Close', toastStatus: 'Order update', mapOffline: 'Map unavailable (offline). Tracking still works below.', you: 'You', driverLbl: 'Driver', from: 'From', rides_note: 'Pickup at the demo address',
    progress: 'Trip progress', switchVendor: 'View', cartTab: 'Cart'
  },
  he: {
    customer: 'לקוח', vendor: 'ספק', autoplay: 'הפעלה אוטומטית', demoStrip: 'הדגמה בלבד · אין הזמנות, תשלומים או מידע אישי אמיתיים',
    hello: 'טוב לראות אותך', heroTitle: 'הכול, עד הבית.', heroSub: 'אוכל, מכולת, בית מרקחת, נסיעות וסידורים מספקים מקומיים — עם מעקב חי.',
    search: 'חיפוש ספקים או מוצרים', cat_all: 'הכול', cat_food: 'אוכל', cat_grocery: 'מכולת', cat_pharmacy: 'בית מרקחת', cat_rides: 'נסיעות', cat_errands: 'סידורים',
    nearby: 'ספקים בקרבתך', noResults: 'לא נמצאו תוצאות לחיפוש.', min: 'דק׳', back: 'חזרה', add: 'הוספה', menu: 'תפריט',
    viewCart: 'לסל', cart: 'הסל שלך', cartEmpty: 'הסל שלך ריק.', browse: 'לעיון בספקים', subtotal: 'סכום ביניים', delivery: 'משלוח', total: 'סה״כ',
    deliverTo: 'משלוח אל', demoAddress: 'כתובת הדגמה · צפון מיאמי ביץ׳, פלורידה', payDemo: 'ביצוע הזמנה · הדגמה, ללא חיוב',
    payNote: 'זוהי הדגמה. לא נאספים פרטי כרטיס ושום דבר לא מחויב. באפליקציה האמיתית התשלום יהיה ב-Apple Pay / Google Pay / כרטיס דרך ספק תשלומים.',
    oneVendor: 'בסל יש מוצרים מספק אחר. להתחיל סל חדש?', newCart: 'סל חדש', keep: 'להשאיר את הסל',
    home: 'בית', orders: 'הזמנות', track: 'מעקב', noOrders: 'עדיין אין הזמנות. בחרו ספק והזמינו!', activeOrder: 'הזמנה פעילה', trackOrder: 'מעקב הזמנה', pastOrders: 'הזמנות קודמות', activeOrders: 'הזמנות פעילות',
    st_placed: 'ההזמנה התקבלה', st_accepted: 'הספק אישר', st_preparing: 'בהכנה', st_ready: 'מוכן לאיסוף', st_ontheway: 'השליח בדרך', st_delivered: 'נמסר',
    sd_placed: 'ממתין לאישור הספק', sd_accepted: 'הספק אישר את ההזמנה', sd_preparing: 'ההזמנה שלך בהכנה', sd_ready: 'ממתין לשליח', sd_ontheway: 'השליח בדרך אליך', sd_delivered: 'בתיאבון! תודה שהזמנת',
    eta: 'מגיע בעוד', arrived: 'הגיע', demoTime: 'זמן הדגמה, מואץ', yourDriver: 'השליח שלך', call: 'חיוג', message: 'הודעה', callDemo: 'הדגמה בלבד — חיוג והודעות לשליח יעבדו באפליקציה האמיתית.',
    orderNo: 'הזמנה', items: 'פריטים', item: 'פריט', placedAt: 'הוזמן', reorder: 'להזמין שוב',
    whichVendor: 'איזה ספק אתה?', incoming: 'נכנסות ופעילות', done: 'הושלמו', vendorEmpty: 'עדיין אין הזמנות לספק הזה. עברו ל"לקוח" והזמינו, או פתחו את הדף בכרטיסייה נוספת בתור לקוח.',
    accept: 'אישור הזמנה', startPrep: 'התחלת הכנה', markReady: 'סימון כמוכן', assign: 'שיבוץ שליח', assigning: 'מחפש שליח…', watch: 'צפייה בשליח', waitingCustomer: 'ממתין למסירה ללקוח',
    newOrderFor: 'הזמנה חדשה עבור', autoOn: 'הפעלה אוטומטית פועלת — צד הספק יקדם את ההזמנות לבד.', autoOff: 'הפעלה אוטומטית כבויה — עברו ל"ספק" כדי לאשר ולשגר הזמנות.',
    settings: 'הגדרות', autoplayLong: 'הפעלה אוטומטית של צד הספק', autoplayHelp: 'מעולה להצגה בטלפון אחד: ההזמנות מאושרות, מוכנות ונשלחות אוטומטית.',
    language: 'שפה', reset: 'איפוס ההדגמה', resetHelp: 'מוחק את כל הזמנות ההדגמה והסל במכשיר הזה.', resetConfirm: 'למחוק את כל הזמנות ההדגמה?', resetDone: 'ההדגמה אופסה',
    install: 'התקנה כאפליקציה', installIos: 'אייפון: פתחו בספארי ← כפתור השיתוף ← "הוסף למסך הבית".', installAndroid: 'אנדרואיד: פתחו בכרום ← תפריט ⋮ ← "התקנת אפליקציה" / "הוספה למסך הבית".', installNow: 'להתקין עכשיו',
    classic: 'הדף הקלאסי של Errand Boy', about: 'על ההדגמה', aboutText: 'הכול כאן מדומה בדפדפן. שתי כרטיסיות באותו דפדפן מסתנכרנות (לקוח באחת, ספק בשנייה). המפה היא OpenStreetMap אמיתית; השליח והמסלול מדומים.',
    close: 'סגירה', toastStatus: 'עדכון הזמנה', mapOffline: 'המפה לא זמינה (אין חיבור). המעקב ממשיך לעבוד למטה.', you: 'את/ה', driverLbl: 'שליח', from: 'מאת', rides_note: 'איסוף מכתובת ההדגמה',
    progress: 'התקדמות הנסיעה', switchVendor: 'צפייה', cartTab: 'סל'
  }
};

// ---------- State ----------
const state = {
  lang: get(LS.lang, 'en') === 'he' ? 'he' : 'en',
  role: get(LS.role, 'customer'),
  auto: get(LS.auto, '1') === '1',
  vendorSelf: get(LS.vendor, 'sababa'),
  screen: 'home', vendorId: null, orderId: null, cat: 'all', q: '', sheet: null
};
if (state.role === 'vendor') state.screen = 'vqueue';
const seen = {}; // last known status per order (for toasts)
let installEvt = null;

function get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function t(k) { return (T[state.lang] && T[state.lang][k]) || T.en[k] || k; }
function L(o) { return o ? (o[state.lang] || o.en) : ''; }
function money(n) { return '<bdi>$' + n.toFixed(2) + '</bdi>'; }
function vendorById(id) { return VENDORS.find(v => v.id === id); }
function itemOf(v, id) { return v.items.find(i => i.id === id); }

// ---------- Orders store (localStorage + BroadcastChannel) ----------
const bc = ('BroadcastChannel' in window) ? new BroadcastChannel('c1-market') : null;
function loadOrders() { try { return JSON.parse(localStorage.getItem(LS.orders)) || []; } catch (e) { return []; } }
function saveOrders(os) { set(LS.orders, JSON.stringify(os)); if (bc) bc.postMessage({ type: 'orders' }); }
function updateOrder(id, fn) {
  const os = loadOrders(); const o = os.find(x => x.id === id); if (!o) return null;
  fn(o); saveOrders(os); ordersChanged(); return o;
}
function setStatus(id, status) {
  updateOrder(id, o => { if (o.status !== status) { o.status = status; o.times[status] = Date.now(); } });
}
if (bc) bc.onmessage = (e) => { if (e.data && e.data.type === 'orders') ordersChanged(); if (e.data && e.data.type === 'reset') { ordersChanged(); } };
window.addEventListener('storage', (e) => { if (e.key === LS.orders) ordersChanged(); if (e.key === LS.auto) { state.auto = get(LS.auto, '1') === '1'; render(); } });

function loadCart() { try { return JSON.parse(localStorage.getItem(LS.cart)) || { vendorId: null, items: {} }; } catch (e) { return { vendorId: null, items: {} }; } }
function saveCart(c) { set(LS.cart, JSON.stringify(c)); }
function cartCount(c) { return Object.values(c.items).reduce((a, b) => a + b, 0); }
function cartSubtotal(c) { const v = vendorById(c.vendorId); if (!v) return 0; return Object.entries(c.items).reduce((s, [id, q]) => s + (itemOf(v, id) ? itemOf(v, id).p * q : 0), 0); }

// ---------- Routing ----------
function fallbackRoute(a, b) {
  // Street-grid style path (east-west, then north-south) when online routing isn't available.
  return [[a.lat, a.lng], [a.lat, (a.lng + b.lng) / 2], [(a.lat + b.lat) / 2, (a.lng + b.lng) / 2], [(a.lat + b.lat) / 2, b.lng], [b.lat, b.lng]];
}
async function getRoute(a, b) {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
    const url = 'https://router.project-osrm.org/route/v1/driving/' + a.lng + ',' + a.lat + ';' + b.lng + ',' + b.lat + '?overview=full&geometries=geojson';
    const r = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
    const j = await r.json();
    const c = j && j.routes && j.routes[0] && j.routes[0].geometry.coordinates;
    if (c && c.length > 1) {
      const pts = c.map(p => [p[1], p[0]]);
      pts.unshift([a.lat, a.lng]); pts.push([b.lat, b.lng]);
      return pts;
    }
  } catch (e) {}
  return fallbackRoute(a, b);
}
const routeCache = {};
function routeMetrics(o) {
  if (routeCache[o.id] && routeCache[o.id].src === o.route) return routeCache[o.id];
  const cum = [0];
  for (let i = 1; i < o.route.length; i++) {
    const [la1, lo1] = o.route[i - 1], [la2, lo2] = o.route[i];
    const dx = (lo2 - lo1) * Math.cos(la1 * Math.PI / 180), dy = la2 - la1;
    cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  return (routeCache[o.id] = { src: o.route, cum, len: cum[cum.length - 1] || 1 });
}
function tripProgress(o, now) { if (!o.tripStart) return 0; return Math.max(0, Math.min(1, ((now || Date.now()) - o.tripStart) / o.tripMs)); }
function posAt(o, p) {
  const m = routeMetrics(o), target = p * m.len, r = o.route;
  for (let i = 1; i < r.length; i++) {
    if (m.cum[i] >= target) {
      const seg = (m.cum[i] - m.cum[i - 1]) || 1, f = (target - m.cum[i - 1]) / seg;
      return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * f, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * f];
    }
  }
  return r[r.length - 1];
}
// gentle ease so the car accelerates/slows at ends
function ease(p) { return p < 0.06 ? p * p / 0.12 : p > 0.94 ? 1 - (1 - p) * (1 - p) / 0.12 : p; }

// ---------- Actions ----------
function placeOrder() {
  const c = loadCart(); if (!c.vendorId || !cartCount(c)) return;
  const sub = cartSubtotal(c);
  const o = {
    id: 'EB-' + Math.floor(1000 + Math.random() * 9000), vendorId: c.vendorId,
    items: Object.entries(c.items).map(([id, qty]) => ({ id, qty })),
    subtotal: sub, fee: DELIVERY_FEE, total: sub + DELIVERY_FEE,
    status: 'placed', times: { placed: Date.now() }, driver: null, route: null, tripStart: null, tripMs: TRIP_MS
  };
  const os = loadOrders(); os.unshift(o); seen[o.id] = 'placed'; saveOrders(os);
  saveCart({ vendorId: null, items: {} });
  state.vendorSelf = o.vendorId; set(LS.vendor, o.vendorId); // vendor side opens on this vendor
  go('track', { orderId: o.id });
}
async function assignDriver(id) {
  const os = loadOrders(); const o = os.find(x => x.id === id);
  if (!o || o.status !== 'ready' || (o.assigning && Date.now() - o.assigning < 8000)) return;
  o.assigning = Date.now(); saveOrders(os); render();
  const v = vendorById(o.vendorId);
  const route = await getRoute({ lat: v.lat, lng: v.lng }, HOME);
  updateOrder(id, x => {
    if (x.status !== 'ready') return;
    x.driver = Math.floor(Math.random() * DRIVERS.length); x.route = route;
    x.tripStart = Date.now(); x.tripMs = TRIP_MS; x.status = 'ontheway'; x.times.ontheway = Date.now(); delete x.assigning;
  });
}
function vendorAction(id) {
  const o = loadOrders().find(x => x.id === id); if (!o) return;
  if (o.status === 'placed') setStatus(id, 'accepted');
  else if (o.status === 'accepted') setStatus(id, 'preparing');
  else if (o.status === 'preparing') setStatus(id, 'ready');
  else if (o.status === 'ready') assignDriver(id);
}

// Background ticker: delivers on arrival, and auto-advances the vendor side when Auto-play is on.
function tick() {
  const now = Date.now(); const os = loadOrders(); let changed = false; const toAssign = [];
  for (const o of os) {
    if (o.status === 'ontheway' && o.tripStart && now >= o.tripStart + o.tripMs) { o.status = 'delivered'; o.times.delivered = now; changed = true; continue; }
    if (!state.auto) continue;
    const since = now - (o.times[o.status] || now);
    if (o.status === 'placed' && since > AUTO_DELAYS.placed) { o.status = 'accepted'; o.times.accepted = now; changed = true; }
    else if (o.status === 'accepted' && since > AUTO_DELAYS.accepted) { o.status = 'preparing'; o.times.preparing = now; changed = true; }
    else if (o.status === 'preparing' && since > AUTO_DELAYS.preparing) { o.status = 'ready'; o.times.ready = now; changed = true; }
    else if (o.status === 'ready' && since > AUTO_DELAYS.ready) toAssign.push(o.id);
  }
  if (changed) { saveOrders(os); ordersChanged(); }
  toAssign.forEach(assignDriver);
}

function ordersChanged() {
  const os = loadOrders();
  for (const o of os) {
    const prev = seen[o.id];
    if (prev !== undefined && prev !== o.status) notify(o);
    else if (prev === undefined && o.status === 'placed' && state.role === 'vendor' && Date.now() - o.times.placed < 15000) notify(o, true);
    seen[o.id] = o.status;
  }
  render();
}
function notify(o, isNew) {
  const v = vendorById(o.vendorId);
  if (state.role === 'vendor') {
    if (isNew) toast('🔔', t('newOrderFor') + ' ' + L(v.name) + ' · ' + o.id);
    return;
  }
  if (o.status === 'ready') return;
  const icons = { accepted: '✅', preparing: '👩‍🍳', ontheway: '🛵', delivered: '🎉' };
  toast(icons[o.status] || '🔔', L(v.name) + ': ' + t('st_' + o.status));
}
let toastTimer = null;
function toast(icon, text) {
  const el = document.getElementById('toast');
  el.innerHTML = '<span style="font-size:22px">' + icon + '</span><span>' + text + '</span>';
  el.classList.add('show'); clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) {} }
}

// ---------- Navigation ----------
function go(screen, extra) { Object.assign(state, { screen }, extra || {}); render(); window.scrollTo(0, 0); }
function setRole(r) { state.role = r; set(LS.role, r); state.screen = r === 'vendor' ? 'vqueue' : 'home'; render(); window.scrollTo(0, 0); }
function setLang(l) {
  state.lang = l; set(LS.lang, l);
  document.documentElement.lang = l; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
  mapKey = null; render();
}
function setAuto(on) { state.auto = on; set(LS.auto, on ? '1' : '0'); render(); }

// ---------- Map (Leaflet) ----------
const mapEl = document.createElement('div'); mapEl.id = 'map'; mapEl.setAttribute('dir', 'ltr');
let map = null, mapKey = null, layers = [], driverMarker = null, mapOrder = null;
function pinIcon(emoji, cls) { return L_.divIcon({ className: '', html: '<div class="pin ' + cls + '">' + emoji + '</div>', iconSize: [42, 42], iconAnchor: [21, 21] }); }
let L_ = null;
function mountMap(o) {
  const slot = document.getElementById('mapSlot'); if (!slot) return;
  slot.replaceWith(mapEl);
  L_ = window.L;
  if (!L_) { mapEl.innerHTML = '<div class="mapfail">' + t('mapOffline') + '</div>'; return; }
  if (!map) {
    map = L_.map(mapEl, { zoomControl: false, attributionControl: true });
    L_.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
    map.setView([HOME.lat, HOME.lng], 14);
  }
  setTimeout(() => map.invalidateSize(), 0);
  const v = vendorById(o.vendorId);
  const key = o.id + '|' + (o.route ? 'r' : 'n') + '|' + state.lang;
  mapOrder = o;
  if (key === mapKey) return;
  mapKey = key;
  layers.forEach(l => map.removeLayer(l)); layers = []; driverMarker = null;
  layers.push(L_.marker([v.lat, v.lng], { icon: pinIcon(v.emoji, '') }).bindTooltip(L(v.name)).addTo(map));
  layers.push(L_.marker([HOME.lat, HOME.lng], { icon: pinIcon('🏠', 'home') }).bindTooltip(t('you')).addTo(map));
  if (o.route) {
    layers.push(L_.polyline(o.route, { color: '#18352e', weight: 5, opacity: .8 }).addTo(map));
    const dIcon = v.cat === 'rides' ? '🚗' : '🛵';
    driverMarker = L_.marker(posAt(o, ease(tripProgress(o))), { icon: pinIcon(dIcon, 'driver'), zIndexOffset: 1000 }).addTo(map);
    layers.push(driverMarker);
    map.fitBounds(L_.latLngBounds(o.route), { padding: [40, 40] });
  } else {
    map.fitBounds(L_.latLngBounds([[v.lat, v.lng], [HOME.lat, HOME.lng]]), { padding: [60, 60] });
  }
}
function fmtEta(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function frame() {
  const o = mapOrder;
  if (o && document.body.contains(mapEl) && o.route && o.status === 'ontheway') {
    const now = Date.now(), p = tripProgress(o, now);
    if (driverMarker) driverMarker.setLatLng(posAt(o, ease(p)));
    const eta = document.getElementById('etaV'); if (eta) eta.textContent = fmtEta(o.tripStart + o.tripMs - now);
    const bar = document.getElementById('tripBar'); if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
  }
  requestAnimationFrame(frame);
}

// ---------- Views ----------
function header() {
  return '<header class="top">' +
    '<div class="row"><div class="brand"><img class="logo" src="icons/errand-boy-badge.png" width="36" height="36" alt="">Errand Boy</div>' +
    '<button class="pill" data-act="lang" aria-label="Language">' + (state.lang === 'en' ? 'עברית' : 'English') + '</button>' +
    '<button class="iconbtn" data-act="settings" aria-label="' + t('settings') + '">⚙︎</button></div>' +
    '<div class="row" style="margin-top:10px"><div class="seg" role="tablist">' +
    '<button class="' + (state.role === 'customer' ? 'on' : '') + '" data-role="customer">🧑 ' + t('customer') + '</button>' +
    '<button class="' + (state.role === 'vendor' ? 'on' : '') + '" data-role="vendor">🏪 ' + t('vendor') + '</button></div>' +
    '<button class="pill ' + (state.auto ? 'on' : '') + '" data-act="auto">' + (state.auto ? '▶ ' : '⏸ ') + t('autoplay') + '</button></div>' +
    '</header><div class="demo-strip">' + t('demoStrip') + '</div>';
}
function vendorCard(v) {
  return '<button class="card vendor" data-vendor="' + v.id + '"><div class="vthumb" style="background:' + v.bg + '">' + v.emoji + '</div>' +
    '<div class="grow"><div class="vname">' + L(v.name) + '</div><div class="muted small">' + L(v.tag) + '</div>' +
    '<div class="meta"><span>⭐ ' + v.rating + '</span><span>⏱ <bdi>' + v.mins + '</bdi> ' + t('min') + '</span><span>' + CAT_EMOJI[v.cat] + ' ' + t('cat_' + v.cat) + '</span></div></div></button>';
}
function activeOrders() { return loadOrders().filter(o => o.status !== 'delivered'); }
function viewHome() {
  const q = state.q.trim().toLowerCase();
  const list = VENDORS.filter(v => (state.cat === 'all' || v.cat === state.cat) &&
    (!q || [v.name.en, v.name.he, v.tag.en, v.tag.he].concat(v.items.flatMap(i => [i.n.en, i.n.he])).some(s => s.toLowerCase().includes(q))));
  const act = activeOrders()[0];
  let h = '';
  if (act) {
    const v = vendorById(act.vendorId);
    h += '<button class="card vendor" data-track="' + act.id + '" style="border:2px solid var(--gold)"><div class="vthumb" style="background:' + v.bg + '">' + v.emoji + '</div><div class="grow"><div class="small muted">' + t('activeOrder') + ' · <bdi>' + act.id + '</bdi></div><div class="vname">' + t('st_' + act.status) + '</div><div class="small" style="color:var(--green);font-weight:700">' + t('trackOrder') + ' <span class="flip">→</span></div></div></button>';
  }
  h += '<div class="hero"><div class="big">🛵</div><div class="small" style="opacity:.8">' + t('hello') + '</div><h1 style="color:var(--paper)">' + t('heroTitle') + '</h1><div class="small" style="opacity:.9;max-width:80%">' + t('heroSub') + '</div></div>';
  h += '<input class="search" id="q" type="search" placeholder="' + t('search') + '" value="' + state.q.replace(/"/g, '&quot;') + '">';
  h += '<div class="chips">' + CATS.map(c => '<button class="chip ' + (state.cat === c ? 'on' : '') + '" data-cat="' + c + '">' + CAT_EMOJI[c] + ' ' + t('cat_' + c) + '</button>').join('') + '</div>';
  h += '<h2>' + t('nearby') + '</h2>';
  h += list.length ? list.map(vendorCard).join('') : '<div class="empty"><div class="e">🔍</div>' + t('noResults') + '</div>';
  return h;
}
function viewMenu() {
  const v = vendorById(state.vendorId); const c = loadCart();
  let h = '<button class="back" data-go="home"><span class="flip">←</span> ' + t('back') + '</button>';
  h += '<div class="card vendor" style="cursor:default"><div class="vthumb" style="background:' + v.bg + '">' + v.emoji + '</div><div class="grow"><h1 style="font-size:21px">' + L(v.name) + '</h1><div class="muted small">' + L(v.tag) + '</div><div class="meta"><span>⭐ ' + v.rating + '</span><span>⏱ <bdi>' + v.mins + '</bdi> ' + t('min') + '</span></div></div></div>';
  h += '<h2>' + t('menu') + '</h2><div class="card">';
  h += v.items.map(i => {
    const q = c.vendorId === v.id ? (c.items[i.id] || 0) : 0;
    return '<div class="item"><div class="iemoji">' + i.e + '</div><div class="grow"><div style="font-weight:700">' + L(i.n) + '</div><div class="muted small">' + L(i.d) + '</div><div class="price small">' + money(i.p) + '</div></div>' +
      (q ? '<div class="qty"><button class="minus" data-dec="' + i.id + '">−</button><b>' + q + '</b><button data-inc="' + i.id + '">+</button></div>'
         : '<button class="btn sm" data-inc="' + i.id + '">+ ' + t('add') + '</button>') + '</div>';
  }).join('');
  h += '</div>';
  return h;
}
function viewCart() {
  const c = loadCart(); const v = vendorById(c.vendorId);
  let h = '<button class="back" data-go="' + (v ? 'menu' : 'home') + '"><span class="flip">←</span> ' + t('back') + '</button><h1>' + t('cart') + '</h1>';
  if (!v || !cartCount(c)) return h + '<div class="empty"><div class="e">🧺</div>' + t('cartEmpty') + '<br><br><button class="btn sm" data-go="home">' + t('browse') + '</button></div>';
  h += '<div class="muted small" style="margin-bottom:10px">' + t('from') + ': <b>' + L(v.name) + '</b></div><div class="card">';
  h += Object.entries(c.items).map(([id, q]) => { const i = itemOf(v, id); return '<div class="item"><div class="iemoji">' + i.e + '</div><div class="grow"><div style="font-weight:700">' + L(i.n) + '</div><div class="price small">' + money(i.p * q) + '</div></div><div class="qty"><button class="minus" data-dec="' + id + '">−</button><b>' + q + '</b><button data-inc="' + id + '">+</button></div></div>'; }).join('');
  h += '</div><div class="card"><div class="small muted">' + t('deliverTo') + '</div><div style="font-weight:700">📍 ' + (v.cat === 'rides' ? t('rides_note') : t('demoAddress')) + '</div></div>';
  const sub = cartSubtotal(c);
  h += '<div class="card"><div class="sumrow"><span>' + t('subtotal') + '</span><span>' + money(sub) + '</span></div><div class="sumrow"><span>' + t('delivery') + '</span><span>' + money(DELIVERY_FEE) + '</span></div><div class="sumrow total"><span>' + t('total') + '</span><span>' + money(sub + DELIVERY_FEE) + '</span></div></div>';
  h += '<div class="note">🔒 ' + t('payNote') + '</div>';
  h += '<button class="btn gold" data-act="place">' + t('payDemo') + '</button>';
  h += '<div class="small muted" style="margin-top:10px;text-align:center">' + (state.auto ? t('autoOn') : t('autoOff')) + '</div>';
  return h;
}
const STEPS = ['placed', 'accepted', 'preparing', 'ontheway', 'delivered'];
function stepIdx(s) { return { placed: 0, accepted: 1, preparing: 2, ready: 2, ontheway: 3, delivered: 4 }[s]; }
function timeline(o) {
  const cur = stepIdx(o.status);
  return '<ul class="timeline">' + STEPS.map((s, i) => {
    const cls = (i < cur || o.status === 'delivered') ? 'done' : i === cur ? 'now' : '';
    const label = (s === 'preparing' && o.status === 'ready') ? t('st_ready') : t('st_' + s);
    const ts = o.times[s] || (s === 'preparing' && o.times.ready);
    return '<li class="' + cls + '"><div class="tdot">' + (cls === 'done' ? '✓' : i + 1) + '</div><div><div class="tlabel">' + label + '</div>' +
      (ts ? '<div class="small muted"><bdi>' + new Date(ts).toLocaleTimeString(state.lang === 'he' ? 'he-IL' : 'en-US', { hour: 'numeric', minute: '2-digit' }) + '</bdi></div>' : '') + '</div></li>';
  }).join('') + '</ul>';
}
function driverCard(o) {
  if (o.driver == null) return '';
  const d = DRIVERS[o.driver];
  return '<div class="card"><div class="small muted" style="margin-bottom:8px">' + t('yourDriver') + '</div><div class="driver"><div class="avatar">' + L(d.n).charAt(0) + '</div><div class="grow"><div style="font-weight:800">' + L(d.n) + ' · ⭐ ' + d.r + '</div><div class="small muted">' + L(d.car) + '</div><span class="plate">' + d.plate + '</span></div>' +
    '<button class="btn sm ghost" data-act="calldemo">📞</button><button class="btn sm ghost" data-act="calldemo">💬</button></div>' +
    (o.status === 'ontheway' ? '<div class="progress"><div id="tripBar" style="width:' + (tripProgress(o) * 100).toFixed(1) + '%"></div></div>' : '') + '</div>';
}
function orderSummary(o) {
  const v = vendorById(o.vendorId);
  return '<div class="card"><div class="ord-head"><div><div style="font-weight:800">' + L(v.name) + '</div><div class="small muted">' + t('orderNo') + ' <bdi>' + o.id + '</bdi></div></div><div class="price">' + money(o.total) + '</div></div>' +
    '<div class="small" style="margin-top:8px">' + o.items.map(it => { const i = itemOf(v, it.id); return i ? '<div>' + i.e + ' <bdi>' + it.qty + '×</bdi> ' + L(i.n) + '</div>' : ''; }).join('') + '</div></div>';
}
function trackPanel(o) {
  const etaHtml = o.status === 'ontheway'
    ? '<div class="etabox"><div class="small" style="opacity:.85">' + t('eta') + '</div><div class="v" id="etaV">' + fmtEta(o.tripStart + o.tripMs - Date.now()) + '</div><div style="font-size:10px;opacity:.7">' + t('demoTime') + '</div></div>'
    : o.status === 'delivered' ? '<div class="etabox"><div class="v">🎉 ' + t('arrived') + '</div></div>' : '';
  return '<div id="mapWrap"><div id="mapSlot"></div>' + etaHtml + '</div>';
}
function viewTrack() {
  const o = loadOrders().find(x => x.id === state.orderId);
  if (!o) return viewOrders();
  let h = '<button class="back" data-go="orders"><span class="flip">←</span> ' + t('orders') + '</button>';
  h += '<div class="row" style="justify-content:space-between"><h1>' + t('st_' + o.status) + '</h1><span class="status ' + o.status + '">' + t('st_' + o.status) + '</span></div>';
  h += '<div class="muted" style="margin-bottom:12px">' + t('sd_' + o.status) + '</div>';
  h += trackPanel(o) + driverCard(o) + '<div class="card">' + timeline(o) + '</div>' + orderSummary(o);
  if (o.status === 'delivered') h += '<button class="btn ghost" data-reorder="' + o.id + '">↻ ' + t('reorder') + '</button>';
  return h;
}
function orderRow(o, forVendor) {
  const v = vendorById(o.vendorId); const n = o.items.reduce((a, b) => a + b.qty, 0);
  return '<button class="card vendor" data-track="' + o.id + '"><div class="vthumb" style="background:' + v.bg + ';width:52px;height:52px;font-size:26px">' + v.emoji + '</div><div class="grow"><div class="ord-head"><div style="font-weight:800">' + L(v.name) + '</div><span class="status ' + o.status + '">' + t('st_' + o.status) + '</span></div><div class="small muted"><bdi>' + o.id + '</bdi> · <bdi>' + n + '</bdi> ' + (n === 1 ? t('item') : t('items')) + ' · ' + money(o.total) + '</div></div></button>';
}
function viewOrders() {
  const os = loadOrders();
  let h = '<h1>' + t('orders') + '</h1>';
  if (!os.length) return h + '<div class="empty"><div class="e">🧾</div>' + t('noOrders') + '<br><br><button class="btn sm" data-go="home">' + t('browse') + '</button></div>';
  const act = os.filter(o => o.status !== 'delivered'), past = os.filter(o => o.status === 'delivered');
  if (act.length) h += '<h2>' + t('activeOrders') + '</h2>' + act.map(o => orderRow(o)).join('');
  if (past.length) h += '<h2>' + t('pastOrders') + '</h2>' + past.map(o => orderRow(o)).join('');
  return h;
}
// ----- Vendor side -----
function viewVendorQueue() {
  const os = loadOrders();
  let h = '<h2 style="margin-top:4px">' + t('whichVendor') + '</h2><div class="vpick">' + VENDORS.map(v => {
    const n = os.filter(o => o.vendorId === v.id && o.status !== 'delivered').length;
    return '<button class="' + (state.vendorSelf === v.id ? 'on' : '') + '" data-self="' + v.id + '"><span style="font-size:22px">' + v.emoji + '</span><span class="small" style="font-weight:700">' + L(v.name) + '</span>' + (n ? '<span class="badge">' + n + '</span>' : '') + '</button>';
  }).join('') + '</div>';
  const v = vendorById(state.vendorSelf) || VENDORS[0];
  const mine = os.filter(o => o.vendorId === v.id);
  const act = mine.filter(o => o.status !== 'delivered'), done = mine.filter(o => o.status === 'delivered');
  h += '<div class="note" style="margin-top:14px">' + (state.auto ? '▶ ' + t('autoOn') : '⏸ ' + t('autoplayHelp')) + '</div>';
  h += '<h2>' + v.emoji + ' ' + L(v.name) + ' · ' + t('incoming') + '</h2>';
  if (!act.length) h += '<div class="empty"><div class="e">🏪</div>' + t('vendorEmpty') + '</div>';
  h += act.map(o => {
    const btn = o.status === 'placed' ? t('accept') : o.status === 'accepted' ? t('startPrep') : o.status === 'preparing' ? t('markReady') : o.status === 'ready' ? (o.assigning ? t('assigning') : t('assign')) : '';
    return '<div class="card"><div class="ord-head"><div><div style="font-weight:800"><bdi>' + o.id + '</bdi></div><div class="small muted">' + t('placedAt') + ' <bdi>' + new Date(o.times.placed).toLocaleTimeString(state.lang === 'he' ? 'he-IL' : 'en-US', { hour: 'numeric', minute: '2-digit' }) + '</bdi></div></div><span class="status ' + o.status + '">' + t('st_' + o.status) + '</span></div>' +
      '<div class="small" style="margin-top:8px">' + o.items.map(it => { const i = itemOf(v, it.id); return i ? '<div>' + i.e + ' <bdi>' + it.qty + '×</bdi> ' + L(i.n) + '</div>' : ''; }).join('') + '</div>' +
      '<div class="sumrow total" style="font-size:15px"><span>' + t('total') + '</span><span>' + money(o.total) + '</span></div>' +
      '<div class="actions">' + (btn ? '<button class="btn sm ' + (o.status === 'ready' ? 'gold' : '') + '" data-vact="' + o.id + '"' + (o.assigning ? ' disabled' : '') + '>' + btn + '</button>' : '') +
      (o.status === 'ontheway' ? '<button class="btn sm gold" data-vtrack="' + o.id + '">🛵 ' + t('watch') + '</button>' : '') + '</div></div>';
  }).join('');
  if (done.length) h += '<h2>' + t('done') + '</h2>' + done.map(o => orderRow(o, true)).join('');
  return h;
}
function viewVendorTrack() {
  const o = loadOrders().find(x => x.id === state.orderId);
  if (!o) return viewVendorQueue();
  return '<button class="back" data-go="vqueue"><span class="flip">←</span> ' + t('back') + '</button>' +
    '<div class="row" style="justify-content:space-between"><h1><bdi>' + o.id + '</bdi></h1><span class="status ' + o.status + '">' + t('st_' + o.status) + '</span></div><div style="height:10px"></div>' +
    trackPanel(o) + driverCard(o) + '<div class="card">' + timeline(o) + '</div>' + orderSummary(o);
}
function settingsSheet() {
  return '<div class="sheet-bg" data-act="closesheet"><div class="sheet" data-stop="1"><div class="row" style="justify-content:space-between"><h1 style="font-size:22px">' + t('settings') + '</h1><button class="btn sm ghost" data-act="closesheet">' + t('close') + '</button></div>' +
    '<div class="setrow"><div class="grow"><div style="font-weight:700">' + t('autoplayLong') + '</div><div class="small muted">' + t('autoplayHelp') + '</div></div><button class="switch ' + (state.auto ? 'on' : '') + '" data-act="auto" aria-label="' + t('autoplay') + '"></button></div>' +
    '<div class="setrow"><div class="grow" style="font-weight:700">' + t('language') + '</div><div class="seg" style="flex:none;background:#e3dfd2"><button class="' + (state.lang === 'en' ? 'on' : '') + '" data-lang="en" style="color:var(--green)">English</button><button class="' + (state.lang === 'he' ? 'on' : '') + '" data-lang="he" style="color:var(--green)">עברית</button></div></div>' +
    '<div class="setrow" style="display:block"><div style="font-weight:700">📲 ' + t('install') + '</div><div class="small muted" style="margin-top:4px">' + t('installIos') + '<br>' + t('installAndroid') + '</div>' + (installEvt ? '<button class="btn sm" style="margin-top:8px" data-act="install">' + t('installNow') + '</button>' : '') + '</div>' +
    '<div class="setrow" style="display:block"><div style="font-weight:700">ℹ️ ' + t('about') + '</div><div class="small muted" style="margin-top:4px">' + t('aboutText') + '</div></div>' +
    '<div class="setrow"><div class="grow"><div style="font-weight:700">' + t('reset') + '</div><div class="small muted">' + t('resetHelp') + '</div></div><button class="btn sm ghost" data-act="reset">↺</button></div>' +
    '<div style="padding-top:14px"><a href="classic/" style="color:var(--green);font-weight:600">' + t('classic') + ' <span class="flip">→</span></a></div>' +
    '</div></div>';
}
function bottomNav() {
  if (state.role !== 'customer') return '';
  const hasActive = activeOrders().length > 0;
  const tab = (id, ic, label, onScreens) => '<button class="' + (onScreens.includes(state.screen) ? 'on' : '') + '" data-go="' + id + '"><span class="ic">' + ic + '</span>' + label + (id === 'orders' && hasActive ? '<span class="dot"></span>' : '') + '</button>';
  return '<nav class="bottom">' + tab('home', '🏠', t('home'), ['home', 'menu']) + tab('cart', '🧺', t('cartTab'), ['cart']) + tab('orders', '🧾', t('orders'), ['orders', 'track']) + '</nav>';
}
function cartBar() {
  if (state.role !== 'customer' || state.screen !== 'menu') return '';
  const c = loadCart(); const n = cartCount(c); if (!n || c.vendorId !== state.vendorId) return '';
  return '<div class="cartbar"><button class="btn" data-go="cart"><span class="badge">' + n + '</span><span>' + t('viewCart') + '</span><span>' + money(cartSubtotal(c)) + '</span></button></div>';
}

let lastFocusQ = false;
function render() {
  const app = document.getElementById('app');
  const qEl = document.getElementById('q'); lastFocusQ = qEl && document.activeElement === qEl; const caret = qEl ? qEl.selectionStart : 0;
  let body = '';
  if (state.role === 'customer') {
    body = { home: viewHome, menu: viewMenu, cart: viewCart, orders: viewOrders, track: viewTrack }[state.screen] || viewHome;
  } else {
    body = { vqueue: viewVendorQueue, vtrack: viewVendorTrack }[state.screen] || viewVendorQueue;
  }
  app.innerHTML = header() + '<main>' + body() + '</main>' + cartBar() + bottomNav() + (state.sheet === 'settings' ? settingsSheet() : '');
  document.title = 'Errand Boy';
  const o = (state.screen === 'track' || state.screen === 'vtrack') ? loadOrders().find(x => x.id === state.orderId) : null;
  if (o) mountMap(o); else mapOrder = null;
  if (lastFocusQ) { const n = document.getElementById('q'); if (n) { n.focus(); try { n.setSelectionRange(caret, caret); } catch (e) {} } }
}

// ---------- Events ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act],[data-role],[data-go],[data-vendor],[data-cat],[data-inc],[data-dec],[data-track],[data-self],[data-vact],[data-vtrack],[data-lang],[data-reorder]');
  if (!el) return;
  if (el.dataset.act === 'closesheet' && e.target.closest('[data-stop]') && !e.target.closest('button[data-act="closesheet"]')) return;
  const d = el.dataset;
  if (d.role) return setRole(d.role);
  if (d.lang) return setLang(d.lang);
  if (d.go) return go(d.go);
  if (d.vendor) return go('menu', { vendorId: d.vendor });
  if (d.cat) { state.cat = d.cat; return render(); }
  if (d.track) return go(state.role === 'vendor' ? 'vtrack' : 'track', { orderId: d.track });
  if (d.vtrack) return go('vtrack', { orderId: d.vtrack });
  if (d.self) { state.vendorSelf = d.self; set(LS.vendor, d.self); return render(); }
  if (d.vact) return vendorAction(d.vact);
  if (d.inc || d.dec) {
    let c = loadCart(); const vid = state.screen === 'cart' ? c.vendorId : state.vendorId;
    if (d.inc && c.vendorId && c.vendorId !== vid && cartCount(c)) { if (!confirm(t('oneVendor'))) return; c = { vendorId: null, items: {} }; }
    c.vendorId = vid; const id = d.inc || d.dec;
    c.items[id] = (c.items[id] || 0) + (d.inc ? 1 : -1); if (c.items[id] <= 0) delete c.items[id];
    if (!cartCount(c)) c.vendorId = null;
    saveCart(c); return render();
  }
  if (d.reorder) {
    const o = loadOrders().find(x => x.id === d.reorder); if (!o) return;
    const c = { vendorId: o.vendorId, items: {} }; o.items.forEach(it => c.items[it.id] = it.qty); saveCart(c);
    return go('cart', { vendorId: o.vendorId });
  }
  switch (d.act) {
    case 'lang': return setLang(state.lang === 'en' ? 'he' : 'en');
    case 'auto': return setAuto(!state.auto);
    case 'settings': state.sheet = 'settings'; return render();
    case 'closesheet': state.sheet = null; return render();
    case 'place': return placeOrder();
    case 'calldemo': return toast('📞', t('callDemo'));
    case 'install': if (installEvt) { installEvt.prompt(); installEvt = null; } return;
    case 'reset':
      if (!confirm(t('resetConfirm'))) return;
      set(LS.orders, '[]'); saveCart({ vendorId: null, items: {} }); if (bc) bc.postMessage({ type: 'orders' });
      state.sheet = null; state.screen = state.role === 'vendor' ? 'vqueue' : 'home'; mapKey = null; render(); return toast('↺', t('resetDone'));
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'q') { state.q = e.target.value; render(); } });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });

// URL shortcuts: ?role=vendor / ?role=customer, ?lang=he
const qs = new URLSearchParams(location.search);
if (qs.get('role') === 'vendor' || qs.get('role') === 'customer') { state.role = qs.get('role'); set(LS.role, state.role); state.screen = state.role === 'vendor' ? 'vqueue' : 'home'; }
if (qs.get('lang') === 'he' || qs.get('lang') === 'en') setLang(qs.get('lang'));

loadOrders().forEach(o => seen[o.id] = o.status);
document.documentElement.lang = state.lang; document.documentElement.dir = state.lang === 'he' ? 'rtl' : 'ltr';
render();
setInterval(tick, 500);
requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// test hook
window.__c1 = { state, T, VENDORS, loadOrders };
})();
