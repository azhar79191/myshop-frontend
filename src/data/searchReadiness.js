// Public facts only. Empty fields stay unpublished until the owner supplies them.
export const trustDefaults = {
  legalName: '',
  registrationNumber: '',
  taxId: '',
  serviceArea: 'Minchinabad, Bahawalnagar, Punjab, Pakistan',
  googleBusinessProfile: '',
  securityContact: '',
  credentials: { en: '', ur: '' },
  editorialPolicy: { en: '', ur: '' },
  privacyRetention: { en: '', ur: '' },
  paymentMethods: { en: '', ur: '' },
  returnsEnabled: false,
  returnDays: 0,
  returnFees: 'FreeReturn',
  returnMethod: 'ReturnInStore',
  shippingEnabled: false,
  shippingRate: 0,
  handlingMin: 0,
  handlingMax: 0,
  transitMin: 0,
  transitMax: 0,
}

export const policyRoutes = {
  '/privacy-policy': 'privacy',
  '/terms-and-conditions': 'terms',
  '/shipping-policy': 'shipping',
  '/returns-policy': 'returns',
}
export const additionalPages = {
  '/shipping-policy': {
    title: 'Delivery and Collection',
    description:
      'Check collection and delivery arrangements, charges and timing with Bismillah Spray Center before confirming an order.',
  },
  '/returns-policy': {
    title: 'Returns, Refunds and Cancellations',
    description:
      'Find out how to ask Bismillah Spray Center about returns, refunds, damaged items and cancellations before confirming a purchase.',
  },
}
export const extraPolicies = {
  shipping: {
    updatedAt: '2026-11-16T00:00:00.000Z',
    sections: [
      {
        title: { en: 'How do collection and delivery work?', ur: 'وصولی اور ترسیل کیسے ہوتی ہے؟' },
        body: {
          en: 'Contact the shop with the product, pack size, quantity and your village or collection preference. Our team will confirm stock, any delivery charge and expected timing before you agree to a quote. A website enquiry does not confirm a delivery booking. Ask about the arrangements for your location before making a payment.',
          ur: 'مصنوعہ، پیک کا سائز، مقدار اور اپنے گاؤں یا دکان سے وصولی کی ترجیح بتائیں۔ قیمت پر اتفاق سے پہلے ہماری ٹیم دستیابی، ترسیل کے خرچ اور متوقع وقت کی تصدیق کرے گی۔ ویب سائٹ پر سوال بھیجنے سے ترسیل کی بکنگ نہیں ہوتی۔ ادائیگی سے پہلے اپنے علاقے کے انتظامات معلوم کریں۔',
        },
      },
    ],
  },
  returns: {
    updatedAt: '2026-11-16T00:00:00.000Z',
    sections: [
      {
        title: {
          en: 'How do I ask about a return or cancellation?',
          ur: 'واپسی یا منسوخی کے بارے میں کیسے پوچھوں؟',
        },
        body: {
          en: 'Contact the shop before confirming a purchase to ask which return, refund and cancellation terms apply to that product. If an item arrives damaged or differs from the agreed order, keep the packaging and receipt and share the product name, batch details and photographs with our team. Do not use a damaged or unidentified product. Our team will review the issue and explain the available next steps. This page does not promise a fixed return window or a refund for every item.',
          ur: 'خریداری کی تصدیق سے پہلے دکان سے اس مصنوعے کی واپسی، رقم کی واپسی اور منسوخی کی شرائط معلوم کریں۔ اگر چیز خراب ہو یا طے شدہ آرڈر سے مختلف ہو تو پیکنگ اور رسید محفوظ رکھیں اور نام، بیچ کی تفصیل اور تصاویر ہماری ٹیم کو بھیجیں۔ خراب یا نامعلوم مصنوعہ استعمال نہ کریں۔ ٹیم مسئلہ دیکھ کر اگلے اقدامات بتائے گی۔ اس صفحے پر ہر چیز کے لیے مقررہ مدت یا رقم کی واپسی کا وعدہ نہیں کیا گیا۔',
        },
      },
    ],
  },
}
