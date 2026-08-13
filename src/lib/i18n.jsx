import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'medalt.lang';

export const translations = {
  en: {
    brand_tagline: 'Medicine Alternative Finder',
    nav_about: 'How it works',
    login: 'Log in',
    signup: 'Sign up',
    logout: 'Log out',
    hero_title: 'Find smarter alternatives to your medicines',
    hero_subtitle: 'Search any medicine and discover local alternatives that share the same active ingredient — with Egyptian market prices.',
    search_placeholder: 'Search a medicine or active ingredient…',
    search_button: 'Search',
    searching: 'Searching the medicine database…',
    empty_title: 'No matches yet.',
    empty_hint: 'Try searching for Paracetamol, Diclofenac, Amoxicillin…',
    not_found: 'No local match for “{query}”',
    ai_looking: 'Checking the wider medical knowledge base for Egyptian alternatives…',
    ai_failed: 'We couldn’t look up alternatives right now. Please try again.',
    ai_not_found: 'We couldn’t identify that medicine. Check the spelling and try again.',
    active_ingredient: 'Active ingredient',
    alternatives: 'Cheaper / equivalent alternatives',
    price: 'Price (EGP)',
    manufacturer: 'Manufacturer',
    form: 'Form',
    strength: 'Strength',
    prescription: 'Prescription',
    rx_required: 'Prescription required',
    otc: 'Over-the-counter',
    no_alternatives: 'No listed alternatives yet.',
    ai_results: 'AI-suggested alternatives — verify with your pharmacist',
    searched_label: 'You searched for',
    how_title: 'How MedAlt works',
    how_1_title: 'Search',
    how_1_text: 'Type a brand name or active ingredient you already know.',
    how_2_title: 'Match',
    how_2_text: 'We identify the active ingredient behind the brand.',
    how_3_title: 'Compare',
    how_3_text: 'See equivalent local alternatives with Egyptian market prices.',
    ad_label: 'Advertisement',
    disclaimer: 'MedAlt provides general information only and is not a substitute for professional medical advice. Always consult a pharmacist or doctor.',
    rights: 'All rights reserved.',
    theme_light: 'Light',
    theme_dark: 'Dark',
    lang_label: 'Language',
    account: 'Account',
    doctor_nav: 'Doctor AI',
    doctor_title: 'MedAlt Doctor',
    doctor_tagline: 'Your AI health assistant — ask about your symptoms',
    doctor_placeholder: 'Describe your symptoms… e.g. I have a headache, what should I take?',
    doctor_send: 'Ask',
    doctor_greeting: "Hello! I'm MedAlt Doctor. Tell me what's bothering you and I'll suggest what might help. This is general guidance — not a medical diagnosis.",
    doctor_disclaimer: '⚠️ This is general information, not a substitute for professional medical advice. Please consult a real doctor or pharmacist.',
    order_sim: 'Order now',
    order_confirmed: 'Order placed',
    order_id: 'Order ID',
    order_eta: 'Estimated delivery',
    order_close: 'Close',
    order_sim_note: 'This is a product demo — no real order is placed and no payment is processed.',
    doctor_thinking: 'MedAlt Doctor is thinking…',
    doctor_error: 'Something went wrong. Please try again.',
    did_you_mean: 'Did you mean “{to}”? Showing results for it.',
    cart_title: 'Cart',
    order_signin_required: 'You must sign in to place an order.',
    cart_empty: 'Your cart is empty.',
    cart_remove: 'Remove',
    cart_total: 'Total'
  },
  ar: {
    brand_tagline: 'باحث البدائل الدوائية',
    nav_about: 'كيف يعمل',
    login: 'تسجيل الدخول',
    signup: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    hero_title: 'اعثر على بدائل أذكى لأدويتك',
    hero_subtitle: 'ابحث عن أي دواء واكتشف البدائل المحلية التي تحتوي على نفس المادة الفعالة — بأسعار السوق المصري.',
    search_placeholder: 'ابحث عن دواء أو مادة فعالة…',
    search_button: 'بحث',
    searching: 'جارٍ البحث في قاعدة بيانات الأدوية…',
    empty_title: 'لا توجد نتائج بعد.',
    empty_hint: 'جرّب البحث عن باراسيتامول، ديكلوفيناك، أموكسيسيلين…',
    not_found: 'لا يوجد تطابق محلي لـ «{query}»',
    ai_looking: 'جارٍ البحث في قاعدة المعرفة الطبية عن البدائل المصرية…',
    ai_failed: 'تعذّر البحث عن البدائل حالياً. حاول مرة أخرى.',
    ai_not_found: 'تعذّر التعرف على هذا الدواء. تحقق من الاسم وحاول مجدداً.',
    active_ingredient: 'المادة الفعالة',
    alternatives: 'بدائل أرخص / مكافئة',
    price: 'السعر (جنيه)',
    manufacturer: 'الشركة المصنّعة',
    form: 'الشكل الدوائي',
    strength: 'التركيز',
    prescription: 'الوصف الطبي',
    rx_required: 'يتطلب وصفة طبية',
    otc: 'بدون وصفة',
    no_alternatives: 'لا توجد بدائل مدرجة بعد.',
    ai_results: 'بدائل مقترحة بالذكاء الاصطناعي — يُرجى التأكد مع الصيدلي',
    searched_label: 'بحثت عن',
    how_title: 'كيف يعمل MedAlt',
    how_1_title: 'ابحث',
    how_1_text: 'اكتب اسم الدواء التجاري أو المادة الفعالة.',
    how_2_title: 'طابِق',
    how_2_text: 'نحدد المادة الفعالة وراء الاسم التجاري.',
    how_3_title: 'قارِن',
    how_3_text: 'شاهد البدائل المحلية المكافئة بأسعار السوق المصري.',
    ad_label: 'إعلان',
    disclaimer: 'يقدّم MedAlt معلومات عامة فقط ولا يُغني عن الاستشارة الطبية المهنية. استشر الصيدلي أو الطبيب دائماً.',
    rights: 'جميع الحقوق محفوظة.',
    theme_light: 'فاتح',
    theme_dark: 'داكن',
    lang_label: 'اللغة',
    account: 'الحساب',
    doctor_nav: 'طبيب ذكي',
    doctor_title: 'MedAlt Doctor',
    doctor_tagline: 'مساعدك الصحي بالذكاء الاصطناعي — اسأل عن أعراضك',
    doctor_placeholder: 'صف أعراضك… مثال: عندي صداع، ماذا آخذ؟',
    doctor_send: 'اسأل',
    doctor_greeting: 'مرحباً! أنا MedAlt Doctor. أخبرني بما يزعجك وسأقترح ما قد يساعد. هذه إرشادات عامة وليست تشخيصاً طبياً.',
    doctor_disclaimer: '⚠️ هذه معلومات عامة ولا تُغني عن الاستشارة الطبية المهنية. يُرجى استشار طبيب أو صيدلي حقيقي.',
    order_sim: 'اطلب الآن',
    order_confirmed: 'تم تقديم الطلب',
    order_id: 'رقم الطلب',
    order_eta: 'التوصيل المتوقع',
    order_close: 'إغلاق',
    order_sim_note: 'هذا عرض تجريبي للمنتج — لا يتم تقديم طلب حقيقي ولا تتم معالجة أي دفع.',
    doctor_thinking: 'MedAlt Doctor يفكر…',
    doctor_error: 'حدث خطأ. حاول مرة أخرى.',
    did_you_mean: 'هل تقصد «{to}»؟ يتم عرض نتائجه.',
    cart_title: 'السلة',
    order_signin_required: 'يجب تسجيل الدخول لإتمام الطلب.',
    cart_empty: 'سلتك فارغة.',
    cart_remove: 'إزالة',
    cart_total: 'الإجمالي'
  }
};

const I18nContext = createContext();

export const I18nProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
  });

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      let str = translations[lang][key] || translations.en[key] || key;
      if (vars) {
        Object.keys(vars).forEach((k) => {
          str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
        });
      }
      return str;
    },
    [lang]
  );

  const toggleLang = useCallback(() => setLang((l) => (l === 'en' ? 'ar' : 'en')), []);

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t, isRTL: lang === 'ar' }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};
