export const BLOG_CATEGORIES = [
  {
    slug: 'crop-guides',
    label: 'Crop Guides',
    labelUr: 'فصل رہنما',
    description: 'Complete guides for wheat, cotton, rice, maize and sugarcane farming in Pakistan.',
    icon: '🌾',
  },
  {
    slug: 'pest-control',
    label: 'Pest Control',
    labelUr: 'کیڑوں کا کنٹرول',
    description: 'Identify and manage aphids, whitefly, armyworm and other crop pests safely.',
    icon: '🐛',
  },
  {
    slug: 'fertilizers',
    label: 'Fertilizers',
    labelUr: 'کھاد',
    description: 'Urea, DAP, NPK and micronutrient guides for better crop yields.',
    icon: '🧪',
  },
  {
    slug: 'plant-diseases',
    label: 'Plant Diseases',
    labelUr: 'پودوں کی بیماریاں',
    description: 'Identify and treat wheat, cotton and rice diseases including fungal infections.',
    icon: '🍂',
  },
  {
    slug: 'seeds',
    label: 'Seeds & Varieties',
    labelUr: 'بیج اور اقسام',
    description: 'Best wheat, cotton and rice seed varieties for Punjab farmers.',
    icon: '🌱',
  },
  {
    slug: 'seasonal-farming',
    label: 'Seasonal Farming',
    labelUr: 'موسمی کاشتکاری',
    description: 'Sowing schedules, irrigation guidance and seasonal crop protection for Punjab.',
    icon: '📅',
  },
]

export const CATEGORY_MAP = Object.fromEntries(BLOG_CATEGORIES.map((c) => [c.slug, c]))

export const READING_TIME_LABEL = (minutes, locale = 'en') =>
  locale === 'ur' ? `${minutes} منٹ پڑھنے کا وقت` : `${minutes} min read`

export const BLOG_META = {
  title: 'Agriculture Knowledge Hub',
  titleUr: 'زرعی علم کا مرکز',
  heading: 'Grow Better. Protect Your Crops. Farm Smarter.',
  headingUr: 'بہتر اگائیں۔ فصل بچائیں۔ ہوشیاری سے کاشت کریں۔',
  description:
    'Explore practical farming guides, crop protection advice, fertilizer information, pest management techniques and agricultural knowledge for farmers across Pakistan.',
  descriptionUr:
    'پاکستان بھر کے کسانوں کے لیے عملی کاشتکاری رہنما، فصل کی حفاظت، کھاد کی معلومات اور کیڑوں کے انتظام کے بارے میں جانیں۔',
  metaTitle: 'Agriculture Knowledge Hub – Farming Guides for Pakistan | Bismillah Spray Center',
  metaDescription:
    'Practical farming guides, crop protection advice, fertilizer tips and pest management for wheat, cotton and rice farmers in Punjab, Pakistan.',
}

// 12 initial articles – content is authored in the admin dashboard
// These are the slugs and metadata used for SEO and routing
export const INITIAL_ARTICLES = [
  {
    slug: 'complete-wheat-farming-guide-pakistan',
    title: 'Complete Wheat Farming Guide in Pakistan',
    category: 'crop-guides',
    metaTitle: 'Complete Wheat Farming Guide in Pakistan | Bismillah Spray Center',
    metaDescription:
      'Step-by-step wheat farming guide for Pakistan: land preparation, seed selection, fertilizer schedule, irrigation, pest control and harvesting tips.',
    keywords: [
      'wheat farming in Pakistan',
      'wheat crop management',
      'wheat cultivation in Punjab',
      'gandum ki kasht',
    ],
  },
  {
    slug: 'best-fertilizer-for-wheat-crop-pakistan',
    title: 'Best Fertilizer for Wheat Crop in Pakistan',
    category: 'fertilizers',
    metaTitle: 'Best Fertilizer for Wheat Crop in Pakistan – DAP, Urea & NPK Guide',
    metaDescription:
      'Learn which fertilizers work best for wheat in Pakistan, including DAP, urea and NPK application rates and timing for maximum yield.',
    keywords: [
      'best fertilizer for wheat',
      'wheat fertilizer schedule',
      'gandum ke liye behtareen khaad',
      'DAP for wheat',
    ],
  },
  {
    slug: 'common-wheat-diseases-prevention-pakistan',
    title: 'Common Wheat Diseases and Their Prevention',
    category: 'plant-diseases',
    metaTitle: 'Common Wheat Diseases in Pakistan – Identification and Prevention',
    metaDescription:
      'Identify and prevent common wheat diseases in Pakistan including rust, smut, blight and powdery mildew with practical management tips.',
    keywords: [
      'wheat diseases in Pakistan',
      'wheat rust prevention',
      'gandum ki bimariyan',
      'wheat blight control',
    ],
  },
  {
    slug: 'how-to-identify-manage-aphids-crops',
    title: 'How to Identify and Manage Aphids in Crops',
    category: 'pest-control',
    metaTitle: 'How to Identify and Manage Aphids in Crops | Pest Control Guide',
    metaDescription:
      'Learn to identify aphid infestations in wheat, cotton and vegetables and apply safe, effective control methods for Pakistani farmers.',
    keywords: [
      'aphid management',
      'aphids in crops Pakistan',
      'tela keeron ka control',
      'integrated pest management',
    ],
  },
  {
    slug: 'complete-guide-dap-urea-fertilizers-pakistan',
    title: 'Complete Guide to DAP and Urea Fertilizers',
    category: 'fertilizers',
    metaTitle: 'DAP and Urea Fertilizer Guide for Pakistan – Uses, Rates and Tips',
    metaDescription:
      'Understand DAP and urea fertilizer uses, application rates, timing and safety for wheat, cotton and rice crops in Pakistan.',
    keywords: [
      'DAP fertilizer uses',
      'urea fertilizer uses',
      'fertilizer in Pakistan',
      'khaad ka istemal',
    ],
  },
  {
    slug: 'best-wheat-seeds-punjab-pakistan',
    title: 'Best Seeds for Wheat Farming in Punjab',
    category: 'seeds',
    metaTitle: 'Best Wheat Seeds for Punjab Pakistan – Varieties and Selection Guide',
    metaDescription:
      'Compare the best wheat seed varieties for Punjab including NARC-11, Akbar-19 and Galaxy-13 with yield, disease resistance and sowing tips.',
    keywords: [
      'wheat seeds in Pakistan',
      'best wheat variety Punjab',
      'gandum ke beej',
      'wheat seed selection',
    ],
  },
  {
    slug: 'common-cotton-pests-crop-protection-pakistan',
    title: 'Common Cotton Pests and Crop Protection',
    category: 'pest-control',
    metaTitle: 'Common Cotton Pests in Pakistan – Identification and Control',
    metaDescription:
      'Identify and control whitefly, bollworm, jassid and other cotton pests in Pakistan with safe and effective crop protection methods.',
    keywords: [
      'cotton pests in Pakistan',
      'cotton insect control',
      'kapas ke keeron ka control',
      'whitefly cotton',
    ],
  },
  {
    slug: 'rice-crop-diseases-management-pakistan',
    title: 'Rice Crop Diseases and Their Management',
    category: 'plant-diseases',
    metaTitle: 'Rice Crop Diseases in Pakistan – Identification and Management',
    metaDescription:
      'Learn to identify and manage blast, brown spot, sheath blight and other rice diseases affecting crops in Punjab and Sindh.',
    keywords: [
      'rice diseases Pakistan',
      'rice blast management',
      'chawal ki bimariyan',
      'rice crop protection',
    ],
  },
  {
    slug: 'how-to-identify-weeds-agricultural-fields',
    title: 'How to Identify Weeds in Agricultural Fields',
    category: 'crop-guides',
    metaTitle: 'How to Identify and Control Weeds in Agricultural Fields Pakistan',
    metaDescription:
      'Identify common weeds in wheat, cotton and rice fields in Pakistan and learn safe herbicide and manual control methods.',
    keywords: [
      'weed control Pakistan',
      'herbicides in Pakistan',
      'jhari booti ka control',
      'wheat weed control',
    ],
  },
  {
    slug: 'npk-fertilizer-benefits-uses-pakistan',
    title: 'NPK Fertilizer: Benefits and Uses',
    category: 'fertilizers',
    metaTitle: 'NPK Fertilizer Benefits and Uses for Crops in Pakistan',
    metaDescription:
      'Understand NPK fertilizer ratios, benefits and correct application for wheat, cotton, rice and vegetable crops in Pakistan.',
    keywords: [
      'NPK fertilizer Pakistan',
      'NPK fertilizer uses',
      'fertilizer management for crops',
      'nitrogen phosphorus potassium',
    ],
  },
  {
    slug: 'best-farming-practices-maize-crops-pakistan',
    title: 'Best Farming Practices for Maize Crops',
    category: 'crop-guides',
    metaTitle: 'Best Farming Practices for Maize Crops in Pakistan',
    metaDescription:
      'Complete maize farming guide for Pakistan: land preparation, hybrid seed selection, fertilizer schedule, irrigation and pest management.',
    keywords: [
      'maize cultivation Pakistan',
      'maize farming guide',
      'makki ki kasht',
      'corn farming Punjab',
    ],
  },
  {
    slug: 'seasonal-crop-protection-guide-punjab-farmers',
    title: 'Seasonal Crop Protection Guide for Punjab Farmers',
    category: 'seasonal-farming',
    metaTitle: 'Seasonal Crop Protection Guide for Punjab Farmers | Bismillah Spray Center',
    metaDescription:
      'Month-by-month crop protection calendar for Punjab farmers covering wheat, cotton and rice sowing, spraying and harvesting schedules.',
    keywords: [
      'seasonal farming Pakistan',
      'crop protection Punjab',
      'fasal ki hifazat',
      'sowing schedule Pakistan',
    ],
  },
]
