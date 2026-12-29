(function () {
  'use strict';

  const STORAGE_KEY = 'samrat_welfare_trust_v2';
  const THEME_KEY = 'samrat_welfare_theme_v2';
  const ASSETS = window.APP_ASSETS || {
    icon: './icons/logo-icon.webp',
    full: './icons/logo-full.webp'
  };
  const IS_ARTIFACT = Boolean(window.IS_ANTIGRAVITY_ARTIFACT);

  // ---------- Utilities ----------
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  function toBn(v) { return String(v).replace(/\d/g, d => BN_DIGITS[Number(d)]); }
  function formatNum(n) { return toBn(Math.round(Number(n) || 0).toLocaleString('en-IN')); }
  function formatBDT(n) { return '৳' + formatNum(n); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function bnDate(iso) {
    try { return new Date(iso || Date.now()).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch (e) { return toBn(todayKey()); }
  }
  function initials(name) {
    const p = String(name || '').trim().split(/\s+/);
    if (!p[0]) return 'স';
    return p.length > 1 ? (p[0][0] + p[1][0]).toUpperCase() : p[0].slice(0, 2).toUpperCase();
  }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100); }
  function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 18); } catch (e) {} }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => toast((label || 'তথ্য') + ' কপি হয়েছে', 'success'))
        .catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }
  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast((label || 'তথ্য') + ' কপি হয়েছে', 'success'); }
    catch (e) { toast('কপি করা যায়নি', 'warning'); }
    document.body.removeChild(ta);
  }
  function shareOrCopy(title, text) {
    if (navigator.share) {
      navigator.share({ title, text }).catch(() => {});
    } else {
      copyText(text, 'শেয়ার তথ্য');
    }
  }

  // ---------- Defaults (Real Trust Address & Chairman) ----------
  const DEFAULT_TRUST_INFO = {
    nameEn: 'SAMRAT WELFARE AND TRUST',
    nameBn: 'সম্রাট ওয়েলফেয়ার এন্ড ট্রাস্ট',
    chairman: 'শামসুজ্জামান সম্রাট',
    address: 'পাগাড়, ফকির মার্কেট, ৪৩ নং ওয়ার্ড, টঙ্গী, গাজীপুর, ঢাকা, বাংলাদেশ।',
    hotline: '',
    email: '',
    hours: 'শনি–বৃহস্পতি, সকাল ৯টা – রাত ৯টা',
    tagline: 'মানবতার সেবায়, ইখলাস ও স্বচ্ছতার সাথে',
    about: 'সম্রাট ওয়েলফেয়ার এন্ড ট্রাস্ট একটি অরাজনৈতিক, অলাভজনক ও মানবকল্যাণমূলক প্রতিষ্ঠান। অসহায় ও দরিদ্র মানুষের মৌলিক চাহিদা পূরণ, এতিম শিশুদের শিক্ষা, জরুরি চিকিৎসা সহায়তা, বিশুদ্ধ পানির ব্যবস্থা এবং সমাজে ইসলামী নৈতিকতা ও নেক আমলের চর্চা ছড়িয়ে দেওয়াই আমাদের মূল লক্ষ্য।'
  };

  const DEFAULT_ACTIVITIES = [
    {
      id: 'edu-orphan', title: 'এতিম ও অসহায় শিশুদের শিক্ষা বৃত্তি তহবিল', category: 'এতিম ও শিক্ষা',
      badge: 'জরুরি', badgeTone: 'error', location: 'টঙ্গী, গাজীপুর ও দেশব্যাপী',
      summary: 'সুবিধাবঞ্চিত এতিম ও মেধাবী শিক্ষার্থীদের বই, খাতা, স্কুল ড্রেস ও মাসিক টিউশন ফি সহায়তা।',
      details: 'প্রতি মাসে একজন শিক্ষার্থীর শিক্ষার ন্যূনতম ব্যয় ১,২০০ টাকা। সরাসরি বিদ্যালয় ও অভিভাবকের মাধ্যমে শিক্ষা সামগ্রী ও বৃত্তি প্রদান করা হয়।',
      goal: 300000, raised: 218500, donors: 184, daysLeft: 18, beneficiaries: '১২০ জন শিক্ষার্থী', featured: true
    },
    {
      id: 'food-pack', title: 'মাসিক খাদ্য সহায়তা ও ফুড প্যাক বিতরণ', category: 'খাদ্য ও ত্রাণ',
      badge: 'চলমান', badgeTone: 'success', location: 'পাগাড়, টঙ্গী ও আশপাশ এলাকা',
      summary: 'অসহায় ও বিধবা পরিবারগুলোর মাঝে চাল, ডাল, তেল ও প্রয়োজনীয় নিত্যপণ্যের মাসিক প্যাকেজ।',
      details: 'প্রতিটি ফুড প্যাকের মূল্য ১,৫০০ টাকা। স্বেচ্ছাসেবকদের তত্ত্বাবধানে সম্মানজনকভাবে বাড়ি বাড়ি পৌঁছে দেওয়া হয়।',
      goal: 450000, raised: 342000, donors: 263, daysLeft: 12, beneficiaries: '৩০০ পরিবার', featured: true
    },
    {
      id: 'zakat-fund', title: 'যাকাত ও স্বাবলম্বীকরণ প্রকল্প', category: 'যাকাত',
      badge: 'শরীয়াহসম্মত', badgeTone: 'warning', location: 'সমগ্র বাংলাদেশ',
      summary: 'যাকাতের অর্থ দ্বারা সেলাই মেশিন, ভ্যান ও ক্ষুদ্র ব্যবসার মাধ্যমে স্থায়ী কর্মসংস্থান তৈরি।',
      details: 'যাকাতের অর্থ সম্পূর্ণ আলাদা হিসাবে সংরক্ষণ করে কেবল শরীয়াহ নির্ধারিত হকদারদের স্বাবলম্বী করতে ব্যয় করা হয়।',
      goal: 600000, raised: 389000, donors: 142, daysLeft: 30, beneficiaries: '৮৫ পরিবার', featured: true
    },
    {
      id: 'medical-camp', title: 'বিনামূল্যে চিকিৎসা ও ওষুধ সহায়তা ক্যাম্প', category: 'চিকিৎসা সেবা',
      badge: 'চলমান', badgeTone: 'brand', location: 'টঙ্গী ও প্রত্যন্ত অঞ্চল',
      summary: 'অভিজ্ঞ চিকিৎসকদের মাধ্যমে বিনামূল্যে স্বাস্থ্য পরীক্ষা ও প্রয়োজনীয় ওষুধ বিতরণ।',
      details: 'নিয়মিত ফ্রি মেডিকেল ক্যাম্পের পাশাপাশি জটিল রোগীদের জরুরি অপারেশন ও ওষুধের জন্য অনুদান দেওয়া হয়।',
      goal: 250000, raised: 164000, donors: 97, daysLeft: 25, beneficiaries: '১,২০০+ রোগী', featured: false
    },
    {
      id: 'tubewell-waqf', title: 'বিশুদ্ধ পানি (টিউবওয়েল) ও মসজিদ উন্নয়ন', category: 'মসজিদ ও ওয়াকফ',
      badge: 'সাদাকাহ জারিয়া', badgeTone: 'success', location: 'পানির সংকটাপন্ন এলাকা',
      summary: 'গভীর নলকূপ স্থাপন এবং গ্রামীণ মসজিদ-মক্তবের সংস্কার ও ওযুখানা নির্মাণ।',
      details: 'পরিবারের প্রয়াত সদস্যদের নামে সাদাকাহ জারিয়া হিসেবেও নলকূপ বা মসজিদ উন্নয়নে অংশ নিতে পারবেন।',
      goal: 500000, raised: 295000, donors: 118, daysLeft: 45, beneficiaries: '২০টি টিউবওয়েল', featured: false
    },
    {
      id: 'winter-relief', title: 'শীতবস্ত্র ও দুর্যোগকালীন জরুরি ত্রাণ', category: 'শীতবস্ত্র ও দুর্যোগ',
      badge: 'জরুরি', badgeTone: 'error', location: 'গাজীপুর, উত্তরবঙ্গ ও সিলেট',
      summary: 'শীতার্ত মানুষ ও বন্যা দুর্গতদের মাঝে কম্বল, গরম কাপড় ও শুকনো খাবার বিতরণ।',
      details: 'একটি উন্নতমানের কম্বলের মূল্য ৪৫০ টাকা। দুর্যোগকালীন সময়ে জরুরি রেসপন্স টিম দ্রুত মাঠে নামে।',
      goal: 200000, raised: 148500, donors: 156, daysLeft: 10, beneficiaries: '৪৫০ জন মানুষ', featured: false
    }
  ];

  const DEFAULT_AMALS = [
    { id: 'quran-daily', title: 'দৈনিক কুরআন তিলাওয়াত চ্যালেঞ্জ', type: 'দৈনিক', unit: 'পৃষ্ঠা', dailyTarget: 4, pointsPerUnit: 10, participants: 148, daysLeft: 21, quickSteps: [1, 2, 4], description: 'প্রতিদিন অর্থসহ অন্তত ৪ পৃষ্ঠা পবিত্র কুরআন তিলাওয়াত করার অভ্যাস গড়ে তুলুন।', reward: 'নিয়মিত তিলাওয়াত ব্যাজ' },
    { id: 'istighfar-100', title: 'ইস্তিগফার ও তাসবিহ প্রতিযোগিতা', type: 'দৈনিক', unit: 'বার', dailyTarget: 100, pointsPerUnit: 1, participants: 235, daysLeft: 16, quickSteps: [1, 10, 33], description: 'প্রতিদিন অন্তত ১০০ বার “আস্তাগফিরুল্লাহ” বা সুবহানাল্লাহ, আলহামদুলিল্লাহ, আল্লাহু আকবার পাঠ করুন।', reward: 'যাকিরিন সম্মাননা ব্যাজ' },
    { id: 'durood-sharif', title: 'দরূদ শরীফ পাঠ প্রতিযোগিতা', type: 'সাপ্তাহিক', unit: 'বার', dailyTarget: 100, pointsPerUnit: 1, participants: 189, daysLeft: 5, quickSteps: [1, 10, 50], description: 'প্রিয় নবী (সা.)-এর প্রতি প্রতিদিন অন্তত ১০০ বার দরূদ শরীফ পাঠ করুন।', reward: 'মুহিব্বে রাসূল ব্যাজ' },
    { id: 'fajr-jamaat', title: 'ফজর নামাজ জামাতে আদায় (৪০ দিন)', type: 'মাসিক', unit: 'দিন', dailyTarget: 1, pointsPerUnit: 40, participants: 112, daysLeft: 28, quickSteps: [1], description: 'মসজিদে জামাতের সাথে ফজর নামাজ আদায় করে ৪০ দিনের নিয়মিত অভ্যাস গড়ে তুলুন।', reward: 'ভোরের আলো ব্যাজ' },
    { id: 'sadaqah-kindness', title: 'গোপন সাদাকাহ ও মানুষের সেবা', type: 'সাপ্তাহিক', unit: 'কাজ', dailyTarget: 1, pointsPerUnit: 35, participants: 94, daysLeft: 6, quickSteps: [1], description: 'অসহায়কে সাহায্য, অসুস্থের খোঁজখবর বা যেকোনো গোপন সাদাকাহ প্রতিদিন ১টি করে করুন।', reward: 'মানবতার বন্ধু ব্যাজ' },
    { id: 'tahajjud-dua', title: 'তাহাজ্জুদ ও শেষ রাতের দোয়া আমল', type: 'মাসিক', unit: 'রাত', dailyTarget: 1, pointsPerUnit: 50, participants: 76, daysLeft: 19, quickSteps: [1], description: 'শেষ রাতে উঠে অন্তত ২ রাকাত তাহাজ্জুদ নামাজ পড়ে উম্মাহ ও নিজের জন্য দোয়া করুন।', reward: 'ক্বিয়ামুল লাইল ব্যাজ' }
  ];

  const DEFAULT_TRUSTEES = [
    { id: 't1', name: 'শামসুজ্জামান সম্রাট', role: 'প্রতিষ্ঠাতা ও চেয়ারম্যান', area: 'টঙ্গী, গাজীপুর' },
    { id: 't2', name: 'কমিটির সদস্য (সম্পাদনাযোগ্য)', role: 'সাধারণ সম্পাদক ও কোষাধ্যক্ষ', area: 'পাগাড়, ৪৩ নং ওয়ার্ড' },
    { id: 't3', name: 'উপদেষ্টা সদস্য (সম্পাদনাযোগ্য)', role: 'শরীয়াহ ও শিক্ষা উপদেষ্টা', area: 'টঙ্গী, গাজীপুর' },
    { id: 't4', name: 'স্বেচ্ছাসেবক সমন্বয়ক (সম্পাদনাযোগ্য)', role: 'ত্রাণ ও স্বাস্থ্য সমন্বয়ক', area: 'গাজীপুর, ঢাকা' }
  ];

  const DEFAULT_UPDATES = [
    { id: 'n1', date: bnDate(), tag: 'ট্রাস্ট ঘোষণা', text: 'পাগাড়, ফকির মার্কেট, ৪৩ নং ওয়ার্ড, টঙ্গী, গাজীপুরে SAMRAT WELFARE AND TRUST-এর ডিজিটাল অ্যাপ চালু হয়েছে।' },
    { id: 'n2', date: '২৫ ডিসেম্বর ২০২৬', tag: 'নতুন আমল', text: 'দৈনিক কুরআন তিলাওয়াত, তাসবিহ ও ৪০ দিনের ফজর জামাত আমল প্রতিযোগিতা চলছে। প্রোফাইল খুলে অংশ নিন!' },
    { id: 'n3', date: '১৮ ডিসেম্বর ২০২৬', tag: 'স্বচ্ছতা নীতি', text: 'অ্যাডমিন প্যানেল থেকে যেকোনো সময় অফিসিয়াল বিকাশ, নগদ, রকেট ও ব্যাংক একাউন্ট যুক্ত বা পরিবর্তন করা যাবে।' }
  ];

  const SEED_LEADERBOARD = [
    { id: 'u1', name: 'তাওহীদুল ইসলাম', area: 'টঙ্গী', points: 1480, streak: 18, perAmal: { 'quran-daily': 480, 'istighfar-100': 380, 'durood-sharif': 320, 'fajr-jamaat': 300 } },
    { id: 'u2', name: 'ফাতিমা তাসনীম', area: 'গাজীপুর', points: 1320, streak: 15, perAmal: { 'quran-daily': 420, 'istighfar-100': 450, 'durood-sharif': 250, 'sadaqah-kindness': 200 } },
    { id: 'u3', name: 'আব্দুর রহমান', area: 'ঢাকা', points: 1190, streak: 14, perAmal: { 'fajr-jamaat': 440, 'quran-daily': 300, 'tahajjud-dua': 250, 'istighfar-100': 200 } },
    { id: 'u4', name: 'মাহমুদুল হাসান', area: 'চট্টগ্রাম', points: 960, streak: 11, perAmal: { 'istighfar-100': 320, 'durood-sharif': 340, 'fajr-jamaat': 200, 'sadaqah-kindness': 100 } },
    { id: 'u5', name: 'সাদিয়া আফরিন', area: 'রাজশাহী', points: 840, streak: 9, perAmal: { 'quran-daily': 360, 'durood-sharif': 220, 'sadaqah-kindness': 140, 'tahajjud-dua': 120 } }
  ];

  const FUND_ALLOCATION = [
    { label: 'খাদ্য ও জরুরি ত্রাণ', pct: 35, colorVar: '--chart-1' },
    { label: 'এতিম ও শিক্ষা সহায়তা', pct: 25, colorVar: '--chart-2' },
    { label: 'চিকিৎসা ও ওষুধ সেবা', pct: 20, colorVar: '--chart-3' },
    { label: 'টিউবওয়েল ও ওয়াকফ', pct: 15, colorVar: '--chart-4' },
    { label: 'ব্যবস্থাপনা ও পরিচালনা', pct: 5, colorVar: '--chart-5' }
  ];

  const FAQS = [
    { q: 'বিকাশ, নগদ, রকেট বা ব্যাংক একাউন্ট কীভাবে যুক্ত করবেন?', a: '“অ্যাডমিন / পরিচালনা” প্যানেলে (ডিফল্ট PIN: 1234) প্রবেশ করে “পেমেন্ট একাউন্ট” ট্যাব থেকে যেকোনো সময় নতুন বিকাশ, নগদ, রকেট, উপায় বা ব্যাংক একাউন্ট যোগ, সম্পাদনা, বন্ধ বা মুছে ফেলতে পারবেন।' },
    { q: 'Android এবং iPhone-এ কীভাবে অ্যাপ হিসেবে ইনস্টল করবেন?', a: 'Android Chrome-এ “ইনস্টল অ্যাপ” বাটনে চাপুন। iPhone-এ Safari ব্রাউজারে খুলে Share (↑) আইকনে ট্যাপ করে “Add to Home Screen” নির্বাচন করুন।' },
    { q: 'আমি কীভাবে আমল প্রতিযোগিতায় যোগ দেব?', a: '“আমল” ট্যাবে গিয়ে পছন্দের প্রতিযোগিতায় “যোগ দিন” চাপুন অথবা “+ নিজের আমল তৈরি” দিয়ে নিজস্ব লক্ষ্য যুক্ত করুন। প্রোফাইল না থাকলে দ্রুত প্রোফাইল তৈরি হয়ে যাবে।' },
    { q: 'দান করার পর কি রসিদ পাওয়া যাবে?', a: 'হ্যাঁ, দান সাবমিট করলেই ট্রাস্টের লোগো, চেয়ারম্যান ও ঠিকানাসহ ডিজিটাল রসিদ তৈরি হয়ে প্রোফাইলের “দানের ইতিহাস” অংশে সংরক্ষিত থাকে, যা শেয়ার, কপি বা প্রিন্ট করা যাবে।' },
    { q: 'ডেটা কীভাবে অন্য ফোনে নিয়ে যাবেন?', a: 'অ্যাডমিন প্যানেলের “ব্যাকআপ” ট্যাব থেকে একটি JSON ব্যাকআপ ফাইল ডাউনলোড করে অন্য Android বা iPhone-এ রিস্টোর করতে পারবেন।' }
  ];

  // ---------- State ----------
  function defaultState() {
    return {
      trustInfo: Object.assign({}, DEFAULT_TRUST_INFO),
      paymentAccounts: [], // Dynamically managed via Admin! { id, provider, title, number, accountType, bankName, branch, routing, note, active }
      activities: JSON.parse(JSON.stringify(DEFAULT_ACTIVITIES)),
      amals: JSON.parse(JSON.stringify(DEFAULT_AMALS)),
      trustees: JSON.parse(JSON.stringify(DEFAULT_TRUSTEES)),
      updates: JSON.parse(JSON.stringify(DEFAULT_UPDATES)),
      adminPin: '1234',
      profile: null,
      joinedAmals: [],
      amalLogs: {},
      donations: [],
      inquiries: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const p = JSON.parse(raw);
      const base = defaultState();
      return {
        trustInfo: Object.assign(base.trustInfo, p.trustInfo || {}),
        paymentAccounts: Array.isArray(p.paymentAccounts) ? p.paymentAccounts : [],
        activities: Array.isArray(p.activities) && p.activities.length ? p.activities : base.activities,
        amals: Array.isArray(p.amals) && p.amals.length ? p.amals : base.amals,
        trustees: Array.isArray(p.trustees) && p.trustees.length ? p.trustees : base.trustees,
        updates: Array.isArray(p.updates) ? p.updates : base.updates,
        adminPin: p.adminPin || '1234',
        profile: p.profile || null,
        joinedAmals: Array.isArray(p.joinedAmals) ? p.joinedAmals : [],
        amalLogs: p.amalLogs || {},
        donations: Array.isArray(p.donations) ? p.donations : [],
        inquiries: Array.isArray(p.inquiries) ? p.inquiries : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  let state = loadState();
  let currentView = 'home';
  let actCategory = 'সব';
  let actQuery = '';
  let amalTab = 'list';
  let amalFilter = 'সব';
  let lbFilter = 'all';
  let profileTab = 'amals';
  let adminUnlocked = false;
  let adminTab = 'payments';
  let pendingAmalJoinId = null;
  let deferredInstallPrompt = null;
  let installBannerDismissed = false;

  // ---------- Computed ----------
  function activePaymentAccounts() {
    return state.paymentAccounts.filter(a => a.active !== false);
  }
  function getAmalLog(amalId) {
    const raw = state.amalLogs[amalId] || { totalCount: 0, todayDate: todayKey(), todayCount: 0, streak: 0, lastDate: null };
    if (raw.todayDate !== todayKey()) return Object.assign({}, raw, { todayDate: todayKey(), todayCount: 0 });
    return raw;
  }
  function getTotalPts() {
    return state.amals.reduce((s, a) => s + getAmalLog(a.id).totalCount * (Number(a.pointsPerUnit) || 1), 0);
  }
  function getAmalPts(amalId) {
    const a = state.amals.find(x => x.id === amalId);
    return a ? getAmalLog(amalId).totalCount * (Number(a.pointsPerUnit) || 1) : 0;
  }
  function getMaxStreak() {
    return state.amals.reduce((m, a) => Math.max(m, getAmalLog(a.id).streak || 0), 0);
  }
  function getTotalDonated() {
    return state.donations.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  }
  function badgeClass(tone) {
    if (tone === 'error') return 'badge-error';
    if (tone === 'warning') return 'badge-warning';
    if (tone === 'success') return 'badge-success';
    if (tone === 'teal') return 'badge-teal';
    return 'badge-brand';
  }
  function providerMeta(provider) {
    const map = {
      'bKash': { label: 'bKash (বিকাশ)', tone: 'error', short: 'বিকাশ' },
      'Nagad': { label: 'Nagad (নগদ)', tone: 'warning', short: 'নগদ' },
      'Rocket': { label: 'Rocket (রকেট)', tone: 'brand', short: 'রকেট' },
      'Upay': { label: 'Upay (উপায়)', tone: 'teal', short: 'উপায়' },
      'Bank Transfer': { label: 'ব্যাংক একাউন্ট', tone: 'success', short: 'ব্যাংক' }
    };
    return map[provider] || { label: provider || 'অন্যান্য', tone: 'neutral', short: provider || 'অন্যান্য' };
  }
  function getBadges() {
    const pts = getTotalPts();
    const stk = getMaxStreak();
    const don = getTotalDonated();
    return [
      { title: 'নবীন অভিযাত্রী', desc: 'প্রোফাইল তৈরি সম্পন্ন', earned: !!state.profile },
      { title: 'আমল সঙ্গী', desc: '১+ আমলে যোগদান', earned: state.joinedAmals.length >= 1 },
      { title: 'দাতা বন্ধু', desc: 'প্রথম দান সম্পন্ন', earned: don > 0 },
      { title: 'ধারাবাহিক সাধক', desc: '১০০+ আমল পয়েন্ট', earned: pts >= 100 },
      { title: 'উদার হৃদয়', desc: '৳১,০০০+ দান', earned: don >= 1000 },
      { title: 'অটুট স্ট্রিক', desc: '৩+ দিনের স্ট্রিক', earned: stk >= 3 }
    ];
  }

  // ---------- Toast & Modal ----------
  function toast(msg, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 250ms';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }
  window.toast = toast;

  function openModal(html, wide) {
    const card = document.getElementById('modal-card');
    card.classList.toggle('wide', !!wide);
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-root').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    document.getElementById('modal-root').classList.add('hidden');
    document.body.style.overflow = '';
  }
  window.closeModal = closeModal;

  // ---------- Theme Toggle (PWA only) ----------
  function initTheme() {
    if (IS_ARTIFACT) return;
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0c1420' : '#0B5CAD');
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.setAttribute('aria-label', t === 'dark' ? 'লাইট মোড' : 'ডার্ক মোড');
      btn.innerHTML = t === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  }
  window.toggleTheme = function () {
    if (IS_ARTIFACT) return;
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme(next);
  };

  // ---------- Install Prompt (Android & iOS) ----------
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    renderCurrentView();
  });

  window.openInstallGuide = function () {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
    openModal(`
      <div class="stack-sm">
        <div class="row-between">
          <div>
            <h2 style="font-size:18px;font-weight:700">Android ও iPhone-এ অ্যাপ ইনস্টল</h2>
            <p style="font-size:12px;color:var(--muted)">হোম স্ক্রিনে সরাসরি অ্যাপ আইকন যুক্ত করুন</p>
          </div>
          <button type="button" class="icon-btn" onclick="closeModal()" aria-label="বন্ধ করুন">✕</button>
        </div>

        <div class="row" style="padding:12px;border-radius:14px;background:var(--bg);border:1px solid var(--border)">
          <div class="brand-logo-box"><img src="${ASSETS.icon}" alt="Logo" /></div>
          <div class="min-w-0">
            <div style="font-weight:700;font-size:14px">${esc(state.trustInfo.nameEn)}</div>
            <div style="font-size:12px;color:var(--muted)">${isStandalone ? '✓ ইতিমধ্যেই অ্যাপ হিসেবে ইনস্টল করা আছে' : 'অফলাইন সাপোর্টসহ Android ও iOS রেডি'}</div>
          </div>
        </div>

        ${deferredInstallPrompt ? `
          <button type="button" class="btn btn-primary btn-full" onclick="triggerNativeInstall()">এখনই ফোনে ইনস্টল করুন</button>
        ` : ''}

        <div class="sub-card stack-xs" style="${!isIOS ? 'border-color:var(--brand)' : ''}">
          <div class="row-between"><strong style="font-size:13.5px">Android (Chrome ব্রাউজার)</strong><span class="badge badge-brand">Android</span></div>
          <ol style="margin:4px 0 0;padding-left:18px;font-size:12.5px;color:var(--muted)">
            <li>Google Chrome দিয়ে অ্যাপের লাইভ লিংকটি খুলুন।</li>
            <li>উপরের ডান কোনায় মেনু (<strong>⋮</strong>) আইকনে ট্যাপ করুন।</li>
            <li><strong>“Install app”</strong> অথবা <strong>“Add to Home screen”</strong> চাপুন।</li>
            <li>হোম স্ক্রিনে সরাসরি লোগোসহ অ্যাপ চলে আসবে।</li>
          </ol>
        </div>

        <div class="sub-card stack-xs" style="${isIOS ? 'border-color:var(--brand)' : ''}">
          <div class="row-between"><strong style="font-size:13.5px">iPhone / iPad (Safari ব্রাউজার)</strong><span class="badge badge-teal">iOS</span></div>
          <ol style="margin:4px 0 0;padding-left:18px;font-size:12.5px;color:var(--muted)">
            <li><strong>Safari</strong> ব্রাউজার দিয়ে অ্যাপের লাইভ লিংকটি খুলুন।</li>
            <li>নিচের মাঝখানে <strong>Share (↑)</strong> বাটনে ট্যাপ করুন।</li>
            <li>নিচে স্ক্রল করে <strong>“Add to Home Screen”</strong> সিলেক্ট করুন।</li>
            <li>উপরের ডানে <strong>“Add”</strong> চাপুন — সাথে সাথে অ্যাপ আইকন তৈরি হবে।</li>
          </ol>
        </div>

        <button type="button" class="btn btn-outline btn-full" onclick="closeModal()">বুঝেছি</button>
      </div>
    `);
  };

  window.triggerNativeInstall = async function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') toast('অ্যাপ ইনস্টল শুরু হয়েছে!', 'success');
    } catch (e) {}
    deferredInstallPrompt = null;
    closeModal();
  };

  // ---------- Navigation ----------
  function navigate(view) {
    currentView = view;
    document.querySelectorAll('.view-section').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById('view-' + view);
    if (target) target.classList.remove('hidden');
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === view);
    });
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.navigate = navigate;
  window.filterActivitiesAndGo = function (cat) { actCategory = cat; navigate('activities'); };
  window.setAmalTab = function (tab) { amalTab = tab; renderAmalView(); };
  window.scrollToId = function (id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  function renderHeader() {
    document.getElementById('hdr-brand-en').textContent = state.trustInfo.nameEn;
    document.getElementById('hdr-brand-bn').textContent = state.trustInfo.nameBn;
    document.getElementById('footer-brand').textContent = state.trustInfo.nameEn + ' — ' + state.trustInfo.nameBn;
    document.getElementById('footer-address').textContent = 'চেয়ারম্যান: ' + state.trustInfo.chairman + ' • ঠিকানা: ' + state.trustInfo.address;

    const av = document.getElementById('hdr-avatar');
    const nm = document.getElementById('hdr-profile-name');
    if (state.profile) {
      av.textContent = initials(state.profile.name);
      av.classList.add('signed');
      nm.textContent = state.profile.name.split(/\s+/)[0];
    } else {
      av.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
      av.classList.remove('signed');
      nm.textContent = 'প্রোফাইল';
    }
  }

  // ---------- Reusable Cards ----------
  function activityCardHTML(a) {
    const pct = Math.min(100, Math.round((Number(a.raised || 0) / Math.max(1, Number(a.goal || 1))) * 100));
    return `
      <article class="card card-hover stack-sm" style="display:flex;flex-direction:column;height:100%">
        <div class="row-between">
          <span class="badge badge-neutral">${esc(a.category)}</span>
          <span class="badge ${badgeClass(a.badgeTone)}">${esc(a.badge || 'চলমান')}</span>
        </div>
        <div class="stack-xs" style="flex:1">
          <h3 style="font-size:15.5px;font-weight:700;line-height:1.35">${esc(a.title)}</h3>
          <p style="font-size:13px;color:var(--muted)">${esc(a.summary)}</p>
        </div>
        <div class="stack-xs">
          <div class="row-between tabular" style="font-size:12px">
            <span><strong>${formatBDT(a.raised)}</strong> <span style="color:var(--muted)">সংগৃহীত</span></span>
            <strong style="color:var(--brand)">${toBn(pct)}%</strong>
          </div>
          <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
          <div class="row-between tabular" style="font-size:12px;color:var(--muted)">
            <span>লক্ষ্য: ${formatBDT(a.goal)}</span>
            <span>${toBn(a.donors || 0)} দাতা • ${toBn(a.daysLeft || 0)} দিন</span>
          </div>
        </div>
        <div class="grid-2" style="gap:8px;padding-top:2px">
          <button type="button" class="btn btn-outline btn-sm" onclick="openActivityDetail('${esc(a.id)}')">বিস্তারিত</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="openDonateModal('${esc(a.id)}')">দান করুন</button>
        </div>
      </article>
    `;
  }

  function paymentAccountCardHTML(acc, compact) {
    const meta = providerMeta(acc.provider);
    return `
      <div class="sub-card row-between" style="align-items:flex-start">
        <div class="min-w-0 stack-xs" style="gap:2px">
          <div class="row-wrap" style="gap:6px">
            <span class="badge ${badgeClass(meta.tone)}">${esc(meta.short)}</span>
            ${acc.accountType ? `<span style="font-size:12px;color:var(--muted)">${esc(acc.accountType)}</span>` : ''}
          </div>
          <div class="tabular" style="font-size:15px;font-weight:700;color:var(--brand);font-family:ui-monospace,SFMono-Regular,Menlo,monospace">${esc(acc.number)}</div>
          <div style="font-size:12px;color:var(--fg)">${esc(acc.title || state.trustInfo.nameEn)}</div>
          ${acc.bankName ? `<div style="font-size:12px;color:var(--muted)">${esc(acc.bankName)}${acc.branch ? ' • ' + esc(acc.branch) : ''}${acc.routing ? ' • Routing: ' + esc(acc.routing) : ''}</div>` : ''}
          ${!compact && acc.note ? `<div style="font-size:12px;color:var(--muted)">${esc(acc.note)}</div>` : ''}
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${esc(acc.number)}', '${esc(meta.short)} নম্বর')">কপি</button>
      </div>
    `;
  }

  // ---------- Render: Home ----------
  function renderHomeView() {
    const totalRaised = state.activities.reduce((s, a) => s + Number(a.raised || 0), 0);
    const totalDonors = state.activities.reduce((s, a) => s + Number(a.donors || 0), 0);
    const totalPart = state.amals.reduce((s, a) => s + Number(a.participants || 0) + (state.joinedAmals.includes(a.id) ? 1 : 0), 0);
    const payCount = activePaymentAccounts().length;

    const showBanner = !installBannerDismissed && !(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    const bannerEl = document.getElementById('home-install-banner');
    if (bannerEl) {
      bannerEl.classList.toggle('hidden', !showBanner);
      bannerEl.innerHTML = showBanner ? `
        <div class="row min-w-0">
          <div class="brand-logo-box" style="width:36px;height:36px"><img src="${ASSETS.icon}" alt="" /></div>
          <div class="min-w-0">
            <div style="font-size:13px;font-weight:700">Android ও iPhone-এ অ্যাপ ইনস্টল করুন</div>
            <div style="font-size:12px;color:var(--muted)">অফলাইন সাপোর্টসহ হোম স্ক্রিনে রাখুন</div>
          </div>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary btn-sm" onclick="openInstallGuide()">ইনস্টল গাইড</button>
          <button type="button" class="icon-btn" style="width:32px;height:32px" onclick="dismissInstallBanner()" aria-label="লুকান">✕</button>
        </div>
      ` : '';
    }

    document.getElementById('home-chairman-line').textContent = 'চেয়ারম্যান: ' + state.trustInfo.chairman + ' • ' + state.trustInfo.address;
    document.getElementById('home-tagline').textContent = 'আসসালামু আলাইকুম — ' + state.trustInfo.tagline;
    document.getElementById('home-profile-cta').textContent = state.profile ? 'আমার প্রোফাইল →' : 'প্রোফাইল খুলুন →';

    document.getElementById('home-stats').innerHTML = `
      <div class="card"><div class="stat-label">মোট সংগৃহীত তহবিল</div><div class="stat-val tabular">${formatBDT(totalRaised)}</div><div class="stat-sub" style="color:var(--success)">${toBn(totalDonors)}+ জন দাতা</div></div>
      <div class="card"><div class="stat-label">উপকারভোগী পরিবার</div><div class="stat-val tabular">২,১৫০+</div><div class="stat-sub">টঙ্গী ও দেশব্যাপী</div></div>
      <div class="card"><div class="stat-label">আমল প্রতিযোগী</div><div class="stat-val tabular">${formatNum(totalPart)} জন</div><div class="stat-sub" style="color:var(--brand)">${toBn(state.amals.length)}টি সক্রিয় আমল</div></div>
      <div class="card"><div class="stat-label">আপনার পয়েন্ট</div><div class="stat-val tabular">${toBn(getTotalPts())}</div><div class="stat-sub">${state.profile ? 'স্ট্রিক: ' + toBn(getMaxStreak()) + ' দিন' : 'প্রোফাইল খুললে যুক্ত হবে'}</div></div>
    `;

    document.getElementById('home-quick-pay-sub').textContent = payCount > 0 ? `${toBn(payCount)}টি একাউন্ট চালু` : 'একাউন্ট যোগ করুন';

    document.getElementById('home-featured').innerHTML = state.activities.slice(0, 3).map(activityCardHTML).join('');

    document.getElementById('home-amals').innerHTML = state.amals.slice(0, 3).map(a => {
      const joined = state.joinedAmals.includes(a.id);
      const count = Number(a.participants || 0) + (joined ? 1 : 0);
      return `
        <div class="card card-hover row-between" style="flex-wrap:wrap">
          <div class="min-w-0 stack-xs" style="gap:3px;flex:1">
            <div class="row-wrap" style="gap:6px">
              <span class="badge badge-brand">${esc(a.type)}</span>
              <span class="tabular" style="font-size:12px;color:var(--muted)">${toBn(count)} জন অংশগ্রহণকারী</span>
            </div>
            <div style="font-size:15px;font-weight:700">${esc(a.title)}</div>
            <div style="font-size:12px;color:var(--muted)">লক্ষ্য: ${toBn(a.dailyTarget)} ${esc(a.unit)} • ${toBn(a.daysLeft || 30)} দিন বাকি</div>
          </div>
          <button type="button" class="btn btn-sm ${joined ? 'btn-success' : 'btn-primary'}" onclick="${joined ? `openAmalTracker('${esc(a.id)}')` : `joinAmal('${esc(a.id)}')`}">${joined ? 'লগ করুন' : 'যোগ দিন'}</button>
        </div>
      `;
    }).join('');

    const board = buildLeaderboard('all').slice(0, 5);
    document.getElementById('home-leaderboard').innerHTML = board.map((u, i) => `
      <div class="row-between ${u.isSelf ? 'highlight-row' : ''}" style="padding:7px ${u.isSelf ? '10px' : '0'}">
        <div class="row min-w-0">
          <span class="tabular" style="width:24px;text-align:center;font-weight:700;font-size:13px">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : toBn(i + 1)}</span>
          <span class="avatar ${u.isSelf ? 'brand' : ''}">${esc(initials(u.name))}</span>
          <div class="min-w-0">
            <div class="truncate" style="font-size:13.5px;font-weight:700">${esc(u.name)} ${u.isSelf ? '<span style="font-size:12px;color:var(--brand)">(আপনি)</span>' : ''}</div>
            <div style="font-size:12px;color:var(--muted)">${esc(u.area)}</div>
          </div>
        </div>
        <div style="text-align:right" class="tabular">
          <div style="font-size:14px;font-weight:700">${toBn(u.points)}</div>
          <div style="font-size:12px;color:var(--muted)">পয়েন্ট</div>
        </div>
      </div>
    `).join('');

    document.getElementById('home-updates').innerHTML = state.updates.length
      ? state.updates.slice(0, 5).map(u => `
          <div style="padding:10px 0" class="stack-xs">
            <div class="row-wrap" style="gap:6px">
              <span class="badge badge-neutral">${esc(u.tag || 'আপডেট')}</span>
              <span style="font-size:12px;color:var(--muted)">${esc(u.date || '')}</span>
            </div>
            <p style="font-size:13.5px">${esc(u.text)}</p>
          </div>
        `).join('')
      : '<p style="font-size:13px;color:var(--muted);padding:8px 0">এখনো কোনো ঘোষণা নেই।</p>';
  }
  window.dismissInstallBanner = function () { installBannerDismissed = true; renderHomeView(); };

  // ---------- Render: Activities ----------
  function renderActivitiesView() {
    const cats = ['সব', ...Array.from(new Set(state.activities.map(a => a.category)))];
    document.getElementById('act-cats').innerHTML = cats.map(c =>
      `<button type="button" class="chip ${c === actCategory ? 'active' : ''}" onclick="setActCat('${esc(c)}')">${esc(c)}</button>`
    ).join('');
    renderActivitiesListOnly();
  }
  function renderActivitiesListOnly() {
    const q = actQuery.trim().toLowerCase();
    const list = state.activities.filter(a => {
      const mC = actCategory === 'সব' || a.category === actCategory;
      const mQ = !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q) || a.category.toLowerCase().includes(q) || (a.location || '').toLowerCase().includes(q);
      return mC && mQ;
    });
    const el = document.getElementById('act-grid');
    if (!list.length) {
      el.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;padding:30px">
        <div style="font-weight:700;font-size:15px">কোনো কার্যক্রম পাওয়া যায়নি</div>
        <p style="font-size:12.5px;color:var(--muted);margin:6px 0 12px">অন্য শব্দ দিয়ে খুঁজুন অথবা “সব” ক্যাটাগরি বেছে নিন।</p>
        <button type="button" class="btn btn-primary btn-sm" onclick="resetActFilters()">ফিল্টার রিসেট</button>
      </div>`;
      return;
    }
    el.innerHTML = list.map(activityCardHTML).join('');
  }
  window.setActCat = function (c) { actCategory = c; renderActivitiesView(); };
  window.resetActFilters = function () { actCategory = 'সব'; actQuery = ''; document.getElementById('act-search').value = ''; renderActivitiesView(); };

  window.openActivityDetail = function (id) {
    const a = state.activities.find(x => x.id === id);
    if (!a) return;
    const pct = Math.min(100, Math.round((Number(a.raised || 0) / Math.max(1, Number(a.goal || 1))) * 100));
    openModal(`
      <div class="stack-sm">
        <div class="row-between" style="align-items:flex-start">
          <div class="stack-xs">
            <div class="row-wrap"><span class="badge badge-neutral">${esc(a.category)}</span><span class="badge ${badgeClass(a.badgeTone)}">${esc(a.badge || 'চলমান')}</span></div>
            <h2 style="font-size:19px;font-weight:700;line-height:1.3">${esc(a.title)}</h2>
          </div>
          <button type="button" class="icon-btn" onclick="closeModal()" aria-label="বন্ধ করুন">✕</button>
        </div>
        <div class="sub-card stack-xs">
          <div class="row-between tabular"><strong>${formatBDT(a.raised)} সংগৃহীত</strong><strong style="color:var(--brand)">${toBn(pct)}%</strong></div>
          <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
          <div class="grid-1-sm2" style="grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px;color:var(--muted);padding-top:4px">
            <div>লক্ষ্য<div style="color:var(--fg);font-weight:700">${formatBDT(a.goal)}</div></div>
            <div>দাতা<div style="color:var(--fg);font-weight:700">${toBn(a.donors || 0)} জন</div></div>
            <div>বাকি<div style="color:var(--fg);font-weight:700">${toBn(a.daysLeft || 0)} দিন</div></div>
          </div>
        </div>
        <p style="font-size:14px">${esc(a.summary)}</p>
        <p style="font-size:13px;color:var(--muted)">${esc(a.details || '')}</p>
        <div class="grid-2">
          <div class="sub-card"><div style="font-size:12px;color:var(--muted)">বাস্তবায়ন এলাকা</div><div style="font-size:13px;font-weight:700">${esc(a.location || state.trustInfo.address)}</div></div>
          <div class="sub-card"><div style="font-size:12px;color:var(--muted)">উপকারভোগী</div><div style="font-size:13px;font-weight:700">${esc(a.beneficiaries || 'অসহায় পরিবার')}</div></div>
        </div>
        <div class="row">
          <button type="button" class="btn btn-outline" onclick="shareOrCopy('${esc(a.title)}', '${esc(a.title)} — ${esc(state.trustInfo.nameEn)} (${esc(state.trustInfo.address)})')">শেয়ার</button>
          <button type="button" class="btn btn-primary" style="flex:1" onclick="openDonateModal('${esc(a.id)}')">এই কার্যক্রমে দান করুন</button>
        </div>
      </div>
    `);
  };

  // ---------- Zakat Calculator ----------
  window.openZakatCalculator = function () {
    openModal(`
      <div class="stack-sm">
        <div class="row-between">
          <div>
            <h2 style="font-size:18px;font-weight:700">যাকাত ক্যালকুলেটর</h2>
            <p style="font-size:12px;color:var(--muted)">ইসলামী শরীয়াহ অনুযায়ী ২.৫% যাকাত হিসাব করুন</p>
          </div>
          <button type="button" class="icon-btn" onclick="closeModal()" aria-label="বন্ধ করুন">✕</button>
        </div>
        <div class="grid-1-sm2">
          <div class="field"><label class="label" for="zk-cash">হাতে নগদ টাকা (৳)</label><input id="zk-cash" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-bank">ব্যাংক ব্যালেন্স / সঞ্চয় (৳)</label><input id="zk-bank" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-gold">স্বর্ণের বর্তমান মূল্য (৳)</label><input id="zk-gold" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-silver">রৌপ্যের বর্তমান মূল্য (৳)</label><input id="zk-silver" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-biz">ব্যবসায়িক পণ্য / বিনিয়োগ (৳)</label><input id="zk-biz" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-due">পাওনা টাকা (প্রাপ্তি নিশ্চিত) (৳)</label><input id="zk-due" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-debt">মোট ঋণ / দেনা (বাদ যাবে) (৳)</label><input id="zk-debt" class="input tabular" type="number" min="0" value="0" oninput="calcZakat()" /></div>
          <div class="field"><label class="label" for="zk-nisab">বর্তমান নিসাব মূল্য (পরিবর্তনযোগ্য) (৳)</label><input id="zk-nisab" class="input tabular" type="number" min="0" value="150000" oninput="calcZakat()" /></div>
        </div>
        <div class="sub-card stack-xs" style="border-color:var(--brand)">
          <div class="row-between" style="font-size:13px"><span style="color:var(--muted)">মোট যাকাতযোগ্য নিট সম্পদ</span><strong id="zk-net" class="tabular">৳০</strong></div>
          <div class="row-between" style="font-size:13px"><span style="color:var(--muted)">অবস্থা</span><span id="zk-status" class="badge badge-neutral">হিসাব দিন</span></div>
          <div class="row-between" style="padding-top:6px;border-top:1px solid var(--border)">
            <strong>প্রদেয় যাকাত (২.৫%)</strong>
            <strong id="zk-result" class="tabular" style="font-size:22px;color:var(--brand)">৳০</strong>
          </div>
        </div>
        <p style="font-size:12px;color:var(--muted)">নোট: ৫২.৫ তোলা রৌপ্য বা ৭.৫ তোলা স্বর্ণের বর্তমান বাজারমূল্য অনুযায়ী নিসাব পরিবর্তন করে নিন। বিস্তারিত ফিকহি বিষয়ে আলেমদের পরামর্শ নিন।</p>
        <button type="button" id="zk-donate-btn" class="btn btn-primary btn-full" onclick="donateCalculatedZakat()">যাকাত তহবিলে দান করুন</button>
      </div>
    `);
    window.calcZakat();
  };

  window.calcZakat = function () {
    const val = id => Math.max(0, Number(document.getElementById(id)?.value) || 0);
    const total = val('zk-cash') + val('zk-bank') + val('zk-gold') + val('zk-silver') + val('zk-biz') + val('zk-due');
    const net = Math.max(0, total - val('zk-debt'));
    const nisab = val('zk-nisab');
    const zakat = net >= nisab && net > 0 ? Math.round(net * 0.025) : 0;
    document.getElementById('zk-net').textContent = formatBDT(net);
    document.getElementById('zk-result').textContent = formatBDT(zakat);
    const st = document.getElementById('zk-status');
    if (net === 0) { st.className = 'badge badge-neutral'; st.textContent = 'হিসাব দিন'; }
    else if (net >= nisab) { st.className = 'badge badge-success'; st.textContent = 'যাকাত ফরয হয়েছে'; }
    else { st.className = 'badge badge-warning'; st.textContent = 'নিসাবের নিচে'; }
    window._lastZakatAmt = zakat;
  };
  window.donateCalculatedZakat = function () {
    const amt = window._lastZakatAmt > 0 ? window._lastZakatAmt : 500;
    const zakatAct = state.activities.find(a => a.category === 'যাকাত') || state.activities[0];
    openDonateModal(zakatAct ? zakatAct.id : '', amt, 'যাকাত');
  };

  // ---------- Donation Modal (Reads Dynamic Payment Accounts!) ----------
  window.openDonateModal = function (actId, prefillAmount, prefillType) {
    const defAct = state.activities.find(a => a.id === actId) || state.activities[0];
    const accounts = activePaymentAccounts();
    const actOpts = state.activities.map(a => `<option value="${esc(a.id)}" ${defAct && a.id === defAct.id ? 'selected' : ''}>${esc(a.title)}</option>`).join('');
    const selType = prefillType || 'সাদাকাহ';

    const payBlock = accounts.length ? `
      <div class="stack-xs">
        <span class="label">অফিসিয়াল পেমেন্ট একাউন্ট (পাঠিয়ে ট্রানজেকশন আইডি লিখুন)</span>
        <div class="stack-xs">
          ${accounts.map((acc, i) => `
            <label class="sub-card row-between" style="cursor:pointer;align-items:flex-start;border-width:1.5px">
              <div class="row" style="align-items:flex-start">
                <input type="radio" name="don-method" value="${esc(providerMeta(acc.provider).short + ' - ' + acc.number)}" ${i === 0 ? 'checked' : ''} style="margin-top:4px;accent-color:var(--brand)" />
                <div class="stack-xs" style="gap:2px">
                  <div class="row-wrap" style="gap:6px"><span class="badge ${badgeClass(providerMeta(acc.provider).tone)}">${esc(providerMeta(acc.provider).short)}</span><span style="font-size:12px;color:var(--muted)">${esc(acc.accountType || '')}</span></div>
                  <div class="tabular" style="font-weight:700;color:var(--brand);font-family:ui-monospace,monospace">${esc(acc.number)}</div>
                  <div style="font-size:12px">${esc(acc.title || state.trustInfo.nameEn)}${acc.bankName ? ' • ' + esc(acc.bankName) : ''}</div>
                </div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" onclick="event.preventDefault();copyText('${esc(acc.number)}','নম্বর')">কপি</button>
            </label>
          `).join('')}
        </div>
      </div>
    ` : `
      <div class="sub-card stack-xs" style="border-style:dashed">
        <div class="row-between" style="flex-wrap:wrap">
          <strong style="font-size:13px">পেমেন্ট নম্বর এখনো যোগ করা হয়নি</strong>
          <button type="button" class="link-btn" onclick="openAdminPanel('payments')">+ অ্যাডমিন থেকে যোগ করুন</button>
        </div>
        <p style="font-size:12px;color:var(--muted)">এখন আপনি প্রতিশ্রুতি / ডেমো রসিদ তৈরি করতে পারবেন। অ্যাডমিন প্যানেল থেকে বিকাশ, নগদ, রকেট বা ব্যাংক একাউন্ট যোগ করলে এখানে স্বয়ংক্রিয়ভাবে দেখাবে।</p>
        <div class="field">
          <label class="label" for="don-method-fallback">মাধ্যম নির্বাচন</label>
          <select id="don-method-fallback" class="select">
            <option value="bKash (বিকাশ)">bKash (বিকাশ)</option>
            <option value="Nagad (নগদ)">Nagad (নগদ)</option>
            <option value="Rocket (রকেট)">Rocket (রকেট)</option>
            <option value="Upay (উপায়)">Upay (উপায়)</option>
            <option value="ব্যাংক ট্রান্সফার">ব্যাংক ট্রান্সফার</option>
          </select>
        </div>
      </div>
    `;

    openModal(`
      <form id="donate-form" class="stack-sm">
        <div class="row-between">
          <div>
            <h2 style="font-size:18px;font-weight:700">দান / সাদাকাহ প্রদান</h2>
            <p style="font-size:12px;color:var(--muted)">${esc(state.trustInfo.nameBn)} — ডিজিটাল রসিদসহ</p>
          </div>
          <button type="button" class="icon-btn" onclick="closeModal()" aria-label="বন্ধ করুন">✕</button>
        </div>
        <div class="field"><label class="label" for="don-act">কার্যক্রম / খাত</label><select id="don-act" class="select">${actOpts}</select></div>
        <div class="field">
          <span class="label">দানের ধরন</span>
          <div class="grid-4">
            ${['সাদাকাহ', 'যাকাত', 'এককালীন', 'মাসিক'].map(t => `
              <label class="radio-tile"><input class="sr-only" type="radio" name="don-type" value="${t}" ${t === selType ? 'checked' : ''} /><span>${t}</span></label>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <span class="label">পরিমাণ (টাকা)</span>
          <div class="grid-4" style="margin-bottom:6px">
            ${[100, 500, 1000, 2500].map(amt => `<button type="button" class="btn btn-outline btn-sm tabular" onclick="document.getElementById('don-amount').value='${amt}'">৳${toBn(amt)}</button>`).join('')}
          </div>
          <input id="don-amount" class="input tabular" style="font-weight:700" type="number" min="10" required value="${prefillAmount ? Math.round(prefillAmount) : 500}" />
        </div>
        ${payBlock}
        <div class="grid-1-sm2">
          <div class="field"><label class="label" for="don-tx">ট্রানজেকশন আইডি (ঐচ্ছিক)</label><input id="don-tx" class="input" type="text" placeholder="যেমন: 9X7A..." /></div>
          <div class="field"><label class="label" for="don-phone">দাতার মোবাইল (ঐচ্ছিক)</label><input id="don-phone" class="input" type="tel" value="${esc(state.profile?.phone || '')}" placeholder="01XXXXXXXXX" /></div>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="label" for="don-name">দাতার নাম</label>
            <label style="font-size:12px;color:var(--muted);display:flex;align-items:center;gap:5px;cursor:pointer">
              <input id="don-anon" type="checkbox" style="accent-color:var(--brand)" /> গোপন দান
            </label>
          </div>
          <input id="don-name" class="input" type="text" value="${esc(state.profile?.name || '')}" placeholder="আপনার নাম লিখুন" />
        </div>
        <div class="field"><label class="label" for="don-note">দোয়া বা মন্তব্য (ঐচ্ছিক)</label><input id="don-note" class="input" type="text" placeholder="পরিবারের জন্য দোয়ার অনুরোধ" /></div>
        <button type="submit" class="btn btn-primary btn-full">দান নিশ্চিত করুন ও ডিজিটাল রসিদ নিন</button>
      </form>
    `);

    document.getElementById('don-anon').addEventListener('change', e => {
      document.getElementById('don-name').disabled = e.target.checked;
    });
    document.getElementById('donate-form').addEventListener('submit', e => {
      e.preventDefault();
      const act = state.activities.find(a => a.id === document.getElementById('don-act').value) || state.activities[0];
      const amount = Math.max(10, Math.round(Number(document.getElementById('don-amount').value) || 0));
      const type = document.querySelector('input[name="don-type"]:checked')?.value || 'সাদাকাহ';
      const radioMethod = document.querySelector('input[name="don-method"]:checked')?.value;
      const fallbackMethod = document.getElementById('don-method-fallback')?.value;
      const method = radioMethod || fallbackMethod || 'অনির্ধারিত';
      const txId = document.getElementById('don-tx').value.trim() || ('SWT-' + Math.floor(100000 + Math.random() * 900000));
      const anonymous = document.getElementById('don-anon').checked;
      const donorName = anonymous ? 'গোপন দাতা' : (document.getElementById('don-name').value.trim() || 'সম্মানিত দাতা');
      const donorPhone = document.getElementById('don-phone').value.trim();
      const note = document.getElementById('don-note').value.trim();

      const receipt = {
        id: 'SWT-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
        activityId: act.id, activityTitle: act.title, amount, type, method, txId,
        donorName, donorPhone, anonymous, note, status: 'সংরক্ষিত', date: new Date().toISOString()
      };
      state.donations.unshift(receipt);
      act.raised = Number(act.raised || 0) + amount;
      act.donors = Number(act.donors || 0) + 1;
      saveState();
      renderCurrentView();
      openReceiptModal(receipt.id);
      toast('জাযাকাল্লাহু খাইরান! ডিজিটাল রসিদ তৈরি হয়েছে।', 'success');
    });
  };

  window.openReceiptModal = function (id) {
    const r = state.donations.find(d => d.id === id);
    if (!r) return;
    const summary = `${state.trustInfo.nameEn}\nঠিকানা: ${state.trustInfo.address}\nচেয়ারম্যান: ${state.trustInfo.chairman}\nরসিদ নং: ${r.id}\nদাতা: ${r.donorName}\nখাত: ${r.activityTitle} (${r.type})\nপরিমাণ: ৳${r.amount}\nমাধ্যম: ${r.method}\nরেফ: ${r.txId}`;
    openModal(`
      <div class="stack-sm">
        <div style="text-align:center;border-bottom:1px solid var(--border);padding-bottom:14px" class="stack-xs">
          <div style="width:68px;height:68px;border-radius:16px;background:#fff;border:1px solid var(--border);padding:4px;margin:0 auto">
            <img src="${ASSETS.icon}" alt="Logo" style="width:100%;height:100%;object-fit:contain" />
          </div>
          <div style="font-weight:700;font-size:15px">${esc(state.trustInfo.nameEn)}</div>
          <div style="font-size:12px;color:var(--muted)">${esc(state.trustInfo.address)}</div>
          <div style="font-size:12px;color:var(--brand);font-weight:600">চেয়ারম্যান: ${esc(state.trustInfo.chairman)}</div>
          <h2 style="font-size:17px;font-weight:700;color:var(--success);margin-top:4px">জাযাকাল্লাহু খাইরান!</h2>
        </div>
        <div class="sub-card stack-xs" style="font-size:13px">
          <div class="row-between"><span style="color:var(--muted)">রসিদ নম্বর</span><strong class="tabular" style="font-family:monospace">${esc(r.id)}</strong></div>
          <div class="row-between"><span style="color:var(--muted)">তারিখ</span><span>${esc(bnDate(r.date))}</span></div>
          <div class="row-between"><span style="color:var(--muted)">দাতার নাম</span><strong>${esc(r.donorName)}</strong></div>
          <div class="row-between"><span style="color:var(--muted)">খাত</span><span style="text-align:right;max-width:62%">${esc(r.activityTitle)}</span></div>
          <div class="row-between"><span style="color:var(--muted)">ধরন ও মাধ্যম</span><span style="text-align:right">${esc(r.type)} • ${esc(r.method)}</span></div>
          <div class="row-between"><span style="color:var(--muted)">রেফ / TrxID</span><span style="font-family:monospace;font-size:12px">${esc(r.txId)}</span></div>
          <div class="row-between"><span style="color:var(--muted)">অবস্থা</span><span class="badge ${r.status === 'নিশ্চিত' ? 'badge-success' : 'badge-brand'}">${esc(r.status || 'সংরক্ষিত')}</span></div>
          ${r.note ? `<div style="font-size:12px;color:var(--muted);padding-top:6px;border-top:1px solid var(--border)">মন্তব্য: “${esc(r.note)}”</div>` : ''}
          <div class="row-between" style="padding-top:8px;border-top:1px solid var(--border)">
            <strong>মোট পরিমাণ</strong>
            <strong class="tabular" style="font-size:21px;color:var(--brand)">${formatBDT(r.amount)}</strong>
          </div>
        </div>
        <div class="no-print grid-2" style="gap:8px">
          <button type="button" class="btn btn-outline btn-sm" onclick="shareOrCopy('দানের রসিদ — ${esc(r.id)}', ${JSON.stringify(summary).replace(/"/g, '&quot;')})">শেয়ার / কপি</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">প্রিন্ট করুন</button>
        </div>
        <button type="button" class="no-print btn btn-primary btn-full" onclick="closeModal()">সম্পন্ন</button>
      </div>
    `);
  };

  // ---------- Render: Amal Competitions ----------
  function buildLeaderboard(fId) {
    const rows = SEED_LEADERBOARD.map(u => ({
      id: u.id, name: u.name, area: u.area, streak: u.streak,
      points: fId === 'all' ? u.points : (u.perAmal[fId] || 0), isSelf: false
    }));
    if (state.profile) {
      rows.push({
        id: state.profile.id, name: state.profile.name, area: state.profile.area || 'টঙ্গী',
        streak: getMaxStreak(), points: fId === 'all' ? getTotalPts() : getAmalPts(fId), isSelf: true
      });
    }
    return rows.sort((a, b) => b.points - a.points);
  }

  function renderAmalView() {
    document.querySelectorAll('[data-amal-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-amal-tab') === amalTab));
    document.getElementById('amal-panel-list').classList.toggle('hidden', amalTab !== 'list');
    document.getElementById('amal-panel-my').classList.toggle('hidden', amalTab !== 'my');
    document.getElementById('amal-panel-leaderboard').classList.toggle('hidden', amalTab !== 'leaderboard');

    document.getElementById('amal-profile-hint').textContent = state.profile ? state.profile.name + ' (প্রোফাইল)' : 'প্রোফাইল খুলুন';

    const types = ['সব', 'দৈনিক', 'সাপ্তাহিক', 'মাসিক'];
    document.getElementById('amal-chips').innerHTML = types.map(t =>
      `<button type="button" class="chip ${t === amalFilter ? 'active' : ''}" onclick="setAmalFilter('${t}')">${t}</button>`
    ).join('');

    const filtered = state.amals.filter(a => amalFilter === 'সব' || a.type === amalFilter);
    document.getElementById('amal-grid').innerHTML = filtered.map(a => {
      const joined = state.joinedAmals.includes(a.id);
      const log = getAmalLog(a.id);
      const pct = Math.min(100, Math.round((log.todayCount / Math.max(1, a.dailyTarget)) * 100));
      return `
        <article class="card card-hover stack-sm" style="display:flex;flex-direction:column;height:100%">
          <div class="row-between">
            <span class="badge ${a.custom ? 'badge-teal' : 'badge-brand'}">${esc(a.custom ? 'কাস্টম • ' + a.type : a.type)}</span>
            <span class="tabular" style="font-size:12px;color:var(--muted)">${toBn(a.daysLeft || 30)} দিন বাকি</span>
          </div>
          <div class="stack-xs" style="flex:1">
            <h3 style="font-size:15.5px;font-weight:700">${esc(a.title)}</h3>
            <p style="font-size:13px;color:var(--muted)">${esc(a.description || '')}</p>
          </div>
          <div class="sub-card stack-xs" style="font-size:12px">
            <div class="row-between"><span style="color:var(--muted)">দৈনিক লক্ষ্য</span><strong>${toBn(a.dailyTarget)} ${esc(a.unit)}</strong></div>
            <div class="row-between"><span style="color:var(--muted)">অংশগ্রহণকারী</span><strong class="tabular">${toBn(Number(a.participants || 0) + (joined ? 1 : 0))} জন</strong></div>
            <div class="row-between"><span style="color:var(--muted)">সম্মাননা</span><strong style="color:var(--brand)">${esc(a.reward || 'ব্যাজ')}</strong></div>
            ${joined ? `
              <div class="stack-xs" style="padding-top:6px;border-top:1px solid var(--border)">
                <div class="row-between tabular"><span>আজ</span><strong style="color:var(--success)">${toBn(log.todayCount)} / ${toBn(a.dailyTarget)} ${esc(a.unit)}</strong></div>
                <div class="progress progress-sm"><div class="progress-bar success" style="width:${pct}%"></div></div>
              </div>
            ` : ''}
          </div>
          <div class="row" style="gap:6px">
            <button type="button" class="btn ${joined ? 'btn-outline' : 'btn-primary'} btn-sm" style="flex:1" onclick="${joined ? `openAmalTracker('${esc(a.id)}')` : `joinAmal('${esc(a.id)}')`}">${joined ? 'তাসবিহ / লগ করুন' : 'এই আমলে যোগ দিন'}</button>
            ${a.custom ? `<button type="button" class="icon-btn" style="width:34px;height:34px;color:var(--error)" onclick="deleteCustomAmal('${esc(a.id)}')" aria-label="মুছুন">🗑</button>` : ''}
          </div>
        </article>
      `;
    }).join('');

    // My Amals
    const myEl = document.getElementById('amal-my-body');
    if (!state.profile) {
      myEl.innerHTML = `<div class="card stack-sm" style="text-align:center;padding:30px">
        <h3 style="font-size:17px;font-weight:700">নিজের প্রোফাইল খুলে আমল শুরু করুন</h3>
        <p style="font-size:13px;color:var(--muted);margin:6px 0 14px">প্রোফাইল তৈরি করলে দৈনিক স্ট্রিক, পয়েন্ট ও লিডারবোর্ডে আপনার অবস্থান সংরক্ষিত থাকবে।</p>
        <div class="row-wrap" style="justify-content:center">
          <button type="button" class="btn btn-primary" onclick="openProfileModal()">প্রোফাইল খুলুন</button>
          <button type="button" class="btn btn-outline" onclick="createDemoProfile()">ডেমো প্রোফাইল</button>
        </div>
      </div>`;
    } else if (!state.joinedAmals.length) {
      myEl.innerHTML = `<div class="card" style="text-align:center;padding:30px">
        <h3 style="font-size:16px;font-weight:700">এখনো কোনো আমলে যোগ দেননি</h3>
        <p style="font-size:13px;color:var(--muted);margin:6px 0 14px">প্রতিযোগিতা থেকে পছন্দের আমলে যোগ দিন অথবা নিজের কাস্টম আমল তৈরি করুন।</p>
        <button type="button" class="btn btn-primary btn-sm" onclick="setAmalTab('list')">প্রতিযোগিতা দেখুন</button>
      </div>`;
    } else {
      myEl.innerHTML = `<div class="grid-1-md2">${state.joinedAmals.map(id => {
        const a = state.amals.find(x => x.id === id);
        if (!a) return '';
        const log = getAmalLog(a.id);
        const pct = Math.min(100, Math.round((log.todayCount / Math.max(1, a.dailyTarget)) * 100));
        const done = log.todayCount >= a.dailyTarget;
        return `
          <div class="card stack-sm">
            <div class="row-between" style="align-items:flex-start">
              <div><span style="font-size:12px;font-weight:700;color:${done ? 'var(--success)' : 'var(--brand)'}">${done ? '✓ আজকের লক্ষ্য পূর্ণ!' : 'চলমান • ' + esc(a.type)}</span><h3 style="font-size:15.5px;font-weight:700">${esc(a.title)}</h3></div>
              <span class="badge badge-warning tabular">স্ট্রিক ${toBn(log.streak)} দিন</span>
            </div>
            <div class="stack-xs">
              <div class="row-between tabular" style="font-size:12px"><span>আজ: <strong>${toBn(log.todayCount)} / ${toBn(a.dailyTarget)} ${esc(a.unit)}</strong></span><span>মোট: <strong>${toBn(log.totalCount * (Number(a.pointsPerUnit) || 1))} পয়েন্ট</strong></span></div>
              <div class="progress"><div class="progress-bar ${done ? 'success' : ''}" style="width:${pct}%"></div></div>
            </div>
            <div class="row-wrap">
              ${(a.quickSteps || [1]).map(s => `<button type="button" class="btn btn-primary btn-sm" onclick="logAmal('${esc(a.id)}', ${s})">+${toBn(s)} ${esc(a.unit)}</button>`).join('')}
              <button type="button" class="btn btn-outline btn-sm" onclick="openAmalTracker('${esc(a.id)}')">তাসবিহ</button>
            </div>
          </div>
        `;
      }).join('')}</div>`;
    }

    // Leaderboard
    const sel = document.getElementById('lb-filter');
    const prevVal = lbFilter;
    sel.innerHTML = '<option value="all">সকল আমল মিলিয়ে</option>' + state.amals.map(a => `<option value="${esc(a.id)}">${esc(a.title)}</option>`).join('');
    sel.value = state.amals.some(a => a.id === prevVal) ? prevVal : 'all';

    const rows = buildLeaderboard(sel.value);
    document.getElementById('lb-list').innerHTML = rows.map((u, i) => `
      <div class="list-row ${u.isSelf ? 'highlight-row' : ''}" style="${u.isSelf ? 'margin:4px 0' : ''}">
        <div class="row min-w-0">
          <span class="tabular" style="width:28px;text-align:center;font-weight:700">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : toBn(i + 1)}</span>
          <span class="avatar ${u.isSelf ? 'brand' : ''}">${esc(initials(u.name))}</span>
          <div class="min-w-0">
            <div class="truncate" style="font-size:14px;font-weight:700">${esc(u.name)} ${u.isSelf ? '<span style="color:var(--brand);font-size:12px">(আপনি)</span>' : ''}</div>
            <div style="font-size:12px;color:var(--muted)">${esc(u.area)} • স্ট্রিক ${toBn(u.streak)} দিন</div>
          </div>
        </div>
        <strong class="tabular" style="font-size:14px">${toBn(u.points)} পয়েন্ট</strong>
      </div>
    `).join('');
  }
  window.setAmalFilter = function (f) { amalFilter = f; renderAmalView(); };

  window.openCreateCustomAmal = function () {
    if (!state.profile) { openProfileModal('নিজের কাস্টম আমল তৈরি করতে প্রথমে প্রোফাইল খুলুন।'); return; }
    openModal(`
      <form id="custom-amal-form" class="stack-sm">
        <div class="row-between"><h2 style="font-size:18px;font-weight:700">নিজের আমল লক্ষ্য তৈরি করুন</h2><button type="button" class="icon-btn" onclick="closeModal()">✕</button></div>
        <div class="field"><label class="label" for="ca-title">আমলের নাম *</label><input id="ca-title" class="input" required placeholder="যেমন: দৈনিক সূরা মুলক তিলাওয়াত" /></div>
        <div class="grid-1-sm2">
          <div class="field"><label class="label" for="ca-type">ধরন</label><select id="ca-type" class="select"><option value="দৈনিক">দৈনিক</option><option value="সাপ্তাহিক">সাপ্তাহিক</option><option value="মাসিক">মাসিক</option></select></div>
          <div class="field"><label class="label" for="ca-unit">গণনার একক</label><select id="ca-unit" class="select"><option value="বার">বার (তাসবিহ)</option><option value="পৃষ্ঠা">পৃষ্ঠা</option><option value="দিন">দিন</option><option value="রাকাত">রাকাত</option><option value="কাজ">কাজ</option></select></div>
        </div>
        <div class="grid-1-sm2">
          <div class="field"><label class="label" for="ca-target">দৈনিক লক্ষ্য *</label><input id="ca-target" class="input tabular" type="number" min="1" required value="33" /></div>
          <div class="field"><label class="label" for="ca-days">মোট কত দিন</label><input id="ca-days" class="input tabular" type="number" min="1" value="30" /></div>
        </div>
        <div class="field"><label class="label" for="ca-desc">সংক্ষিপ্ত বিবরণ / নিয়ত</label><input id="ca-desc" class="input" placeholder="প্রতিদিন রাতে ঘুমানোর আগে আমল করব ইনশাআল্লাহ" /></div>
        <button type="submit" class="btn btn-primary btn-full">তৈরি করুন ও শুরু করুন</button>
      </form>
    `);
    document.getElementById('custom-amal-form').addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('ca-title').value.trim();
      if (!title) return;
      const unit = document.getElementById('ca-unit').value;
      const dailyTarget = Math.max(1, Number(document.getElementById('ca-target').value) || 1);
      const id = uid('custom-amal');
      state.amals.unshift({
        id, title, type: document.getElementById('ca-type').value, unit, dailyTarget,
        pointsPerUnit: unit === 'বার' ? 1 : 20, participants: 0,
        daysLeft: Math.max(1, Number(document.getElementById('ca-days').value) || 30),
        quickSteps: unit === 'বার' ? [1, 10, 33] : [1],
        description: document.getElementById('ca-desc').value.trim() || 'ব্যক্তিগত নেক আমল লক্ষ্য।',
        reward: 'আত্মোন্নয়ন ব্যাজ', custom: true
      });
      state.joinedAmals.push(id);
      saveState();
      closeModal();
      renderCurrentView();
      toast('কাস্টম আমল যুক্ত হয়েছে!', 'success');
      openAmalTracker(id);
    });
  };
  window.deleteCustomAmal = function (id) {
    state.amals = state.amals.filter(a => a.id !== id);
    state.joinedAmals = state.joinedAmals.filter(x => x !== id);
    saveState();
    renderCurrentView();
    toast('কাস্টম আমল মুছে ফেলা হয়েছে');
  };

  window.joinAmal = function (id) {
    if (!state.profile) {
      pendingAmalJoinId = id;
      openProfileModal('আমল প্রতিযোগিতায় যোগ দিতে প্রথমে প্রোফাইল তৈরি করুন।');
      return;
    }
    if (!state.joinedAmals.includes(id)) { state.joinedAmals.push(id); saveState(); }
    const a = state.amals.find(x => x.id === id);
    toast('মাশাআল্লাহ! “' + (a?.title || 'আমল') + '”-এ যোগ দিয়েছেন।', 'success');
    renderCurrentView();
    openAmalTracker(id);
  };

  window.logAmal = function (id, delta, inModal) {
    const a = state.amals.find(x => x.id === id);
    if (!a) return;
    const cur = getAmalLog(id);
    const today = todayKey();
    let streak = cur.streak || 0;
    if (delta > 0 && cur.lastDate !== today) {
      if (cur.lastDate) {
        const diff = Math.round((new Date(today) - new Date(cur.lastDate)) / 86400000);
        streak = diff === 1 ? streak + 1 : 1;
      } else { streak = 1; }
    }
    const newToday = Math.max(0, cur.todayCount + delta);
    const newTotal = Math.max(0, cur.totalCount + delta);
    const wasDone = cur.todayCount >= a.dailyTarget;
    state.amalLogs[id] = { totalCount: newTotal, todayDate: today, todayCount: newToday, streak, lastDate: newToday > 0 ? today : cur.lastDate };
    saveState();
    if (delta > 0) vibrate(18);
    if (delta > 0 && !wasDone && newToday >= a.dailyTarget) {
      vibrate(45);
      toast('আলহামদুলিল্লাহ! আজকের লক্ষ্য পূর্ণ হয়েছে!', 'success');
    }
    renderCurrentView();
    if (inModal) syncTrackerUI(id);
  };
  window.resetAmalToday = function (id) {
    const cur = getAmalLog(id);
    if (!cur.todayCount) return;
    state.amalLogs[id] = Object.assign({}, cur, { totalCount: Math.max(0, cur.totalCount - cur.todayCount), todayCount: 0 });
    saveState();
    renderCurrentView();
    syncTrackerUI(id);
    toast('আজকের কাউন্টার রিসেট হয়েছে');
  };

  function syncTrackerUI(id) {
    const a = state.amals.find(x => x.id === id);
    if (!a) return;
    const log = getAmalLog(id);
    const pct = Math.min(100, Math.round((log.todayCount / Math.max(1, a.dailyTarget)) * 100));
    const el = i => document.getElementById(i);
    if (el('trk-today')) el('trk-today').textContent = toBn(log.todayCount);
    if (el('trk-bar')) el('trk-bar').style.width = pct + '%';
    if (el('trk-total')) el('trk-total').textContent = toBn(log.totalCount) + ' ' + a.unit;
    if (el('trk-pts')) el('trk-pts').textContent = toBn(log.totalCount * (Number(a.pointsPerUnit) || 1));
    if (el('trk-streak')) el('trk-streak').textContent = toBn(log.streak) + ' দিন';
    if (el('trk-tap')) { el('trk-tap').classList.remove('pop'); void el('trk-tap').offsetWidth; el('trk-tap').classList.add('pop'); }
  }

  window.openAmalTracker = function (id) {
    if (!state.profile) { pendingAmalJoinId = id; openProfileModal(); return; }
    const a = state.amals.find(x => x.id === id);
    if (!a) return;
    const log = getAmalLog(id);
    const pct = Math.min(100, Math.round((log.todayCount / Math.max(1, a.dailyTarget)) * 100));
    openModal(`
      <div class="stack-sm">
        <div class="row-between">
          <div><div style="font-size:12px;font-weight:700;color:var(--brand)">${esc(a.type)} আমল ট্র্যাকার</div><h2 style="font-size:18px;font-weight:700">${esc(a.title)}</h2></div>
          <button type="button" class="icon-btn" onclick="closeModal()">✕</button>
        </div>
        <div class="sub-card stack-sm" style="text-align:center;padding:18px">
          <div style="font-size:12px;color:var(--muted)">আজকের অগ্রগতি (লক্ষ্য: ${toBn(a.dailyTarget)} ${esc(a.unit)})</div>
          <div id="trk-today" class="tabular" style="font-size:48px;font-weight:700;color:var(--brand);line-height:1.15;margin:4px 0">${toBn(log.todayCount)}</div>
          <div class="progress" style="margin:8px 0 12px"><div id="trk-bar" class="progress-bar" style="width:${pct}%"></div></div>
          ${a.unit === 'বার' ? `
            <button id="trk-tap" type="button" class="tasbih-btn" onclick="logAmal('${esc(a.id)}', 1, true)">
              <span>+১</span><span style="font-size:12px;font-weight:500;opacity:0.9">ট্যাপ করুন</span>
            </button>
          ` : `
            <button id="trk-tap" type="button" class="btn btn-primary btn-full" onclick="logAmal('${esc(a.id)}', 1, true)">✓ আজ +১ ${esc(a.unit)} সম্পন্ন লগ করুন</button>
          `}
          <div class="row-wrap" style="justify-content:center;margin-top:12px">
            ${(a.quickSteps || [1]).map(s => `<button type="button" class="btn btn-outline btn-sm" onclick="logAmal('${esc(a.id)}', ${s}, true)">+${toBn(s)}</button>`).join('')}
            <button type="button" class="btn btn-outline btn-sm" onclick="logAmal('${esc(a.id)}', -1, true)">−১ আনডু</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="resetAmalToday('${esc(a.id)}')">রিসেট</button>
          </div>
        </div>
        <div class="grid-1-sm2" style="grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-size:12px">
          <div class="sub-card"><div style="color:var(--muted)">মোট</div><strong id="trk-total" class="tabular">${toBn(log.totalCount)} ${esc(a.unit)}</strong></div>
          <div class="sub-card"><div style="color:var(--muted)">পয়েন্ট</div><strong id="trk-pts" class="tabular" style="color:var(--brand)">${toBn(log.totalCount * (Number(a.pointsPerUnit) || 1))}</strong></div>
          <div class="sub-card"><div style="color:var(--muted)">স্ট্রিক</div><strong id="trk-streak" class="tabular" style="color:var(--success)">${toBn(log.streak)} দিন</strong></div>
        </div>
        <button type="button" class="btn btn-outline btn-full" onclick="closeModal()">বন্ধ করুন</button>
      </div>
    `);
  };

  // ---------- Profile ----------
  window.openProfileModal = function (sub) {
    const p = state.profile;
    openModal(`
      <form id="prof-form" class="stack-sm">
        <div class="row-between">
          <div><h2 style="font-size:18px;font-weight:700">${p ? 'প্রোফাইল সম্পাদনা' : 'নতুন প্রোফাইল খুলুন'}</h2><p style="font-size:12px;color:var(--muted)">${esc(sub || 'আমল ও দানের ইতিহাস সংরক্ষণ করতে তথ্য দিন')}</p></div>
          <button type="button" class="icon-btn" onclick="closeModal()">✕</button>
        </div>
        <div class="field"><label class="label" for="p-name">পূর্ণ নাম *</label><input id="p-name" class="input" required value="${esc(p?.name || '')}" placeholder="যেমন: মোঃ ইবরাহিম খলিল" /></div>
        <div class="grid-1-sm2">
          <div class="field"><label class="label" for="p-area">এলাকা / জেলা *</label><input id="p-area" class="input" required value="${esc(p?.area || '')}" placeholder="যেমন: টঙ্গী, গাজীপুর" /></div>
          <div class="field"><label class="label" for="p-phone">মোবাইল / ইমেইল (ঐচ্ছিক)</label><input id="p-phone" class="input" value="${esc(p?.phone || '')}" placeholder="01XXXXXXXXX" /></div>
        </div>
        <div class="field"><label class="label" for="p-bio">সংক্ষিপ্ত নিয়ত / পরিচিতি</label><input id="p-bio" class="input" value="${esc(p?.bio || '')}" placeholder="আল্লাহর সন্তুষ্টির জন্য ভালো কাজে যুক্ত থাকতে চাই" /></div>
        <button type="submit" class="btn btn-primary btn-full">${p ? 'সংরক্ষণ করুন' : 'প্রোফাইল তৈরি করুন'}</button>
        ${!p ? `<button type="button" class="btn btn-outline btn-full btn-sm" onclick="createDemoProfile();closeModal()">১ ক্লিকে ডেমো প্রোফাইল দেখুন</button>` : ''}
      </form>
    `);
    document.getElementById('prof-form').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('p-name').value.trim();
      if (!name) return;
      state.profile = {
        id: p ? p.id : uid('user'), name,
        area: document.getElementById('p-area').value.trim() || 'বাংলাদেশ',
        phone: document.getElementById('p-phone').value.trim(),
        bio: document.getElementById('p-bio').value.trim(),
        joinedAt: p ? p.joinedAt : new Date().toISOString()
      };
      saveState();
      closeModal();
      if (pendingAmalJoinId) { const j = pendingAmalJoinId; pendingAmalJoinId = null; joinAmal(j); }
      else { toast('স্বাগতম, ' + name + '!', 'success'); renderCurrentView(); }
    });
  };
  window.createDemoProfile = function () {
    state.profile = { id: 'demo-user', name: 'হাসান মাহমুদ', area: 'টঙ্গী, গাজীপুর', phone: '', bio: 'নিয়মিত আমল ও সমাজসেবায় অংশ নিতে চাই।', joinedAt: new Date().toISOString() };
    if (!state.joinedAmals.length) {
      state.joinedAmals = ['quran-daily', 'istighfar-100'];
      state.amalLogs['quran-daily'] = { totalCount: 12, todayDate: todayKey(), todayCount: 2, streak: 3, lastDate: todayKey() };
      state.amalLogs['istighfar-100'] = { totalCount: 66, todayDate: todayKey(), todayCount: 33, streak: 2, lastDate: todayKey() };
    }
    saveState();
    toast('ডেমো প্রোফাইল চালু হয়েছে', 'success');
    if (pendingAmalJoinId) { const j = pendingAmalJoinId; pendingAmalJoinId = null; joinAmal(j); }
    else renderCurrentView();
  };
  window.signOutProfile = function () { state.profile = null; saveState(); toast('লগ-আউট করা হয়েছে'); renderCurrentView(); };
  window.setProfileTab = function (t) { profileTab = t; renderProfileView(); };

  function renderProfileView() {
    const root = document.getElementById('profile-body');
    const extras = `
      <div class="grid-1-sm2">
        <button type="button" class="quick-btn" onclick="openInstallGuide()">
          <span class="icon-box" style="background:var(--teal-soft);color:var(--teal)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg></span>
          <div><div style="font-weight:700;font-size:13.5px">Android ও iPhone ইনস্টল</div><div style="font-size:12px;color:var(--muted)">হোম স্ক্রিনে অ্যাপ যুক্ত করুন</div></div>
        </button>
        <button type="button" class="quick-btn" onclick="openAdminPanel('payments')">
          <span class="icon-box" style="background:var(--brand-soft);color:var(--brand)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
          <div><div style="font-weight:700;font-size:13.5px">অ্যাডমিন / পরিচালনা প্যানেল</div><div style="font-size:12px;color:var(--muted)">বিকাশ/নগদ/রকেট/ব্যাংক ও সেটিংস</div></div>
        </button>
      </div>
    `;

    if (!state.profile) {
      root.innerHTML = `<div class="stack">
        <div class="card stack-sm" style="max-width:560px;margin:0 auto;text-align:center;padding:28px">
          <div style="width:68px;height:68px;border-radius:18px;background:var(--brand-soft);color:var(--brand);margin:0 auto 12px;display:flex;align-items:center;justify-content:center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <h1 style="font-size:22px;font-weight:700">নিজের প্রোফাইল খুলুন</h1>
          <p style="font-size:13.5px;color:var(--muted);margin:8px 0 16px">${esc(state.trustInfo.nameBn)} অ্যাপে প্রোফাইল খুলে আমল প্রতিযোগিতায় যোগ দিন, স্ট্রিক রাখুন ও দানের ডিজিটাল রসিদ সংরক্ষণ করুন।</p>
          <div class="row-wrap" style="justify-content:center">
            <button type="button" class="btn btn-primary" onclick="openProfileModal()">নতুন প্রোফাইল তৈরি করুন</button>
            <button type="button" class="btn btn-outline" onclick="createDemoProfile()">ডেমো প্রোফাইল দেখুন</button>
          </div>
        </div>
        ${extras}
      </div>`;
      return;
    }

    const p = state.profile;
    let body = '';
    if (profileTab === 'amals') {
      body = state.joinedAmals.length
        ? `<div class="grid-1-md2">${state.joinedAmals.map(id => {
            const a = state.amals.find(x => x.id === id);
            if (!a) return '';
            const log = getAmalLog(id);
            const pct = Math.min(100, Math.round((log.todayCount / Math.max(1, a.dailyTarget)) * 100));
            return `<div class="card stack-xs">
              <div class="row-between"><strong style="font-size:14.5px">${esc(a.title)}</strong><span class="badge badge-warning tabular">${toBn(log.streak)} দিন</span></div>
              <div class="progress progress-sm"><div class="progress-bar" style="width:${pct}%"></div></div>
              <div class="row-between tabular" style="font-size:12px;color:var(--muted)"><span>আজ: ${toBn(log.todayCount)} / ${toBn(a.dailyTarget)} ${esc(a.unit)}</span><button type="button" class="link-btn" onclick="openAmalTracker('${esc(a.id)}')">লগ করুন →</button></div>
            </div>`;
          }).join('')}</div>`
        : `<div class="card" style="text-align:center;padding:24px"><p style="color:var(--muted);margin-bottom:10px">এখনো কোনো আমলে যোগ দেননি।</p><button type="button" class="btn btn-primary btn-sm" onclick="navigate('amal')">আমল দেখুন</button></div>`;
    } else if (profileTab === 'donations') {
      body = state.donations.length
        ? `<div class="card divider-list" style="padding:4px 16px">${state.donations.map(r => `
            <div class="list-row" style="flex-wrap:wrap">
              <div class="min-w-0"><div style="font-weight:700;font-size:14px">${esc(r.activityTitle)}</div><div style="font-size:12px;color:var(--muted)">${esc(bnDate(r.date))} • ${esc(r.type)} • ${esc(r.method)}</div></div>
              <div class="row"><strong class="tabular" style="color:var(--brand)">${formatBDT(r.amount)}</strong><button type="button" class="btn btn-outline btn-sm" onclick="openReceiptModal('${esc(r.id)}')">রসিদ</button></div>
            </div>
          `).join('')}</div>`
        : `<div class="card" style="text-align:center;padding:24px"><p style="color:var(--muted);margin-bottom:10px">কোনো দানের রেকর্ড নেই।</p><button type="button" class="btn btn-primary btn-sm" onclick="openDonateModal()">দান করুন</button></div>`;
    } else {
      body = `<div class="grid-2-lg4">${getBadges().map(b => `
        <div class="card stack-xs" style="${b.earned ? '' : 'opacity:0.55'}">
          <div style="font-weight:700;font-size:14px">${b.earned ? '🏅 ' : '🔒 '}${esc(b.title)}</div>
          <div style="font-size:12px;color:var(--muted)">${esc(b.desc)}</div>
          <span class="badge ${b.earned ? 'badge-success' : 'badge-neutral'}" style="align-self:flex-start">${b.earned ? 'অর্জিত' : 'বাকি'}</span>
        </div>
      `).join('')}</div>`;
    }

    root.innerHTML = `<div class="stack">
      <div class="hero" style="padding:20px">
        <div class="row-between" style="flex-wrap:wrap;gap:14px;position:relative;z-index:1">
          <div class="row min-w-0">
            <div class="avatar brand lg">${esc(initials(p.name))}</div>
            <div class="min-w-0">
              <h1 style="font-size:21px;font-weight:700" class="truncate">${esc(p.name)}</h1>
              <div style="font-size:12.5px;color:var(--muted)">${esc(p.area)}${p.phone ? ' • ' + esc(p.phone) : ''}</div>
              ${p.bio ? `<p style="font-size:13px;margin-top:2px">${esc(p.bio)}</p>` : ''}
            </div>
          </div>
          <div class="row">
            <button type="button" class="btn btn-outline btn-sm" onclick="openProfileModal()">সম্পাদনা</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="signOutProfile()">লগ-আউট</button>
          </div>
        </div>
      </div>
      <div class="grid-2-lg4">
        <div class="card"><div class="stat-label">আমল পয়েন্ট</div><div class="stat-val tabular" style="color:var(--brand)">${toBn(getTotalPts())}</div></div>
        <div class="card"><div class="stat-label">সর্বোচ্চ স্ট্রিক</div><div class="stat-val tabular">${toBn(getMaxStreak())} দিন</div></div>
        <div class="card"><div class="stat-label">যুক্ত আমল</div><div class="stat-val tabular">${toBn(state.joinedAmals.length)}টি</div></div>
        <div class="card"><div class="stat-label">মোট দান</div><div class="stat-val tabular" style="color:var(--success)">${formatBDT(getTotalDonated())}</div></div>
      </div>
      <div class="segmented">
        <button type="button" class="seg-btn ${profileTab === 'amals' ? 'active' : ''}" onclick="setProfileTab('amals')">আমার আমল</button>
        <button type="button" class="seg-btn ${profileTab === 'donations' ? 'active' : ''}" onclick="setProfileTab('donations')">দানের ইতিহাস (${toBn(state.donations.length)})</button>
        <button type="button" class="seg-btn ${profileTab === 'badges' ? 'active' : ''}" onclick="setProfileTab('badges')">ব্যাজ ও অর্জন</button>
      </div>
      <div>${body}</div>
      ${extras}
    </div>`;
  }

  // ---------- About Trust ----------
  function renderAboutView() {
    document.getElementById('abt-name-en').textContent = state.trustInfo.nameEn;
    document.getElementById('abt-desc').textContent = state.trustInfo.about;
    document.getElementById('abt-chairman').textContent = state.trustInfo.chairman;
    document.getElementById('abt-address').textContent = state.trustInfo.address;
    document.getElementById('abt-hotline').textContent = state.trustInfo.hotline || 'অ্যাডমিন প্যানেল থেকে যুক্ত করুন';
    document.getElementById('abt-email').textContent = state.trustInfo.email || 'অ্যাডমিন প্যানেল থেকে যুক্ত করুন';
    document.getElementById('abt-hours').textContent = state.trustInfo.hours || 'শনি–বৃহস্পতি, সকাল ৯টা – রাত ৯টা';

    // Donut SVG
    const r = 54, c = 2 * Math.PI * r; let off = 0;
    const circles = FUND_ALLOCATION.map(s => {
      const d = (s.pct / 100) * c;
      const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="var(${s.colorVar})" stroke-width="20" stroke-dasharray="${d.toFixed(2)} ${(c - d).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;
      off += d; return el;
    }).join('');
    document.getElementById('fund-chart').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:20px">
        <div style="position:relative;width:140px;height:140px;flex-shrink:0">
          <svg viewBox="0 0 140 140" width="140" height="140" style="transform:rotate(-90deg)">${circles}</svg>
          <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
            <strong style="font-size:18px" class="tabular">১০০%</strong><span style="font-size:12px;color:var(--muted)">স্বচ্ছ ব্যয়</span>
          </div>
        </div>
        <div style="flex:1;min-width:190px" class="stack-xs">
          ${FUND_ALLOCATION.map(s => `
            <div class="stack-xs" style="gap:3px">
              <div class="row-between" style="font-size:12.5px">
                <span class="row" style="gap:7px"><span style="width:10px;height:10px;border-radius:50%;background:var(${s.colorVar})"></span>${esc(s.label)}</span>
                <strong class="tabular">${toBn(s.pct)}%</strong>
              </div>
              <div class="progress progress-sm"><div style="height:100%;border-radius:999px;width:${s.pct}%;background:var(${s.colorVar})"></div></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Dynamic Payment Accounts
    const accounts = activePaymentAccounts();
    document.getElementById('abt-payments').innerHTML = accounts.length
      ? `<div class="stack-xs">${accounts.map(a => paymentAccountCardHTML(a, false)).join('')}</div>`
      : `<div class="sub-card stack-xs" style="text-align:center;border-style:dashed;padding:20px">
          <strong style="font-size:13.5px">এখনো কোনো পেমেন্ট একাউন্ট যুক্ত করা হয়নি</strong>
          <p style="font-size:12px;color:var(--muted)">বিকাশ, নগদ, রকেট, উপায় বা ব্যাংক একাউন্ট যেকোনো সময় অ্যাডমিন প্যানেল থেকে যুক্ত করতে পারবেন।</p>
          <div style="padding-top:4px"><button type="button" class="btn btn-primary btn-sm" onclick="openAdminPanel('payments')">+ পেমেন্ট একাউন্ট যুক্ত করুন</button></div>
        </div>`;

    // Trustees
    document.getElementById('abt-trustees').innerHTML = state.trustees.map(t => `
      <div class="card row">
        <div class="avatar brand" style="width:44px;height:44px">${esc(initials(t.name))}</div>
        <div class="min-w-0">
          <div style="font-size:14px;font-weight:700" class="truncate">${esc(t.name)}</div>
          <div style="font-size:12px;color:var(--brand);font-weight:600" class="truncate">${esc(t.role)}</div>
          <div style="font-size:12px;color:var(--muted)">${esc(t.area || '')}</div>
        </div>
      </div>
    `).join('');

    // FAQ
    document.getElementById('abt-faq').innerHTML = FAQS.map((f, i) => `
      <details class="faq-item" ${i === 0 ? 'open' : ''}>
        <summary><span>${esc(f.q)}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></summary>
        <p>${esc(f.a)}</p>
      </details>
    `).join('');
  }

  // ---------- ADMIN / MANAGEMENT PANEL (PIN-Locked Dynamic Settings) ----------
  window.openAdminPanel = function (tab) {
    if (tab) adminTab = tab;
    if (!adminUnlocked) {
      openModal(`
        <form id="admin-pin-form" class="stack-sm">
          <div class="row-between">
            <div><h2 style="font-size:18px;font-weight:700">অ্যাডমিন / পরিচালনা প্যানেল</h2><p style="font-size:12px;color:var(--muted)">পেমেন্ট একাউন্ট, কার্যক্রম ও ট্রাস্টের তথ্য পরিচালনা করুন</p></div>
            <button type="button" class="icon-btn" onclick="closeModal()">✕</button>
          </div>
          <div class="info-strip">
            <span>ডিফল্ট পিন: <strong class="tabular">1234</strong> (প্রবেশের পর পরিবর্তন করতে পারবেন)</span>
          </div>
          <div class="field">
            <label class="label" for="admin-pin-input">৪ ডিজিটের অ্যাডমিন PIN লিখুন</label>
            <input id="admin-pin-input" class="input tabular" style="font-size:20px;letter-spacing:0.3em;text-align:center" type="password" inputmode="numeric" maxlength="10" required placeholder="••••" />
          </div>
          <button type="submit" class="btn btn-primary btn-full">প্রবেশ করুন</button>
        </form>
      `);
      document.getElementById('admin-pin-form').addEventListener('submit', e => {
        e.preventDefault();
        const entered = document.getElementById('admin-pin-input').value.trim();
        if (entered === String(state.adminPin)) {
          adminUnlocked = true;
          toast('অ্যাডমিন প্যানেলে স্বাগতম!', 'success');
          renderAdminModal();
        } else {
          vibrate(60);
          toast('ভুল PIN! ডিফল্ট PIN হলো 1234', 'error');
        }
      });
      return;
    }
    renderAdminModal();
  };

  window.switchAdminTab = function (tab) { adminTab = tab; renderAdminModal(); };
  window.lockAdminPanel = function () { adminUnlocked = false; closeModal(); toast('অ্যাডমিন প্যানেল লক করা হয়েছে'); };

  function renderAdminModal() {
    let body = '';
    if (adminTab === 'payments') {
      body = `
        <div class="stack-sm">
          <form id="adm-pay-form" class="sub-card stack-xs">
            <strong style="font-size:13.5px" id="adm-pay-heading">+ নতুন বিকাশ / নগদ / রকেট / ব্যাংক একাউন্ট যোগ করুন</strong>
            <input type="hidden" id="ap-id" value="" />
            <div class="grid-1-sm2">
              <div class="field">
                <label class="label" for="ap-provider">মাধ্যম *</label>
                <select id="ap-provider" class="select" onchange="toggleBankFields()">
                  <option value="bKash">bKash (বিকাশ)</option>
                  <option value="Nagad">Nagad (নগদ)</option>
                  <option value="Rocket">Rocket (রকেট)</option>
                  <option value="Upay">Upay (উপায়)</option>
                  <option value="Bank Transfer">Bank Transfer (ব্যাংক একাউন্ট)</option>
                  <option value="অন্যান্য">অন্যান্য</option>
                </select>
              </div>
              <div class="field">
                <label class="label" for="ap-type">একাউন্টের ধরন</label>
                <select id="ap-type" class="select">
                  <option value="পার্সোনাল">পার্সোনাল</option>
                  <option value="মার্চেন্ট">মার্চেন্ট</option>
                  <option value="এজেন্ট">এজেন্ট</option>
                  <option value="সঞ্চয়ী হিসাব">সঞ্চয়ী হিসাব (Savings)</option>
                  <option value="চলতি হিসাব">চলতি হিসাব (Current)</option>
                </select>
              </div>
            </div>
            <div class="grid-1-sm2">
              <div class="field"><label class="label" for="ap-number">নম্বর / একাউন্ট নম্বর *</label><input id="ap-number" class="input tabular" required placeholder="যেমন: 01XXXXXXXXX" /></div>
              <div class="field"><label class="label" for="ap-title">একাউন্টের নাম</label><input id="ap-title" class="input" value="${esc(state.trustInfo.nameEn)}" /></div>
            </div>
            <div id="bank-extra-fields" class="hidden grid-1-sm2">
              <div class="field"><label class="label" for="ap-bank">ব্যাংকের নাম</label><input id="ap-bank" class="input" placeholder="যেমন: ইসলামী ব্যাংক বাংলাদেশ" /></div>
              <div class="field"><label class="label" for="ap-branch">শাখা / ব্রাঞ্চ</label><input id="ap-branch" class="input" placeholder="যেমন: টঙ্গী শাখা" /></div>
              <div class="field"><label class="label" for="ap-routing">রাউটিং নম্বর (ঐচ্ছিক)</label><input id="ap-routing" class="input tabular" placeholder="যেমন: 12533..." /></div>
            </div>
            <div class="field"><label class="label" for="ap-note">নির্দেশনা / নোট (ঐচ্ছিক)</label><input id="ap-note" class="input" placeholder="যেমন: Send Money করুন / রেফারেন্সে প্রকল্পের নাম লিখুন" /></div>
            <div class="row">
              <button type="submit" class="btn btn-primary btn-sm" style="flex:1">একাউন্ট সংরক্ষণ করুন</button>
              <button type="button" id="ap-cancel-edit" class="btn btn-outline btn-sm hidden" onclick="cancelEditPayment()">বাতিল</button>
            </div>
          </form>

          <div class="stack-xs">
            <div class="row-between"><strong style="font-size:13.5px">যুক্ত একাউন্টসমূহ (${toBn(state.paymentAccounts.length)})</strong></div>
            ${state.paymentAccounts.length ? state.paymentAccounts.map(acc => `
              <div class="card stack-xs" style="padding:12px">
                <div class="row-between" style="flex-wrap:wrap">
                  <div class="min-w-0">
                    <div class="row-wrap" style="gap:6px">
                      <span class="badge ${badgeClass(providerMeta(acc.provider).tone)}">${esc(providerMeta(acc.provider).short)}</span>
                      <span class="badge ${acc.active !== false ? 'badge-success' : 'badge-neutral'}">${acc.active !== false ? 'চালু' : 'লুকানো'}</span>
                      <span style="font-size:12px;color:var(--muted)">${esc(acc.accountType || '')}</span>
                    </div>
                    <div class="tabular" style="font-weight:700;font-size:15px;color:var(--brand);font-family:monospace;margin-top:2px">${esc(acc.number)}</div>
                    <div style="font-size:12px;color:var(--muted)">${esc(acc.title || '')}${acc.bankName ? ' • ' + esc(acc.bankName) : ''}${acc.branch ? ' (' + esc(acc.branch) + ')' : ''}</div>
                  </div>
                  <div class="row-wrap" style="gap:6px">
                    <button type="button" class="btn btn-outline btn-sm" onclick="togglePaymentActive('${esc(acc.id)}')">${acc.active !== false ? 'বন্ধ করুন' : 'চালু করুন'}</button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="editPayment('${esc(acc.id)}')">সম্পাদনা</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="deletePayment('${esc(acc.id)}')">মুছুন</button>
                  </div>
                </div>
              </div>
            `).join('') : '<p style="font-size:12.5px;color:var(--muted)">এখনো কোনো পেমেন্ট একাউন্ট যুক্ত নেই। উপরের ফর্ম থেকে বিকাশ, নগদ, রকেট বা ব্যাংক একাউন্ট যোগ করুন।</p>'}
          </div>
        </div>
      `;
    } else if (adminTab === 'activities') {
      body = `
        <div class="stack-sm">
          <form id="adm-act-form" class="sub-card stack-xs">
            <strong style="font-size:13.5px">+ নতুন কার্যক্রম যোগ করুন</strong>
            <div class="field"><label class="label" for="aa-title">শিরোনাম *</label><input id="aa-title" class="input" required placeholder="যেমন: টঙ্গীতে শীতবস্ত্র বিতরণ" /></div>
            <div class="grid-1-sm2">
              <div class="field"><label class="label" for="aa-cat">ক্যাটাগরি</label><select id="aa-cat" class="select"><option>খাদ্য ও ত্রাণ</option><option>এতিম ও শিক্ষা</option><option>যাকাত</option><option>চিকিৎসা সেবা</option><option>মসজিদ ও ওয়াকফ</option><option>শীতবস্ত্র ও দুর্যোগ</option><option>সাধারণ দান</option></select></div>
              <div class="field"><label class="label" for="aa-goal">লক্ষ্যমাত্রা (৳) *</label><input id="aa-goal" class="input tabular" type="number" min="100" required value="100000" /></div>
            </div>
            <div class="grid-1-sm2">
              <div class="field"><label class="label" for="aa-loc">এলাকা</label><input id="aa-loc" class="input" value="টঙ্গী, গাজীপুর" /></div>
              <div class="field"><label class="label" for="aa-badge">ট্যাগ</label><select id="aa-badge" class="select"><option>চলমান</option><option>জরুরি</option><option>সাদাকাহ জারিয়া</option><option>শরীয়াহসম্মত</option></select></div>
            </div>
            <div class="field"><label class="label" for="aa-sum">সংক্ষিপ্ত বিবরণ *</label><textarea id="aa-sum" class="textarea" required placeholder="প্রকল্পটির উদ্দেশ্য লিখুন..."></textarea></div>
            <button type="submit" class="btn btn-primary btn-sm">কার্যক্রম যোগ করুন</button>
          </form>
          <div class="stack-xs">
            <strong style="font-size:13.5px">বর্তমান কার্যক্রম (${toBn(state.activities.length)})</strong>
            ${state.activities.map(a => `
              <div class="card row-between" style="padding:11px;flex-wrap:wrap">
                <div class="min-w-0"><div style="font-weight:700;font-size:13.5px">${esc(a.title)}</div><div style="font-size:12px;color:var(--muted)">${esc(a.category)} • লক্ষ্য ${formatBDT(a.goal)} • সংগৃহীত ${formatBDT(a.raised)}</div></div>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteActivity('${esc(a.id)}')">মুছুন</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (adminTab === 'info') {
      const t = state.trustInfo;
      body = `
        <form id="adm-info-form" class="stack-xs">
          <div class="grid-1-sm2">
            <div class="field"><label class="label" for="ti-en">ট্রাস্টের নাম (ইংরেজি)</label><input id="ti-en" class="input" value="${esc(t.nameEn)}" required /></div>
            <div class="field"><label class="label" for="ti-bn">ট্রাস্টের নাম (বাংলা)</label><input id="ti-bn" class="input" value="${esc(t.nameBn)}" required /></div>
          </div>
          <div class="field"><label class="label" for="ti-chair">চেয়ারম্যানের নাম</label><input id="ti-chair" class="input" value="${esc(t.chairman)}" required /></div>
          <div class="field"><label class="label" for="ti-addr">পূর্ণ ঠিকানা</label><textarea id="ti-addr" class="textarea" required>${esc(t.address)}</textarea></div>
          <div class="grid-1-sm2">
            <div class="field"><label class="label" for="ti-hotline">হটলাইন নম্বর</label><input id="ti-hotline" class="input" value="${esc(t.hotline)}" placeholder="+880 1XXX-XXXXXX" /></div>
            <div class="field"><label class="label" for="ti-email">ইমেইল</label><input id="ti-email" class="input" type="email" value="${esc(t.email)}" placeholder="info@..." /></div>
          </div>
          <div class="field"><label class="label" for="ti-hours">অফিস সময়</label><input id="ti-hours" class="input" value="${esc(t.hours)}" /></div>
          <div class="field"><label class="label" for="ti-about">ট্রাস্ট পরিচিতি</label><textarea id="ti-about" class="textarea">${esc(t.about)}</textarea></div>
          <div class="field"><label class="label" for="ti-pin">নতুন অ্যাডমিন PIN (খালি রাখলে আগেরটিই থাকবে)</label><input id="ti-pin" class="input tabular" type="password" inputmode="numeric" placeholder="নতুন ৪-৮ ডিজিটের PIN" /></div>
          <button type="submit" class="btn btn-primary btn-full" style="margin-top:4px">ট্রাস্টের তথ্য সংরক্ষণ করুন</button>
        </form>
      `;
    } else if (adminTab === 'people') {
      body = `
        <div class="stack-sm">
          <form id="adm-trustee-form" class="sub-card stack-xs">
            <strong style="font-size:13.5px">+ নতুন ট্রাস্টি / সদস্য যোগ করুন</strong>
            <div class="grid-1-sm2">
              <div class="field"><label class="label" for="tr-name">নাম *</label><input id="tr-name" class="input" required /></div>
              <div class="field"><label class="label" for="tr-role">পদবি *</label><input id="tr-role" class="input" required placeholder="যেমন: সাধারণ সম্পাদক" /></div>
            </div>
            <div class="field"><label class="label" for="tr-area">এলাকা</label><input id="tr-area" class="input" value="টঙ্গী, গাজীপুর" /></div>
            <button type="submit" class="btn btn-primary btn-sm">সদস্য যোগ করুন</button>
          </form>
          <div class="stack-xs">
            ${state.trustees.map(t => `
              <div class="card row-between" style="padding:10px">
                <div class="min-w-0"><strong>${esc(t.name)}</strong><div style="font-size:12px;color:var(--muted)">${esc(t.role)} • ${esc(t.area || '')}</div></div>
                <button type="button" class="btn btn-danger btn-sm" onclick="deleteTrustee('${esc(t.id)}')">মুছুন</button>
              </div>
            `).join('')}
          </div>
          <form id="adm-notice-form" class="sub-card stack-xs">
            <strong style="font-size:13.5px">+ নতুন ঘোষণা প্রকাশ করুন</strong>
            <div class="field"><label class="label" for="nt-tag">ট্যাগ</label><input id="nt-tag" class="input" value="জরুরি ঘোষণা" /></div>
            <div class="field"><label class="label" for="nt-text">ঘোষণার বিবরণ *</label><textarea id="nt-text" class="textarea" required placeholder="নতুন ঘোষণা লিখুন..."></textarea></div>
            <button type="submit" class="btn btn-teal btn-sm">ঘোষণা প্রকাশ করুন</button>
          </form>
        </div>
      `;
    } else if (adminTab === 'inbox') {
      body = `
        <div class="stack-sm">
          <div class="row-between">
            <strong style="font-size:13.5px">প্রাপ্ত দানসমূহ (${toBn(state.donations.length)})</strong>
            ${state.donations.length ? `<button type="button" class="btn btn-outline btn-sm" onclick="exportDonationsCSV()">CSV ডাউনলোড</button>` : ''}
          </div>
          ${state.donations.length ? `<div class="stack-xs">${state.donations.map(r => `
            <div class="card stack-xs" style="padding:11px">
              <div class="row-between" style="flex-wrap:wrap">
                <div><strong>${esc(r.donorName)}</strong> — <strong style="color:var(--brand)" class="tabular">${formatBDT(r.amount)}</strong></div>
                <span class="badge ${r.status === 'নিশ্চিত' ? 'badge-success' : 'badge-warning'}">${esc(r.status || 'সংরক্ষিত')}</span>
              </div>
              <div style="font-size:12px;color:var(--muted)">${esc(r.activityTitle)} • ${esc(r.type)} • ${esc(r.method)} • Ref: ${esc(r.txId)}</div>
              <div class="row-wrap">
                <button type="button" class="btn btn-success btn-sm" onclick="toggleDonationStatus('${esc(r.id)}')">${r.status === 'নিশ্চিত' ? 'পেন্ডিং করুন' : '✓ নিশ্চিত করুন'}</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openReceiptModal('${esc(r.id)}')">রসিদ দেখুন</button>
              </div>
            </div>
          `).join('')}</div>` : '<p style="font-size:12.5px;color:var(--muted)">এখনো কোনো দানের এন্ট্রি নেই।</p>'}

          <strong style="font-size:13.5px;padding-top:6px">স্বেচ্ছাসেবক ও যোগাযোগ আবেদন (${toBn(state.inquiries.length)})</strong>
          ${state.inquiries.length ? `<div class="stack-xs">${state.inquiries.map((q, i) => `
            <div class="card stack-xs" style="padding:11px">
              <div class="row-between"><strong>${esc(q.name)} (${esc(q.role)})</strong><span style="font-size:12px;color:var(--muted)">${esc(bnDate(q.date))}</span></div>
              <div style="font-size:12px"><a href="tel:${esc(q.phone)}">${esc(q.phone)}</a> • ${esc(q.area || '')}</div>
              <p style="font-size:12.5px;color:var(--muted)">${esc(q.msg)}</p>
              <button type="button" class="btn btn-danger btn-sm" style="align-self:flex-start" onclick="deleteInquiry(${i})">মুছুন</button>
            </div>
          `).join('')}</div>` : '<p style="font-size:12.5px;color:var(--muted)">কোনো আবেদন জমা হয়নি।</p>'}
        </div>
      `;
    } else if (adminTab === 'backup') {
      body = `
        <div class="stack-sm">
          <div class="sub-card stack-xs">
            <strong style="font-size:14px">ডেটা ব্যাকআপ ডাউনলোড (JSON)</strong>
            <p style="font-size:12.5px;color:var(--muted)">আপনার সব পেমেন্ট একাউন্ট, কার্যক্রম, ট্রাস্টি, ঘোষণা, প্রোফাইল ও দানের তথ্য একটি ফাইলে সংরক্ষণ করুন।</p>
            <button type="button" class="btn btn-primary btn-sm" style="align-self:flex-start" onclick="exportBackupJSON()">ব্যাকআপ ফাইল ডাউনলোড করুন</button>
          </div>
          <div class="sub-card stack-xs">
            <strong style="font-size:14px">ব্যাকআপ ফাইল রিস্টোর করুন</strong>
            <p style="font-size:12.5px;color:var(--muted)">অন্য Android বা iPhone থেকে নেওয়া ব্যাকআপ `.json` ফাইল নির্বাচন করে তথ্য ফিরিয়ে আনুন।</p>
            <input type="file" accept=".json,application/json" class="input" onchange="importBackupJSON(this)" />
          </div>
          <div class="sub-card stack-xs" style="border-color:color-mix(in srgb, var(--error) 40%, var(--border))">
            <strong style="font-size:14px;color:var(--error)">সতর্কতা: ডিফল্ট রিসেট</strong>
            <p style="font-size:12px;color:var(--muted)">সব লোকাল পরিবর্তন মুছে প্রাথমিক ডেমো অবস্থায় ফিরিয়ে আনবে।</p>
            <button type="button" class="btn btn-danger btn-sm" style="align-self:flex-start" onclick="resetAllData()">সব ডেটা রিসেট করুন</button>
          </div>
        </div>
      `;
    }

    openModal(`
      <div class="stack-sm">
        <div class="row-between">
          <div>
            <h2 style="font-size:18px;font-weight:700">অ্যাডমিন / পরিচালনা প্যানেল</h2>
            <p style="font-size:12px;color:var(--muted)">${esc(state.trustInfo.nameEn)}</p>
          </div>
          <div class="row">
            <button type="button" class="btn btn-outline btn-sm" onclick="lockAdminPanel()">লক করুন</button>
            <button type="button" class="icon-btn" onclick="closeModal()">✕</button>
          </div>
        </div>
        <div class="segmented" style="width:100%">
          ${[
            ['payments', 'পেমেন্ট একাউন্ট'],
            ['activities', 'কার্যক্রম'],
            ['info', 'ট্রাস্ট তথ্য'],
            ['people', 'ট্রাস্টি ও ঘোষণা'],
            ['inbox', 'দান ও আবেদন'],
            ['backup', 'ব্যাকআপ']
          ].map(([k, l]) => `<button type="button" class="seg-btn ${adminTab === k ? 'active' : ''}" onclick="switchAdminTab('${k}')">${l}</button>`).join('')}
        </div>
        <div>${body}</div>
      </div>
    `, true);

    wireAdminForms();
  }

  window.toggleBankFields = function () {
    const isBank = document.getElementById('ap-provider')?.value === 'Bank Transfer';
    document.getElementById('bank-extra-fields')?.classList.toggle('hidden', !isBank);
    const typeEl = document.getElementById('ap-type');
    if (typeEl && isBank && ['পার্সোনাল', 'মার্চেন্ট', 'এজেন্ট'].includes(typeEl.value)) {
      typeEl.value = 'চলতি হিসাব';
    }
  };
  window.editPayment = function (id) {
    const a = state.paymentAccounts.find(x => x.id === id);
    if (!a) return;
    document.getElementById('ap-id').value = a.id;
    document.getElementById('ap-provider').value = a.provider;
    window.toggleBankFields();
    document.getElementById('ap-type').value = a.accountType || 'পার্সোনাল';
    document.getElementById('ap-number').value = a.number;
    document.getElementById('ap-title').value = a.title || '';
    document.getElementById('ap-bank').value = a.bankName || '';
    document.getElementById('ap-branch').value = a.branch || '';
    document.getElementById('ap-routing').value = a.routing || '';
    document.getElementById('ap-note').value = a.note || '';
    document.getElementById('adm-pay-heading').textContent = 'পেমেন্ট একাউন্ট সম্পাদনা করুন';
    document.getElementById('ap-cancel-edit').classList.remove('hidden');
  };
  window.cancelEditPayment = function () { renderAdminModal(); };
  window.togglePaymentActive = function (id) {
    const a = state.paymentAccounts.find(x => x.id === id);
    if (!a) return;
    a.active = a.active === false;
    saveState(); renderCurrentView(); renderAdminModal();
  };
  window.deletePayment = function (id) {
    state.paymentAccounts = state.paymentAccounts.filter(x => x.id !== id);
    saveState(); renderCurrentView(); renderAdminModal(); toast('পেমেন্ট একাউন্ট মুছে ফেলা হয়েছে');
  };
  window.deleteActivity = function (id) {
    if (state.activities.length <= 1) { toast('কমপক্ষে ১টি কার্যক্রম থাকতে হবে', 'warning'); return; }
    state.activities = state.activities.filter(a => a.id !== id);
    saveState(); renderCurrentView(); renderAdminModal(); toast('কার্যক্রম মুছে ফেলা হয়েছে');
  };
  window.deleteTrustee = function (id) {
    state.trustees = state.trustees.filter(t => t.id !== id);
    saveState(); renderCurrentView(); renderAdminModal(); toast('সদস্য মুছে ফেলা হয়েছে');
  };
  window.toggleDonationStatus = function (id) {
    const r = state.donations.find(d => d.id === id);
    if (!r) return;
    r.status = r.status === 'নিশ্চিত' ? 'সংরক্ষিত' : 'নিশ্চিত';
    saveState(); renderAdminModal(); toast('অবস্থা আপডেট হয়েছে', 'success');
  };
  window.deleteInquiry = function (idx) {
    state.inquiries.splice(idx, 1);
    saveState(); renderAdminModal();
  };

  function wireAdminForms() {
    const pf = document.getElementById('adm-pay-form');
    if (pf) {
      pf.addEventListener('submit', e => {
        e.preventDefault();
        const editId = document.getElementById('ap-id').value;
        const obj = {
          id: editId || uid('pay'),
          provider: document.getElementById('ap-provider').value,
          accountType: document.getElementById('ap-type').value,
          number: document.getElementById('ap-number').value.trim(),
          title: document.getElementById('ap-title').value.trim() || state.trustInfo.nameEn,
          bankName: document.getElementById('ap-bank').value.trim(),
          branch: document.getElementById('ap-branch').value.trim(),
          routing: document.getElementById('ap-routing').value.trim(),
          note: document.getElementById('ap-note').value.trim(),
          active: true
        };
        if (editId) {
          const i = state.paymentAccounts.findIndex(x => x.id === editId);
          if (i >= 0) { obj.active = state.paymentAccounts[i].active; state.paymentAccounts[i] = obj; }
        } else {
          state.paymentAccounts.push(obj);
        }
        saveState(); renderCurrentView(); renderAdminModal();
        toast(editId ? 'একাউন্ট আপডেট হয়েছে!' : 'নতুন পেমেন্ট একাউন্ট যুক্ত হয়েছে!', 'success');
      });
    }

    const af = document.getElementById('adm-act-form');
    if (af) {
      af.addEventListener('submit', e => {
        e.preventDefault();
        const badge = document.getElementById('aa-badge').value;
        state.activities.unshift({
          id: uid('act'),
          title: document.getElementById('aa-title').value.trim(),
          category: document.getElementById('aa-cat').value,
          badge,
          badgeTone: badge === 'জরুরি' ? 'error' : badge === 'শরীয়াহসম্মত' ? 'warning' : 'success',
          location: document.getElementById('aa-loc').value.trim() || state.trustInfo.address,
          summary: document.getElementById('aa-sum').value.trim(),
          details: document.getElementById('aa-sum').value.trim(),
          goal: Math.max(100, Number(document.getElementById('aa-goal').value) || 100000),
          raised: 0, donors: 0, daysLeft: 30, beneficiaries: 'অসহায় পরিবার'
        });
        saveState(); renderCurrentView(); renderAdminModal();
        toast('নতুন কার্যক্রম যুক্ত হয়েছে!', 'success');
      });
    }

    const inf = document.getElementById('adm-info-form');
    if (inf) {
      inf.addEventListener('submit', e => {
        e.preventDefault();
        state.trustInfo.nameEn = document.getElementById('ti-en').value.trim() || state.trustInfo.nameEn;
        state.trustInfo.nameBn = document.getElementById('ti-bn').value.trim() || state.trustInfo.nameBn;
        state.trustInfo.chairman = document.getElementById('ti-chair').value.trim() || state.trustInfo.chairman;
        state.trustInfo.address = document.getElementById('ti-addr').value.trim() || state.trustInfo.address;
        state.trustInfo.hotline = document.getElementById('ti-hotline').value.trim();
        state.trustInfo.email = document.getElementById('ti-email').value.trim();
        state.trustInfo.hours = document.getElementById('ti-hours').value.trim();
        state.trustInfo.about = document.getElementById('ti-about').value.trim();
        const newPin = document.getElementById('ti-pin').value.trim();
        if (newPin && newPin.length >= 4) state.adminPin = newPin;
        saveState(); renderCurrentView(); renderAdminModal();
        toast('ট্রাস্টের তথ্য সংরক্ষিত হয়েছে!', 'success');
      });
    }

    const trf = document.getElementById('adm-trustee-form');
    if (trf) {
      trf.addEventListener('submit', e => {
        e.preventDefault();
        state.trustees.push({
          id: uid('tr'),
          name: document.getElementById('tr-name').value.trim(),
          role: document.getElementById('tr-role').value.trim(),
          area: document.getElementById('tr-area').value.trim()
        });
        saveState(); renderCurrentView(); renderAdminModal();
        toast('নতুন সদস্য যুক্ত হয়েছে!', 'success');
      });
    }

    const ntf = document.getElementById('adm-notice-form');
    if (ntf) {
      ntf.addEventListener('submit', e => {
        e.preventDefault();
        state.updates.unshift({
          id: uid('nt'), date: bnDate(),
          tag: document.getElementById('nt-tag').value.trim() || 'ঘোষণা',
          text: document.getElementById('nt-text').value.trim()
        });
        saveState(); renderCurrentView(); renderAdminModal();
        toast('ঘোষণা প্রকাশিত হয়েছে!', 'success');
      });
    }
  }

  // ---------- Backup / Export ----------
  window.exportBackupJSON = function () {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'samrat-trust-backup-' + todayKey() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('ব্যাকআপ ফাইল ডাউনলোড হয়েছে', 'success');
  };
  window.importBackupJSON = function (input) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.trustInfo) throw new Error('invalid');
        state = Object.assign(defaultState(), parsed);
        saveState(); renderCurrentView(); renderAdminModal();
        toast('ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!', 'success');
      } catch (e) {
        toast('সঠিক ব্যাকআপ JSON ফাইল নির্বাচন করুন', 'error');
      }
    };
    reader.readAsText(file);
  };
  window.exportDonationsCSV = function () {
    const head = 'ReceiptID,Date,Donor,Phone,Activity,Type,Amount,Method,TxID,Status\n';
    const rows = state.donations.map(r => [r.id, r.date, r.donorName, r.donorPhone || '', r.activityTitle, r.type, r.amount, r.method, r.txId, r.status || ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + head + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'samrat-trust-donations-' + todayKey() + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('CSV ফাইল ডাউনলোড হয়েছে', 'success');
  };
  window.resetAllData = function () {
    state = defaultState();
    saveState();
    renderCurrentView();
    renderAdminModal();
    toast('সব ডেটা প্রাথমিক অবস্থায় রিসেট হয়েছে', 'warning');
  };

  window.copyText = copyText;
  window.shareOrCopy = shareOrCopy;

  // ---------- Render Dispatcher ----------
  function renderCurrentView() {
    renderHeader();
    if (currentView === 'home') renderHomeView();
    else if (currentView === 'activities') renderActivitiesView();
    else if (currentView === 'amal') renderAmalView();
    else if (currentView === 'profile') renderProfileView();
    else if (currentView === 'about') renderAboutView();
  }

  // ---------- Boot ----------
  function boot() {
    initTheme();
    document.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => navigate(btn.getAttribute('data-nav'))));
    document.querySelectorAll('[data-amal-tab]').forEach(btn => btn.addEventListener('click', () => setAmalTab(btn.getAttribute('data-amal-tab'))));
    document.getElementById('modal-backdrop').addEventListener('click', closeModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('modal-root').classList.contains('hidden')) closeModal(); });

    const sInput = document.getElementById('act-search');
    if (sInput) sInput.addEventListener('input', e => { actQuery = e.target.value; renderActivitiesListOnly(); });
    const lbSel = document.getElementById('lb-filter');
    if (lbSel) lbSel.addEventListener('change', e => { lbFilter = e.target.value; renderAmalView(); });

    const volForm = document.getElementById('vol-form');
    if (volForm) {
      volForm.addEventListener('submit', e => {
        e.preventDefault();
        state.inquiries.unshift({
          name: document.getElementById('vol-name').value.trim(),
          phone: document.getElementById('vol-phone').value.trim(),
          area: document.getElementById('vol-area').value.trim(),
          role: document.getElementById('vol-role').value,
          msg: document.getElementById('vol-msg').value.trim(),
          date: new Date().toISOString()
        });
        saveState();
        volForm.reset();
        toast('ধন্যবাদ! আপনার আবেদন অ্যাডমিন ইনবক্সে সংরক্ষিত হয়েছে।', 'success');
      });
    }

    // Handle hash deep links from Android manifest shortcuts
    const hash = location.hash.replace('#', '');
    if (['home', 'activities', 'amal', 'about', 'profile'].includes(hash)) {
      navigate(hash);
    } else if (hash === 'zakat') {
      navigate('home');
      setTimeout(() => openZakatCalculator(), 200);
    } else {
      navigate('home');
    }

    // Register Service Worker for offline PWA (skip inside artifact iframe)
    if (!IS_ARTIFACT && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
