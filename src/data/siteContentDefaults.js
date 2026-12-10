import { trustDefaults, extraPolicies, additionalPages } from './searchReadiness.js'
const contentDefaults = {
  aboutContent: {
    foundedYear: '2018',
    introduction: {
      en: 'From a single shop in Minchinabad to a name farmers across Punjab trust — our story is written in healthier crops and better harvests.',
      ur: 'منچن آباد کی ایک دکان سے پنجاب کے کسانوں کے اعتماد تک، ہماری پہچان فصلوں کی بہتر دیکھ بھال ہے۔',
    },
    mission: {
      en: "To put genuine, high-performing agricultural inputs and honest expert advice within every farmer's reach — so that a season's hard work returns a harvest worth celebrating.",
      ur: 'ہر کسان تک اصل اور مؤثر زرعی مصنوعات اور ماہرین کا دیانت دارانہ مشورہ پہنچانا تاکہ موسم بھر کی محنت بھرپور پیداوار میں بدل سکے۔',
    },
    vision: {
      en: 'To be the name farmers across Bahawalnagar trust first — known for products you can rely on, advice you can act on, and a team that treats your field like its own.',
      ur: 'بہاول نگر کے کسانوں کی پہلی ترجیح بننا؛ قابل اعتماد مصنوعات، قابل عمل مشورے اور ایسی ٹیم کے ذریعے جو آپ کے کھیت کو اپنا سمجھے۔',
    },
    values: {
      en: 'Integrity, Customer Focus, Excellence, Sustainability, and Community Development guide every decision we make — season after season.',
      ur: 'دیانت داری، کسانوں کی ضروریات، بہترین معیار، پائیدار زراعت اور مقامی ترقی ہر موسم میں ہمارے فیصلوں کی بنیاد ہیں۔',
    },
    footerDescription: {
      en: 'Agricultural products and crop-care support. Contact our team for current prices, availability and advice.',
      ur: 'زرعی مصنوعات اور فصل کی دیکھ بھال کے لیے رہنمائی۔ موجودہ قیمتوں، دستیابی اور مشورے کے لیے ہماری ٹیم سے رابطہ کریں۔',
    },
    coreValues: [
      {
        title: {
          en: 'Integrity',
          ur: 'دیانت داری',
        },
        description: {
          en: 'Only genuine, batch-tracked products — original invoice every time, no compromises, no counterfeits.',
          ur: 'صرف اصل مصنوعات، ہر کھیپ کا ریکارڈ اور ہر خریداری پر اصل رسید۔',
        },
      },
      {
        title: {
          en: 'Customer First',
          ur: 'گاہک کی ترجیح',
        },
        description: {
          en: 'From the first question to the final harvest, your success is the measure we hold ourselves to.',
          ur: 'پہلے سوال سے فصل کی کٹائی تک، آپ کی کامیابی ہی ہماری خدمت کا معیار ہے۔',
        },
      },
      {
        title: {
          en: 'Sustainability',
          ur: 'پائیدار زراعت',
        },
        description: {
          en: 'Right product, right dose, right time — advice that protects your soil for the seasons ahead.',
          ur: 'درست مصنوعہ، درست مقدار اور درست وقت؛ ایسا مشورہ جو آئندہ فصلوں کے لیے بھی زمین کی حفاظت کرے۔',
        },
      },
      {
        title: {
          en: 'Excellence',
          ur: 'بہترین معیار',
        },
        description: {
          en: 'Sharper recommendations, better stock, faster service — we raise our own bar every season.',
          ur: 'زیادہ مؤثر مشورے، بہتر مصنوعات اور تیز خدمت؛ ہم ہر موسم میں اپنا معیار بہتر کرتے ہیں۔',
        },
      },
    ],
  },
  pageImages: {
    about: {
      src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    products: {
      src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    services: {
      src: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    brands: {
      src: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    media: {
      src: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    contact: {
      src: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    faq: {
      src: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    privacy: {
      src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    terms: {
      src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Agricultural fields',
        ur: 'زرعی کھیت',
      },
    },
    mission: {
      src: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=1600&q=80',
      alt: {
        en: 'Our shop and field work',
        ur: 'ہماری دکان اور کھیت کا کام',
      },
    },
  },
  pageContent: {
    '/': {
      heading: {
        en: 'Agricultural Products',
        ur: 'زرعی مصنوعات',
      },
      intro: {
        en: 'Find agricultural products and crop-care support at {{businessName}}. Contact our team for current prices and availability.',
        ur: '{{businessName}} پر زرعی مصنوعات اور فصل کی دیکھ بھال کے لیے رہنمائی حاصل کریں۔ موجودہ قیمتوں اور دستیابی کے لیے رابطہ کریں۔',
      },
    },
    '/about': {
      heading: {
        en: 'About {{businessName}}',
        ur: '{{businessName}} کے بارے میں',
      },
      intro: {
        en: 'Learn about our shop, our team and the support we provide to farmers.',
        ur: 'ہماری دکان، ٹیم اور کسانوں کے لیے خدمات کے بارے میں جانیں۔',
      },
    },
    '/products': {
      heading: {
        en: 'Agricultural Products',
        ur: 'زرعی مصنوعات',
      },
      intro: {
        en: 'Explore products, compare pack sizes and ask our team about availability.',
        ur: 'مصنوعات دیکھیں، پیک کے سائز کا موازنہ کریں اور دستیابی کے بارے میں پوچھیں۔',
      },
    },
    '/services': {
      heading: {
        en: 'Agricultural Services',
        ur: 'زرعی خدمات',
      },
      intro: {
        en: 'Ask our team about crop consultation, spraying, soil testing and equipment support.',
        ur: 'فصل کی مشاورت، سپرے، مٹی کے تجزیے اور آلات کی مدد کے لیے ہماری ٹیم سے پوچھیں۔',
      },
    },
    '/brands': {
      heading: {
        en: 'Agricultural Brands',
        ur: 'زرعی برانڈز',
      },
      intro: {
        en: 'Explore our available agricultural brands and their products.',
        ur: 'دستیاب زرعی برانڈز اور ان کی مصنوعات دیکھیں۔',
      },
    },
    '/media': {
      heading: {
        en: 'Shop and Field Photos & Videos',
        ur: 'دکان اور کھیت کی تصاویر اور ویڈیوز',
      },
      intro: {
        en: 'Photos and videos from our shop, products and field work.',
        ur: 'ہماری دکان، مصنوعات اور کھیت میں کام کی تصاویر اور ویڈیوز۔',
      },
    },
    '/faq': {
      heading: {
        en: 'Frequently Asked Questions',
        ur: 'عام سوالات',
      },
      intro: {
        en: 'Browse common questions and answers using the search and category filters.',
        ur: 'تلاش اور زمرہ فلٹرز کے ذریعے عام سوالات اور جوابات دیکھیں۔',
      },
    },
    '/contact': {
      heading: {
        en: 'Contact {{businessName}}',
        ur: '{{businessName}} سے رابطہ',
      },
      intro: {
        en: 'Contact our team for product enquiries, opening hours and directions.',
        ur: 'مصنوعات، اوقات کار اور راستے کے لیے ہماری ٹیم سے رابطہ کریں۔',
      },
    },
    '/privacy-policy': {
      heading: {
        en: 'Privacy Policy',
        ur: 'رازداری کی پالیسی',
      },
      intro: {
        en: 'Read how we collect, use and protect information provided through this website.',
        ur: 'جانیں کہ ہم اس ویب سائٹ پر فراہم کردہ معلومات کیسے جمع، استعمال اور محفوظ کرتے ہیں۔',
      },
    },
    '/terms-and-conditions': {
      heading: {
        en: 'Terms and Conditions',
        ur: 'شرائط و ضوابط',
      },
      intro: {
        en: 'Read the terms for using our website and requesting products and services.',
        ur: 'ویب سائٹ کے استعمال اور مصنوعات و خدمات کی درخواست کی شرائط پڑھیں۔',
      },
    },
  },
  seoPages: {
    '/': {
      title: {
        en: 'Pesticide & Fertilizer Shop in Minchinabad | Bismillah Spray Center',
        ur: '\u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a \u0627\u0648\u0631 \u06a9\u06be\u0627\u062f \u06a9\u06cc \u062f\u06a9\u0627\u0646 | \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631',
      },
      description: {
        en: 'Bismillah Spray Center \u2013 pesticide shop, fertilizer dealer and seed supplier in Minchinabad, Bahawalnagar. Genuine agricultural products for wheat, cotton and rice farmers in Punjab, Pakistan.',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u2013 \u06af\u0646\u062f\u0645\u060c \u06a9\u067e\u0627\u0633 \u0627\u0648\u0631 \u0686\u0627\u0648\u0644 \u06a9\u06d2 \u06a9\u0633\u0627\u0646\u0648\u06ba \u06a9\u06d2 \u0644\u06cc\u06d2 \u0627\u0635\u0644 \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a\u060c \u06a9\u06be\u0627\u062f \u0627\u0648\u0631 \u0628\u06cc\u062c\u06d4',
      },
      image: '',
    },
    '/about': {
      title: {
        en: 'About Bismillah Spray Center \u2013 Agricultural Shop in Minchinabad',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u06a9\u06d2 \u0628\u0627\u0631\u06d2 \u0645\u06cc\u06ba \u2013 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u0632\u0631\u0639\u06cc \u062f\u06a9\u0627\u0646',
      },
      description: {
        en: 'Learn about Bismillah Spray Center \u2013 your trusted pesticide dealer and fertilizer supplier in Minchinabad and Bahawalnagar, Punjab, Pakistan.',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u06a9\u06d2 \u0628\u0627\u0631\u06d2 \u0645\u06cc\u06ba \u062c\u0627\u0646\u06cc\u06ba \u2013 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0627\u0648\u0631 \u0628\u06c1\u0627\u0648\u0644 \u0646\u06af\u0631 \u0645\u06cc\u06ba \u0622\u067e \u06a9\u0627 \u0642\u0627\u0628\u0644 \u0627\u0639\u062a\u0645\u0627\u062f \u0632\u0631\u0639\u06cc \u0645\u0635\u0646\u0648\u0639\u0627\u062a \u0641\u0631\u0627\u06c1\u0645 \u06a9\u0646\u0646\u062f\u06c1\u06d4',
      },
      image: '',
    },
    '/products': {
      title: {
        en: 'Agricultural Products \u2013 Pesticides, Fertilizers & Seeds | Bismillah Spray Center',
        ur: '\u0632\u0631\u0639\u06cc \u0645\u0635\u0646\u0648\u0639\u0627\u062a \u2013 \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a\u060c \u06a9\u06be\u0627\u062f \u0627\u0648\u0631 \u0628\u06cc\u062c | \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631',
      },
      description: {
        en: 'Browse pesticides, insecticides, herbicides, fungicides, fertilizers and seeds at Bismillah Spray Center Minchinabad. Request current prices and availability.',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a\u060c \u062c\u0691\u06cc \u0628\u0648\u0679\u06cc \u0645\u0627\u0631\u060c \u067e\u06be\u067e\u06be\u0648\u0646\u062f\u06cc \u06a9\u0634\u060c \u06a9\u06be\u0627\u062f \u0627\u0648\u0631 \u0628\u06cc\u062c \u062f\u06cc\u06a9\u06be\u06cc\u06ba\u06d4',
      },
      image: '',
    },
    '/services': {
      title: {
        en: 'Agricultural Services in Minchinabad \u2013 Crop Consultation & Spraying | Bismillah Spray Center',
        ur: '\u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u0632\u0631\u0639\u06cc \u062e\u062f\u0645\u0627\u062a \u2013 \u0641\u0635\u0644 \u0645\u0634\u0627\u0648\u0631\u062a \u0627\u0648\u0631 \u0633\u067e\u0631\u06d2 | \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631',
      },
      description: {
        en: 'Crop consultation, spraying services, soil testing and equipment support at Bismillah Spray Center in Minchinabad, Bahawalnagar district, Punjab.',
        ur: '\u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u0641\u0635\u0644 \u0645\u0634\u0627\u0648\u0631\u062a\u060c \u0633\u067e\u0631\u06d2\u060c \u0645\u0679\u06cc \u06a9\u0627 \u062a\u062c\u0632\u06cc\u06c1 \u0627\u0648\u0631 \u0622\u0644\u0627\u062a \u06a9\u06cc \u0645\u062f\u062f\u06d4',
      },
      image: '',
    },
    '/brands': {
      title: {
        en: 'Agricultural Brands \u2013 Pesticide & Fertilizer Dealers in Minchinabad | Bismillah Spray Center',
        ur: '\u0632\u0631\u0639\u06cc \u0628\u0631\u0627\u0646\u0688\u0632 \u2013 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a \u0627\u0648\u0631 \u06a9\u06be\u0627\u062f \u06a9\u06d2 \u0688\u06cc\u0644\u0631',
      },
      description: {
        en: 'Authorized dealer for leading agricultural brands in Minchinabad. Browse pesticide, fertilizer and seed brands available at Bismillah Spray Center.',
        ur: '\u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u0645\u0639\u0631\u0648\u0641 \u0632\u0631\u0639\u06cc \u0628\u0631\u0627\u0646\u0688\u0632 \u06a9\u06d2 \u0645\u062c\u0627\u0632 \u0688\u06cc\u0644\u0631\u06d4',
      },
      image: '',
    },
    '/media': {
      title: {
        en: 'Shop Photos & Field Videos \u2013 Bismillah Spray Center Minchinabad',
        ur: '\u062f\u06a9\u0627\u0646 \u06a9\u06cc \u062a\u0635\u0627\u0648\u06cc\u0631 \u0627\u0648\u0631 \u06a9\u06be\u06cc\u062a \u06a9\u06cc \u0648\u06cc\u0688\u06cc\u0648\u0632 \u2013 \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f',
      },
      description: {
        en: 'Photos and videos from Bismillah Spray Center Minchinabad \u2013 our shop, agricultural products and field work across Bahawalnagar district.',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u06a9\u06cc \u062f\u06a9\u0627\u0646\u060c \u0645\u0635\u0646\u0648\u0639\u0627\u062a \u0627\u0648\u0631 \u06a9\u06be\u06cc\u062a \u06a9\u06d2 \u06a9\u0627\u0645 \u06a9\u06cc \u062a\u0635\u0627\u0648\u06cc\u0631 \u0627\u0648\u0631 \u0648\u06cc\u0688\u06cc\u0648\u0632\u06d4',
      },
      image: '',
    },
    '/faq': {
      title: {
        en: 'FAQs \u2013 Pesticides, Fertilizers & Crop Care | Bismillah Spray Center Minchinabad',
        ur: '\u0639\u0627\u0645 \u0633\u0648\u0627\u0644\u0627\u062a \u2013 \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a\u060c \u06a9\u06be\u0627\u062f \u0627\u0648\u0631 \u0641\u0635\u0644 \u06a9\u06cc \u062f\u06cc\u06a9\u06be \u0628\u06be\u0627\u0644 | \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631',
      },
      description: {
        en: 'Answers to common questions about pesticides, fertilizers, seeds, crop protection, ordering and delivery at Bismillah Spray Center Minchinabad.',
        ur: '\u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a\u060c \u06a9\u06be\u0627\u062f\u060c \u0628\u06cc\u062c\u060c \u0641\u0635\u0644 \u06a9\u06cc \u062d\u0641\u0627\u0638\u062a \u0627\u0648\u0631 \u0622\u0631\u0688\u0631 \u06a9\u06d2 \u0628\u0627\u0631\u06d2 \u0645\u06cc\u06ba \u0639\u0627\u0645 \u0633\u0648\u0627\u0644\u0627\u062a \u06a9\u06d2 \u062c\u0648\u0627\u0628\u0627\u062a\u06d4',
      },
      image: '',
    },
    '/contact': {
      title: {
        en: 'Contact Bismillah Spray Center \u2013 Pesticide Shop in Minchinabad',
        ur: '\u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0633\u06d2 \u0631\u0627\u0628\u0637\u06c1 \u2013 \u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u06a9\u06cc\u0691\u06d2 \u0645\u0627\u0631 \u0627\u062f\u0648\u06cc\u0627\u062a \u06a9\u06cc \u062f\u06a9\u0627\u0646',
      },
      description: {
        en: 'Contact Bismillah Spray Center in Minchinabad for pesticide prices, fertilizer availability, crop advice and directions. WhatsApp, phone and map.',
        ur: '\u0645\u0646\u0686\u0646 \u0622\u0628\u0627\u062f \u0645\u06cc\u06ba \u0628\u0633\u0645 \u0627\u0644\u0644\u06c1 \u0633\u067e\u0631\u06d2 \u0633\u06cc\u0646\u0679\u0631 \u0633\u06d2 \u0631\u0627\u0628\u0637\u06c1 \u06a9\u0631\u06cc\u06ba \u2013 \u0642\u06cc\u0645\u062a\u06cc\u06ba\u060c \u062f\u0633\u062a\u06cc\u0627\u0628\u06cc\u060c \u0641\u0635\u0644 \u0645\u0634\u0627\u0648\u0631\u062a \u0627\u0648\u0631 \u0631\u0627\u0633\u062a\u06c1\u06d4',
      },
      image: '',
    },
    '/privacy-policy': {
      title: { en: 'Privacy Policy \u2013 Bismillah Spray Center', ur: '' },
      description: { en: 'Read how Bismillah Spray Center collects, uses and protects information provided through this website.', ur: '' },
      image: '',
    },
    '/terms-and-conditions': {
      title: { en: 'Terms and Conditions \u2013 Bismillah Spray Center', ur: '' },
      description: { en: 'Read the terms for using the Bismillah Spray Center website and requesting products and services.', ur: '' },
      image: '',
    },
  },
  homepageSections: [
    {
      id: 'hero',
      enabled: true,
    },
    {
      id: 'categories',
      enabled: true,
    },
    {
      id: 'crops',
      enabled: true,
    },
    {
      id: 'products',
      enabled: true,
    },
    {
      id: 'enquiry',
      enabled: true,
    },
    {
      id: 'services',
      enabled: true,
    },
    {
      id: 'ordering',
      enabled: true,
    },
    {
      id: 'hours',
      enabled: true,
    },
    {
      id: 'testimonials',
      enabled: true,
    },
  ],
  policies: {
    privacy: {
      sections: [
        {
          title: {
            en: '1. Introduction',
            ur: '۱۔ تعارف',
          },
          body: {
            en: '{{businessName}}("we", "our", or "us") operates the website and provides agricultural products and services. This Privacy Policy explains how we collect, use, and protect your personal information when you visit our website or use our services.',
            ur: '{{businessName}}(اس پالیسی میں «ہم» یا «ہمارا») یہ ویب سائٹ چلاتا ہے اور زرعی مصنوعات اور خدمات فراہم کرتا ہے۔ یہ پالیسی بتاتی ہے کہ ویب سائٹ یا خدمات استعمال کرتے وقت آپ کی ذاتی معلومات کیسے جمع، استعمال اور محفوظ کی جاتی ہیں۔',
          },
        },
        {
          title: {
            en: '2. Information We Collect',
            ur: '۲۔ جمع کی جانے والی معلومات',
          },
          body: {
            en: 'We may collect the following types of information:\n\n- Personal identification information (Name, email address, phone number)\n- Contact form submissions and service requests\n- Usage data and analytics\n- Communications you send to us',
            ur: 'ہم درج ذیل معلومات جمع کرسکتے ہیں:\n\n- ذاتی شناختی معلومات (نام، ای میل، فون نمبر)\n- رابطہ فارم کے پیغامات اور خدمات کی درخواستیں\n- ویب سائٹ کے استعمال کے اعداد و شمار اور تجزیات\n- آپ کی جانب سے بھیجے گئے پیغامات',
          },
        },
        {
          title: {
            en: '3. How We Use Your Information',
            ur: '۳۔ آپ کی معلومات کا استعمال',
          },
          body: {
            en: 'We use the collected information for:\n\n- Processing your inquiries and requests\n- Providing customer support\n- Improving our website and services\n- Sending relevant updates (with your consent)\n- Complying with legal obligations',
            ur: 'جمع کردہ معلومات ان مقاصد کے لیے استعمال ہوتی ہیں:\n\n- آپ کے سوالات اور درخواستوں پر کارروائی\n- گاہکوں کی مدد\n- ویب سائٹ اور خدمات میں بہتری\n- آپ کی رضامندی سے متعلقہ تازہ معلومات بھیجنا\n- قانونی ذمہ داریوں کی تعمیل',
          },
        },
        {
          title: {
            en: '4. Data Protection',
            ur: '۴۔ معلومات کا تحفظ',
          },
          body: {
            en: 'We implement appropriate security measures to protect your personal information against unauthorized access, disclosure, alteration, or destruction. However, please note that no method of transmission over the Internet is 100% secure.',
            ur: 'آپ کی ذاتی معلومات کو غیر مجاز رسائی، افشا، تبدیلی یا ضائع ہونے سے بچانے کے لیے مناسب حفاظتی اقدامات کیے جاتے ہیں۔ تاہم انٹرنیٹ پر معلومات کی ترسیل کا کوئی طریقہ مکمل طور پر محفوظ نہیں۔',
          },
        },
        {
          title: {
            en: '5. Cookies',
            ur: '۵۔ کوکیز',
          },
          body: {
            en: 'Our website may use cookies to enhance your experience. You can choose to set your browser to refuse cookies.',
            ur: 'ویب سائٹ آپ کا تجربہ بہتر بنانے کے لیے کوکیز استعمال کرسکتی ہے۔ آپ اپنے براؤزر کی ترتیبات میں کوکیز کو مسترد کرسکتے ہیں۔',
          },
        },
        {
          title: {
            en: '6. Third-Party Services',
            ur: '۶۔ بیرونی خدمات',
          },
          body: {
            en: 'We may use third-party services such as analytics and social media platforms. These services have their own privacy policies.',
            ur: 'ہم تجزیاتی سہولتوں اور سوشل میڈیا جیسے بیرونی اداروں کی خدمات استعمال کرسکتے ہیں۔ ان کی اپنی رازداری کی پالیسیاں ہوتی ہیں۔',
          },
        },
        {
          title: {
            en: '7. Your Rights',
            ur: '۷۔ آپ کے حقوق',
          },
          body: {
            en: 'You have the right to:\n\n- Access your personal information\n- Request correction of your data\n- Request deletion of your data\n- Object to processing',
            ur: 'آپ کو درج ذیل حقوق حاصل ہیں:\n\n- اپنی ذاتی معلومات تک رسائی\n- اپنی معلومات کی درستی کی درخواست\n- اپنی معلومات حذف کرنے کی درخواست\n- معلومات کے استعمال پر اعتراض',
          },
        },
      ],
      updatedAt: null,
    },
    terms: {
      sections: [
        {
          title: {
            en: '1. Acceptance of Terms',
            ur: '1. شرائط کی قبولیت',
          },
          body: {
            en: 'By accessing and using this website, you accept and agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website.',
            ur: 'اس ویب سائٹ تک رسائی اور استعمال سے آپ ان شرائط و ضوابط کی پابندی قبول کرتے ہیں۔ اگر آپ ان کی کسی شق سے متفق نہیں تو ویب سائٹ استعمال نہ کریں۔',
          },
        },
        {
          title: {
            en: '2. Use of Website',
            ur: '2. Use of Website',
          },
          body: {
            en: 'You agree to use our website only for lawful purposes:\n\n- Do not use the website for any illegal or unauthorized purpose\n- Do not attempt to gain unauthorized access to any part of the website\n- Do not interfere with the proper working of the website',
            ur: 'آپ ویب سائٹ صرف قانونی مقاصد کے لیے استعمال کرنے پر متفق ہیں:\n\n- ویب سائٹ کسی غیر قانونی یا غیر مجاز مقصد کے لیے استعمال نہ کریں\n- ویب سائٹ کے کسی حصے تک غیر مجاز رسائی کی کوشش نہ کریں\n- ویب سائٹ کے درست کام کرنے میں مداخلت نہ کریں',
          },
        },
        {
          title: {
            en: '3. Products and Services',
            ur: '3. مصنوعات اور خدمات',
          },
          body: {
            en: 'We provide agricultural products and services information. Product details, prices, and availability are subject to change without notice. We make every effort to display accurate product information, but we do not warrant that descriptions or pricing are error-free.',
            ur: 'ہم زرعی مصنوعات اور خدمات کی معلومات فراہم کرتے ہیں۔ تفصیلات، قیمتیں اور دستیابی پیشگی اطلاع کے بغیر تبدیل ہوسکتی ہیں۔ معلومات درست رکھنے کی پوری کوشش کی جاتی ہے، تاہم تفصیلات یا قیمتوں کے غلطی سے پاک ہونے کی ضمانت نہیں دی جاتی۔',
          },
        },
        {
          title: {
            en: '4. Intellectual Property',
            ur: '4. فکری ملکیت',
          },
          body: {
            en: 'All content on this website, including text, graphics, logos, images, and software, is the property of {{businessName}} and is protected by copyright laws.',
            ur: 'ویب سائٹ پر تحریر، گرافکس، لوگو، تصاویر اور سافٹ ویئر سمیت تمام مواد {{businessName}} کی ملکیت ہے اور حق اشاعت کے قوانین کے تحت محفوظ ہے۔',
          },
        },
        {
          title: {
            en: '5. Limitation of Liability',
            ur: '5. ذمہ داری کی حد',
          },
          body: {
            en: '{{businessName}} shall not be liable for any direct, indirect, incidental, special, or consequential damages arising out of your use of this website or products.',
            ur: 'ویب سائٹ یا مصنوعات کے استعمال سے پیدا ہونے والے براہ راست، بالواسطہ، اتفاقی، خصوصی یا نتیجتاً ہونے والے نقصانات کا {{businessName}} ذمہ دار نہیں ہوگا۔',
          },
        },
        {
          title: {
            en: '6. Third-Party Links',
            ur: '6. بیرونی ویب سائٹس کے روابط',
          },
          body: {
            en: 'Our website may contain links to third-party websites. These links are provided for your convenience only. We have no control over and are not responsible for the content or practices of these websites.',
            ur: 'ویب سائٹ میں بیرونی ویب سائٹس کے روابط ہوسکتے ہیں جو صرف آپ کی سہولت کے لیے دیے گئے ہیں۔ ان کے مواد یا طریقہ کار پر ہمارا اختیار نہیں اور ہم ان کے ذمہ دار نہیں۔',
          },
        },
        {
          title: {
            en: '7. Changes to Terms',
            ur: '7. شرائط میں تبدیلی',
          },
          body: {
            en: 'We reserve the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting to the website.',
            ur: 'ہم کسی بھی وقت ان شرائط و ضوابط میں ترمیم کا حق رکھتے ہیں۔ تبدیلیاں ویب سائٹ پر شائع ہوتے ہی نافذ ہوں گی۔',
          },
        },
        {
          title: {
            en: '8. Governing Law',
            ur: '8. قابل اطلاق قانون',
          },
          body: {
            en: 'These terms shall be governed by and construed in accordance with the laws of Pakistan, specifically the jurisdiction of Bahawalnagar.',
            ur: 'ان شرائط پر پاکستان کے قوانین لاگو ہوں گے اور ان کی تشریح انہی قوانین، خصوصاً بہاول نگر کے دائرۂ اختیار کے مطابق ہوگی۔',
          },
        },
      ],
      updatedAt: null,
    },
  },
}

export default {
  ...contentDefaults,
  trust: trustDefaults,
  pageUpdatedAt: {},
  policies: { ...contentDefaults.policies, ...extraPolicies },
  pageContent: {
    ...contentDefaults.pageContent,
    ...Object.fromEntries(
      Object.entries(additionalPages).map(([path, page]) => [
        path,
        {
          heading: {
            en: page.title,
            ur: path === '/shipping-policy' ? 'ترسیل اور وصولی' : 'واپسی، رقم کی واپسی اور منسوخی',
          },
          intro: {
            en: page.description,
            ur:
              path === '/shipping-policy'
                ? 'آرڈر کی تصدیق سے پہلے وصولی، ترسیل، خرچ اور وقت معلوم کریں۔'
                : 'خریداری سے پہلے واپسی، رقم کی واپسی اور منسوخی کی شرائط معلوم کریں۔',
          },
        },
      ]),
    ),
  },
  seoPages: {
    ...contentDefaults.seoPages,
    ...Object.fromEntries(
      Object.keys(additionalPages).map((path) => [
        path,
        { title: { en: '', ur: '' }, description: { en: '', ur: '' }, image: '' },
      ]),
    ),
  },
}
