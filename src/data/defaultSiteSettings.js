import contentDefaults from './siteContentDefaults.js'
import { BUSINESS_HOURS, CONTACT, SERVICES, SOCIAL } from '../utils/constants.js'

export const DEFAULT_SITE_SETTINGS = {
  ...contentDefaults,
  _revision: 0,
  siteName: 'Bismillah Spray Center',
  tagline: 'Premium Agricultural Solutions for Pakistan',
  siteLogo: '',
  siteFavicon: '',
  responseMessage:
    'Our team will contact you during business hours. For urgent questions, call or message us on WhatsApp.',
  deliveryAreas: 'Share your village or location so our team can confirm delivery availability.',
  deliveryDetails:
    'Our team will confirm any delivery charge and expected timing before you agree to the quote.',
  collectionDetails:
    'Contact our team to confirm stock, opening hours and when your products will be ready for collection.',
  heroImage: '',
  heroImageAlt: '',
  heroImageAltUr: '',
  urduTranslations: [],
  contact: {
    ...CONTACT, latitude: 30.225935, longitude: 73.515619,
    whatsappMessage: 'Assalamualaikum! I would like help from {business} with {page}.',
    whatsappMessageUr: 'السلام علیکم! مجھے {business} سے {page} کے بارے میں معلومات چاہیے۔',
  },
  social: { ...SOCIAL },
  businessHours: BUSINESS_HOURS,
  theme: { primary: '#1A3C2A', accent: '#E9A825' },
  services: SERVICES,
  media: { allowVideoUploads: true, maxVideoSizeMB: 100 },
  categories: {
    products: ['Insecticides', 'Herbicides', 'Fungicides', 'Fertilizers', 'Seeds'],
    faqs: ['General', 'Products', 'Orders', 'Usage', 'Shipping'],
    gallery: ['Products', 'Store', 'Events', 'Team', 'Other'],
  },
  homeContent: {
    headline: 'Grow Better. Harvest Stronger.',
    subheading:
      'Genuine pesticides, fertilizers, seeds, and spray machines designed to help farmers protect yields, improve soil health, and grow with confidence.',
    yearsExperience: '8+',
    happyFarmers: '500+',
    productCount: '50+',
  },
  aboutStats: [
    { id: 'years', number: '8+', label: 'Years of Service' },
    { id: 'farmers', number: '500+', label: 'Happy Farmers' },
    { id: 'products', number: '50+', label: 'Products' },
    { id: 'brands', number: '8+', label: 'Brand Partners' },
  ],
  milestones: [
    {
      year: '2018',
      title: 'Where It Began',
      description:
        'Opened our doors in Minchinabad with a simple promise: only genuine products and honest advice for local farmers.',
    },
    {
      year: '2020',
      title: 'Growing With Our Farmers',
      description:
        'Widened our shelves to carry trusted names like Warble, FFC and Engro as more growers made us their first stop.',
    },
    {
      year: '2021',
      title: 'Authorized Premium Partner',
      description:
        'Earned authorized dealership for 8+ major agricultural brands — genuine stock, straight from the source.',
    },
    {
      year: '2025',
      title: 'Closer, Faster Service',
      description:
        'Launched our website and WhatsApp ordering so advice and supplies are only a message away.',
    },
  ],
  cropSolutions: [
    {
      name: 'Cotton',
      description:
        'Protect your crop from bollworm, whitefly, jassids, and seasonal disease pressure.',
    },
    {
      name: 'Wheat',
      description:
        'Find the right seed treatment, fertilizer plan, and weed protection for stronger growth.',
    },
    {
      name: 'Rice',
      description:
        'Get crop-care guidance for healthy seedlings, nutrient balance, and disease prevention.',
    },
    {
      name: 'Vegetables',
      description:
        'Choose practical pest and fungal disease solutions for vegetables grown in the region.',
    },
  ],
}
