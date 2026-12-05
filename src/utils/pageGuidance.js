import { contentText } from './siteContent.js'
import { escapeHtml } from './seoMetadata.js'
import { localizedPath } from './localePaths.js'

const pair = (en, ur) => ({ en, ur })
const section = (heading, body, urHeading, urBody) => ({
  heading: pair(heading, urHeading),
  body: pair(body, urBody),
})
const guidance = {
  '/': [
    section(
      'What does Bismillah Spray Center offer?',
      'Bismillah Spray Center is an agricultural products shop serving farmers in Minchinabad, Bahawalnagar, Punjab. Browse pesticides, fertilizers and seeds, compare the available packs, and ask our team about current stock. The catalogue is a starting point for an enquiry. Confirm the exact product, pack size, price and collection or delivery arrangements before agreeing to an order.',
      'بسم اللہ سپرے سنٹر کیا فراہم کرتا ہے؟',
      'بسم اللہ سپرے سنٹر منچن آباد، بہاول نگر، پنجاب میں کسانوں کے لیے زرعی مصنوعات کی دکان ہے۔ زرعی ادویات، کھاد اور بیج دیکھیں، دستیاب پیک کا موازنہ کریں اور موجودہ اسٹاک کے بارے میں پوچھیں۔ آرڈر پر اتفاق سے پہلے مصنوعے، پیک، قیمت اور وصولی یا ترسیل کی تصدیق کریں۔',
    ),
    section(
      'How can I ask for the right product?',
      'Start with your crop, location and the problem you can see. Share the crop stage and a clear photograph when possible. If you already know the product, send its name and preferred quantity. Our team can discuss the available options and explain what information still needs checking. Website information does not replace the manufacturer’s label, a field assessment or advice from a qualified agricultural professional.',
      'درست مصنوعے کے بارے میں کیسے پوچھوں؟',
      'اپنی فصل، علاقہ اور نظر آنے والا مسئلہ بتائیں۔ ممکن ہو تو فصل کا مرحلہ اور واضح تصویر بھیجیں۔ اگر مصنوعہ معلوم ہے تو نام اور مطلوبہ مقدار بتائیں۔ ٹیم دستیاب چیزوں اور مزید ضروری معلومات پر بات کرسکتی ہے۔ ویب سائٹ کی معلومات کمپنی کے لیبل، کھیت کے معائنے یا مستند زرعی ماہر کی رہنمائی کا متبادل نہیں۔',
    ),
    section(
      'What should I confirm before visiting the shop?',
      'Check the opening hours and contact the shop before travelling for a specific item. Ask which pack sizes are in stock and whether collection can be arranged. For a delivery enquiry, share your village and ask about the charge and expected timing. Read the delivery and returns pages, then confirm any product-specific terms with the team. Keep the agreed quote and your purchase receipt for later questions.',
      'دکان آنے سے پہلے کیا معلوم کروں؟',
      'کسی خاص چیز کے لیے آنے سے پہلے اوقات کار اور دستیابی معلوم کریں۔ دستیاب پیک اور وصولی کا وقت پوچھیں۔ ترسیل کے لیے اپنا گاؤں بتائیں اور خرچ و وقت معلوم کریں۔ ترسیل اور واپسی کے صفحات پڑھ کر متعلقہ شرائط کی تصدیق کریں اور قیمت کی تفصیل و رسید محفوظ رکھیں۔',
    ),
  ],
  '/about': [
    section(
      'Who is Bismillah Spray Center?',
      'Bismillah Spray Center is an agricultural products shop in Minchinabad, Bahawalnagar, Punjab, Pakistan. This website helps farmers explore the catalogue and contact the shop about products and services. Product pages bring together pack sizes, prices where supplied, availability and usage information. The team can confirm the current details before a purchase. Our contact page provides the shop’s public contact details, directions and opening hours.',
      'بسم اللہ سپرے سنٹر کون ہے؟',
      'بسم اللہ سپرے سنٹر منچن آباد، بہاول نگر، پنجاب، پاکستان میں زرعی مصنوعات کی دکان ہے۔ یہ ویب سائٹ کسانوں کو مصنوعات دیکھنے اور دکان سے رابطہ کرنے میں مدد دیتی ہے۔ مصنوعات کے صفحات پر پیک، دستیاب قیمت، اسٹاک اور استعمال کی معلومات ملتی ہیں۔ خریداری سے پہلے ٹیم موجودہ تفصیلات کی تصدیق کرتی ہے۔ رابطے کے صفحے پر راستہ اور اوقات کار موجود ہیں۔',
    ),
    section(
      'How should I use the information on this website?',
      'Use the catalogue to prepare questions, compare packs and identify the exact item you need. Product names and formulations can look similar, so check the manufacturer, active ingredient and label on the actual pack. Ask the team to clarify a missing or unclear detail. We do not treat a photograph, a customer comment or a general product description as proof that an item is suitable for every field.',
      'ویب سائٹ کی معلومات کیسے استعمال کروں؟',
      'مصنوعات کی فہرست سے سوالات تیار کریں، پیک کا موازنہ کریں اور مطلوبہ چیز پہچانیں۔ ملتے جلتے ناموں کی وجہ سے اصل پیک پر کمپنی، اجزا اور لیبل ضرور دیکھیں۔ نامکمل بات کی وضاحت ٹیم سے لیں۔ تصویر، صارف کی رائے یا عام تفصیل ہر کھیت کے لیے موزوں ہونے کا ثبوت نہیں۔',
    ),
    section(
      'How do I report incorrect information?',
      'Contact the shop with the page link, product name and the detail that needs checking. A clear photograph of the current label or a manufacturer reference helps the team review a product entry. Do not include private account details in a public review. For a purchase question, keep your receipt and quote so the team can identify the item. Confirmed qualifications, business details and content review information are published below when supplied by the owner.',
      'غلط معلومات کی اطلاع کیسے دوں؟',
      'صفحے کا لنک، مصنوعے کا نام اور درست کرنے والی بات دکان کو بتائیں۔ موجودہ لیبل کی واضح تصویر یا کمپنی کا حوالہ معلومات جانچنے میں مدد دیتا ہے۔ عوامی تبصرے میں نجی معلومات نہ دیں۔ خریداری کے سوال کے لیے رسید اور قیمت کی تفصیل محفوظ رکھیں۔ مالک کی فراہم کردہ تصدیق شدہ کاروباری معلومات نیچے شائع ہوتی ہیں۔',
    ),
  ],
  '/products': [
    section(
      'How do I compare agricultural products?',
      'Compare the product name, brand, active ingredient, formulation and pack size before comparing prices. A lower pack price does not always mean the same quantity or composition. Open a product page to see the supplied specifications and available packs. Some entries show a price on request because a current price has not been supplied. Ask the shop to confirm the price in Pakistani rupees and the available quantity before purchasing.',
      'زرعی مصنوعات کا موازنہ کیسے کروں؟',
      'قیمت سے پہلے نام، برانڈ، مؤثر جزو، فارمولیشن اور پیک کا سائز دیکھیں۔ کم قیمت والے پیک کی مقدار یا اجزا مختلف ہوسکتے ہیں۔ مکمل تفصیل اور پیک دیکھنے کے لیے مصنوعے کا صفحہ کھولیں۔ جہاں قیمت موجود نہیں وہاں دکان سے پاکستانی روپے میں موجودہ قیمت اور مقدار کی تصدیق کریں۔',
    ),
    section(
      'What do the product categories mean?',
      'Insecticides are products for specified insect pests. Herbicides are used for specified weeds, while fungicides address specified fungal diseases. Fertilizers supply plant nutrients, and seeds are planting material. These categories help you browse; they do not establish suitability for your crop. Read the exact manufacturer’s label for the crop, target problem, restrictions and instructions. DAP means di-ammonium phosphate. Ingredient percentages and formulation codes should be checked against the current pack label.',
      'مصنوعات کی اقسام کا کیا مطلب ہے؟',
      'حشرات کش مخصوص کیڑوں، جڑی بوٹی مار مخصوص جڑی بوٹیوں اور پھپھوندی کش مخصوص بیماریوں کے لیے ہوتے ہیں۔ کھاد غذائی اجزا فراہم کرتی ہے اور بیج کاشت کے لیے ہیں۔ یہ اقسام صرف تلاش میں مدد دیتی ہیں۔ فصل، مسئلے، پابندیوں اور ہدایات کے لیے اصل لیبل پڑھیں۔ ڈی اے پی سے مراد ڈائی امونیم فاسفیٹ ہے۔ اجزا کی شرح اصل پیک سے جانچیں۔',
    ),
    section(
      'How do I check stock and place an enquiry?',
      'Search by product name or use the category, brand and crop filters. Choose a pack on its product page and send an enquiry with your required quantity. Tell the team whether you prefer collection or need delivery to your village. Stock and prices can change, so wait for confirmation before making travel or payment arrangements. Keep the product label and receipt, and ask about returns and any delivery charge before agreeing to the quote.',
      'اسٹاک اور خریداری کے بارے میں کیسے پوچھوں؟',
      'نام سے تلاش کریں یا قسم، برانڈ اور فصل کے فلٹر استعمال کریں۔ پیک اور مطلوبہ مقدار منتخب کرکے سوال بھیجیں۔ دکان سے وصولی یا گاؤں تک ترسیل کی ضرورت بتائیں۔ اسٹاک اور قیمت بدل سکتے ہیں اس لیے ادائیگی یا سفر سے پہلے تصدیق لیں۔ لیبل اور رسید محفوظ رکھیں اور واپسی و ترسیل کے خرچ کے بارے میں پہلے پوچھیں۔',
    ),
  ],
  '/services': [
    section(
      'Who can ask about agricultural services?',
      'Farmers in Minchinabad and the surrounding Bahawalnagar area can ask our team about the agricultural services listed on this page. Tell us your village, crop, field size and the help you need. The team will confirm whether a service is available for your location and crop. A service listing is an invitation to discuss your needs; it does not confirm a booking, a fixed fee or the availability of a particular specialist.',
      'زرعی خدمات کے بارے میں کون پوچھ سکتا ہے؟',
      'منچن آباد اور بہاول نگر کے آس پاس کے کسان اس صفحے کی خدمات کے بارے میں پوچھ سکتے ہیں۔ گاؤں، فصل، کھیت کا رقبہ اور مطلوبہ مدد بتائیں۔ ٹیم علاقے اور فصل کے لیے خدمت کی دستیابی کی تصدیق کرے گی۔ فہرست میں نام آنے سے بکنگ، مقررہ فیس یا مخصوص ماہر کی دستیابی طے نہیں ہوتی۔',
    ),
    section(
      'How does a service enquiry work?',
      'First, describe the issue and share clear photographs where useful. Next, the team will ask for any missing details and explain the available next step. This may include a discussion at the shop or arranging further assessment when available. Before work starts, confirm the scope, any visit arrangements, the price and who will carry out the work. Ask what is included and whether products, equipment or travel are charged separately.',
      'خدمت کی درخواست کا طریقہ کیا ہے؟',
      'پہلے مسئلہ بتائیں اور ضرورت کے مطابق واضح تصاویر بھیجیں۔ ٹیم مزید ضروری تفصیلات پوچھ کر دستیاب اگلا قدم بتائے گی۔ اس میں دکان پر بات چیت یا دستیابی کی صورت میں مزید معائنہ شامل ہوسکتا ہے۔ کام شروع ہونے سے پہلے کام کی نوعیت، دورے، قیمت اور کام کرنے والے کی تصدیق کریں۔ مصنوعات، آلات یا سفر کے الگ خرچ کے بارے میں پوچھیں۔',
    ),
    section(
      'Can I get a service price online?',
      'Service costs depend on the task, location, field size and arrangements needed. Contact the shop for a quote rather than assuming a standard price. Keep the quote and the agreed scope so you can check them later. Product instructions and field advice should be discussed with an appropriately qualified agricultural professional. Do not apply a product only because it appears on this website. Follow the label supplied with the pack and ask for clarification when information is missing.',
      'کیا خدمت کی قیمت آن لائن مل سکتی ہے؟',
      'قیمت کام، مقام، رقبے اور ضروری انتظامات پر منحصر ہے۔ مقررہ قیمت فرض کرنے کے بجائے دکان سے قیمت لیں اور طے شدہ کام کی تفصیل محفوظ رکھیں۔ استعمال اور کھیت کی رہنمائی مستند زرعی ماہر سے لیں۔ صرف ویب سائٹ پر موجود ہونے کی وجہ سے کوئی چیز استعمال نہ کریں۔ پیک کے لیبل پر عمل کریں اور نامکمل بات پوچھیں۔',
    ),
  ],
  '/brands': [
    section(
      'How can I find products from a particular brand?',
      'Use a brand link to view the products listed under that name, then open a product to check the exact pack and formulation. Brand availability changes with stock. A brand name or logo on this website identifies a catalogue entry and does not, by itself, establish an exclusive partnership or an authorization. Ask our team for the manufacturer details and supporting documentation you need before placing a purchase enquiry.',
      'کسی خاص برانڈ کی مصنوعات کیسے دیکھوں؟',
      'برانڈ کے لنک سے متعلقہ مصنوعات دیکھیں اور پیک و فارمولیشن کی تفصیل کھولیں۔ دستیابی اسٹاک کے ساتھ بدلتی ہے۔ ویب سائٹ پر نام یا لوگو خود بخود خصوصی شراکت یا اجازت کا ثبوت نہیں۔ خریداری سے پہلے ٹیم سے کمپنی کی تفصیلات اور ضروری دستاویزات پوچھیں۔',
    ),
    section(
      'What should I check on a branded pack?',
      'Check the product name, manufacturer, active ingredient, pack size and batch details on the actual label. Compare these with the item agreed in your quote. Ask about expiry information and keep the receipt. If a seal or label is damaged, or the item differs from what you expected, pause and contact the shop before use. Photographs can help the team identify the issue, but a website image may show a different packaging version.',
      'برانڈ کے پیک پر کیا دیکھنا چاہیے؟',
      'اصل لیبل پر نام، کمپنی، مؤثر جزو، پیک اور بیچ کی تفصیل دیکھیں اور قیمت کی طے شدہ تفصیل سے ملائیں۔ میعاد پوچھیں اور رسید محفوظ رکھیں۔ مہر یا لیبل خراب ہو یا چیز مختلف ہو تو استعمال روک کر دکان سے بات کریں۔ ویب سائٹ کی تصویر پیکنگ کے دوسرے ورژن کی ہوسکتی ہے۔',
    ),
  ],
  '/media': [
    section(
      'What do the shop and field photos show?',
      'This gallery brings together the shop, product and field media published by Bismillah Spray Center. Use the filters to explore the available categories and open an item to see its caption. Images provide context for the shop and its activities. They do not establish that a particular product is currently in stock or suitable for every crop. Check the catalogue and contact the team for current product information.',
      'دکان اور کھیت کی تصاویر کیا دکھاتی ہیں؟',
      'اس گیلری میں بسم اللہ سپرے سنٹر کی شائع کردہ دکان، مصنوعات اور کھیت کی تصاویر و ویڈیوز ہیں۔ اقسام کے فلٹر اور کیپشن دیکھیں۔ تصاویر سرگرمیوں کا تعارف دیتی ہیں، موجودہ اسٹاک یا ہر فصل کے لیے موزونیت کی ضمانت نہیں۔ تازہ معلومات مصنوعات کی فہرست اور ٹیم سے لیں۔',
    ),
    section(
      'Can a photograph help with my crop enquiry?',
      'A clear photograph can help explain what you are seeing. Send it with the crop name, growth stage, location and a description of the problem. Include a wider view and a close view when possible. A photograph alone may not be enough to identify a field problem. The team may ask for more information or suggest further assessment. Avoid including other people’s private details, documents or faces unless you have permission to share them.',
      'کیا تصویر فصل کے سوال میں مدد دے سکتی ہے؟',
      'واضح تصویر مسئلہ بتانے میں مدد دے سکتی ہے۔ فصل، مرحلہ، علاقہ اور مسئلے کی وضاحت ساتھ بھیجیں۔ ممکن ہو تو قریب اور دور سے تصویر لیں۔ صرف تصویر سے مسئلہ پہچاننا ممکن نہیں بھی ہوسکتا اور مزید معلومات یا معائنہ درکار ہوسکتا ہے۔ اجازت کے بغیر دوسروں کی نجی معلومات، کاغذات یا چہرے شامل نہ کریں۔',
    ),
  ],
  '/contact': [
    section(
      'What should I include in a product enquiry?',
      'Include the product name, preferred pack size and quantity. For crop-care questions, add your crop, village and a short description of the problem. Tell us whether you prefer collection or need delivery arrangements. The team replies during business hours; use the public phone or WhatsApp link for an urgent question. Do not send passwords or payment-card details through the contact form.',
      'مصنوعے کے سوال میں کیا شامل کروں؟',
      'نام، مطلوبہ پیک اور مقدار بتائیں۔ فصل کے سوال میں فصل، گاؤں اور مسئلے کی مختصر وضاحت شامل کریں۔ وصولی یا ترسیل کی ضرورت بتائیں۔ ٹیم کاروباری اوقات میں جواب دیتی ہے۔ فوری سوال کے لیے فون یا واٹس ایپ استعمال کریں۔ فارم میں پاس ورڈ یا کارڈ کی تفصیل نہ بھیجیں۔',
    ),
    section(
      'Where does the shop provide support?',
      'The shop serves Minchinabad in Bahawalnagar, Punjab. Confirm the address and opening hours before travelling for a particular product. Delivery and field-service availability depend on your location and the requested work. Share your village so the team can confirm the arrangements, price and expected timing. Use the map link for directions and call the shop if you need help finding it.',
      'دکان کس علاقے میں مدد دیتی ہے؟',
      'دکان منچن آباد، بہاول نگر، پنجاب میں خدمات دیتی ہے۔ کسی خاص چیز کے لیے آنے سے پہلے پتہ اور اوقات کار معلوم کریں۔ ترسیل اور کھیت کی خدمت علاقے اور کام پر منحصر ہے۔ اپنا گاؤں بتا کر انتظام، قیمت اور وقت معلوم کریں۔ راستے کے لیے نقشہ دیکھیں یا دکان کو فون کریں۔',
    ),
  ],
}

export function pageGuidance(settings, path, locale = 'en') {
  const blocks = (guidance[path] || []).map((row) => ({
    heading: contentText(row.heading, locale, settings),
    body: contentText(row.body, locale, settings),
  }))
  const trust = settings.trust || {}
  const extras =
    path === '/about' || path === '/services'
      ? [
          ['credentials', pair('Experience and qualifications', 'تجربہ اور قابلیت')],
          [
            'editorialPolicy',
            pair('How we check website information', 'ویب سائٹ کی معلومات کی جانچ'),
          ],
        ]
      : path === '/privacy-policy'
        ? [
            [
              'privacyRetention',
              pair('Data retention and privacy requests', 'معلومات کی مدت اور رازداری کی درخواست'),
            ],
          ]
        : []
  for (const [key, heading] of extras) {
    const body = contentText(trust[key], locale, settings)
    if (body) blocks.push({ heading: contentText(heading, locale, settings), body })
  }
  return blocks
}
export const guidanceLinks = [
  ['/products', pair('Browse agricultural products', 'زرعی مصنوعات دیکھیں')],
  ['/services', pair('Ask about agricultural services', 'زرعی خدمات کے بارے میں پوچھیں')],
  ['/contact', pair('Contact the shop', 'دکان سے رابطہ کریں')],
  ['/shipping-policy', pair('Delivery and collection', 'ترسیل اور وصولی')],
  ['/returns-policy', pair('Returns and refunds', 'واپسی اور رقم کی واپسی')],
]
export function guidanceHtml(settings, path, locale) {
  const rows = pageGuidance(settings, path, locale)
  if (!rows.length) return ''
  return (
    '<section class="page-guidance container-premium">' +
    rows
      .map(
        (row) =>
          `<section><h2>${escapeHtml(row.heading)}</h2><p>${escapeHtml(row.body)}</p></section>`,
      )
      .join('') +
    '<nav aria-label="' +
    (locale === 'ur' ? 'متعلقہ صفحات' : 'Related pages') +
    '">' +
    guidanceLinks
      .filter(([url]) => url !== path)
      .map(
        ([url, label]) =>
          `<a href="${localizedPath(url, locale)}">${escapeHtml(contentText(label, locale, settings))}</a>`,
      )
      .join(' ') +
    '</nav></section>'
  )
}
