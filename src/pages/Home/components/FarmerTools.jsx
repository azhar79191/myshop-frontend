import { useState } from 'react'
import { Link } from '../../../routing/localizedRouter'
import {
  ArrowUpRight,
  Bug,
  Flower2,
  Leaf,
  Sprout,
  Wheat,
  Package,
  MessageCircle,
  MapPin,
  ClipboardList,
  CheckCircle2,
  Truck,
  Phone,
  Plus,
  Minus,
} from 'lucide-react'
import { T, LocalizedInput, useLanguage } from '../../../i18n/Language'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { getPhoneLink, getWhatsAppLink } from '../../../utils/helpers'
import { buildCropEnquiry } from '../../../utils/cropEnquiry.js'

const categoryIcons = {
  Insecticides: Bug,
  Herbicides: Leaf,
  Fungicides: Flower2,
  Fertilizers: Sprout,
  Seeds: Wheat,
}

export function CategoryShortcuts() {
  const { categories } = useSiteSettings()
  const items = categories?.products || []
  if (!items.length) return null
  return (
    <section className="farm-categories" aria-labelledby="farm-categories-title">
      <div className="container-premium">
        <div className="farm-section-heading">
          <div>
            <p className="farm-eyebrow">
              <T>THE RIGHT PLACE TO START</T>
            </p>
            <h2 id="farm-categories-title">
              <T>What are you looking for?</T>
            </h2>
          </div>
          <Link to="/products" className="farm-text-link">
            <T>View all products</T>
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="farm-category-grid">
          {items.map((category) => {
            const Icon = categoryIcons[category] || Package
            return (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="farm-category"
              >
                <span className="farm-category-icon">
                  <Icon size={24} strokeWidth={1.6} />
                </span>
                <span>
                  <T>{category}</T>
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function CropEnquiry() {
  const { cropSolutions = [], contact, urduTranslations = [] } = useSiteSettings()
  const { locale } = useLanguage()
  const [crop, setCrop] = useState('')
  const [concern, setConcern] = useState('')
  const [location, setLocation] = useState('')
  const issues = [
    'Insects or crop damage',
    'Weeds in the field',
    'Spots or disease symptoms',
    'Crop nutrition',
    'Seeds for the next crop',
    'Not sure — I need help',
  ]
  const message = buildCropEnquiry({ crop, concern, location }, locale, urduTranslations)
  return (
    <section id="crop-help" className="farm-advice" aria-labelledby="farm-advice-title">
      <div className="container-premium farm-advice-grid">
        <div className="farm-advice-copy">
          <p className="farm-eyebrow">
            <Sprout size={16} />
            <T>LOCAL KNOWLEDGE. PRACTICAL HELP.</T>
          </p>
          <h2 id="farm-advice-title">
            <T>Start with a conversation about your field.</T>
          </h2>
          <p>
            <T>
              Tell us your crop, what you have noticed, and where you farm. Send the details to our
              team on WhatsApp.
            </T>
          </p>
          <div className="farm-advice-note">
            <MessageCircle size={22} />
            <span>
              <strong>
                <T>A photo can help explain the problem.</T>
              </strong>
              <span>
                <T>
                  After opening WhatsApp, attach a clear photo of the affected crop or the product
                  label.
                </T>
              </span>
            </span>
          </div>
          <a className="farm-advice-phone" href={getPhoneLink(contact.phone)}>
            <Phone size={17} />
            <T>Prefer to speak? Call our team</T>
            <bdi dir="ltr">{contact.phone}</bdi>
          </a>
        </div>
        <form
          className="farm-enquiry-form"
          action={getWhatsAppLink(contact.whatsapp)}
          method="get"
          target="_blank"
          rel="noopener noreferrer"
        >
          <input type="hidden" name="text" value={message} />
          <div className="farm-form-heading">
            <span>
              <ClipboardList size={20} />
            </span>
            <div>
              <h3>
                <T>Your crop enquiry</T>
              </h3>
              <p>
                <T>A few details make the conversation easier.</T>
              </p>
            </div>
          </div>
          <label>
            <span>
              <T>Which crop are you growing?</T>
            </span>
            <select
              id="enquiry-crop"
              required
              value={crop}
              onChange={(event) => setCrop(event.target.value)}
            >
              <option value="">
                <T>Select your crop</T>
              </option>
              {cropSolutions.map((item) => (
                <option key={item.name} value={item.name}>
                  <T>{item.name}</T>
                </option>
              ))}
              <option value="Other crop">
                <T>Other crop</T>
              </option>
            </select>
          </label>
          <label>
            <span>
              <T>What would you like help with?</T>
            </span>
            <select
              id="enquiry-concern"
              required
              value={concern}
              onChange={(event) => setConcern(event.target.value)}
            >
              <option value="">
                <T>Select a topic</T>
              </option>
              {issues.map((issue) => (
                <option key={issue} value={issue}>
                  <T>{issue}</T>
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>
              <MapPin size={15} />
              <T>Village or area (optional)</T>
            </span>
            <LocalizedInput
              id="enquiry-location"
              value={location}
              maxLength={120}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Enter your village or area"
              autoComplete="address-level2"
            />
          </label>
          <button type="submit" className="harvest-button">
            <MessageCircle size={18} />
            <T>Continue on WhatsApp</T>
            <ArrowUpRight size={18} />
          </button>
          <p className="farm-form-footnote">
            <T>You can review and edit the message in WhatsApp before sending.</T>
          </p>
        </form>
      </div>
    </section>
  )
}

export function OrderingGuide() {
  const { contact } = useSiteSettings()
  const steps = [
    {
      Icon: ClipboardList,
      title: 'Build your product list',
      text: 'Choose the products, pack sizes, and quantities you need. Add them to your quote basket.',
    },
    {
      Icon: CheckCircle2,
      title: 'Confirm with our team',
      text: 'We will confirm current prices, pack availability, and the details of your request.',
    },
    {
      Icon: Truck,
      title: 'Arrange collection or delivery',
      text: 'Tell us your location. Ask our team about collection, delivery availability, and any charges before confirming.',
    },
  ]
  return (
    <section className="farm-ordering" aria-labelledby="farm-ordering-title">
      <div className="container-premium">
        <div className="farm-section-heading">
          <div>
            <p className="farm-eyebrow">
              <T>FROM YOUR LIST TO YOUR FIELD</T>
            </p>
            <h2 id="farm-ordering-title">
              <T>A clear way to plan your purchase.</T>
            </h2>
          </div>
          <Link className="farm-text-link" to="/quote">
            <T>View quote basket</T>
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <ol className="farm-order-steps">
          {steps.map(({ Icon, title, text }, index) => (
            <li key={title}>
              <div className="farm-step-top">
                <Icon size={23} strokeWidth={1.6} />
                <span>
                  <bdi dir="ltr">0{index + 1}</bdi>
                </span>
              </div>
              <h3>
                <T>{title}</T>
              </h3>
              <p>
                <T>{text}</T>
              </p>
            </li>
          ))}
        </ol>
        <div className="farm-order-questions">
          <div>
            <h3>
              <T>Before you order</T>
            </h3>
            <p>
              <T>Clear answers for a more confident purchase.</T>
            </p>
            <Link className="farm-text-link" to="/contact">
              <T>Contact our team</T>
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="farm-question-list">
            <details>
              <summary>
                <T>Is the price shown final?</T>
                <span className="farm-question-toggle" aria-hidden="true">
                  <Plus className="farm-question-plus" size={18} />
                  <Minus className="farm-question-minus" size={18} />
                </span>
              </summary>
              <p>
                <T>
                  Prices and stock can change. Our team will confirm the price and pack availability
                  when reviewing your request.
                </T>
              </p>
            </details>
            <details>
              <summary>
                <T>Can I ask about a bulk purchase?</T>
                <span className="farm-question-toggle" aria-hidden="true">
                  <Plus className="farm-question-plus" size={18} />
                  <Minus className="farm-question-minus" size={18} />
                </span>
              </summary>
              <p>
                <T>
                  Add the quantities you need to your quote basket, or contact our team to discuss a
                  bulk order.
                </T>
              </p>
            </details>
            <details>
              <summary>
                <T>Can I arrange delivery to my village?</T>
                <span className="farm-question-toggle" aria-hidden="true">
                  <Plus className="farm-question-plus" size={18} />
                  <Minus className="farm-question-minus" size={18} />
                </span>
              </summary>
              <p>
                <T>
                  Share your village and required products. We will confirm whether delivery is
                  available, along with timing and any charges.
                </T>
              </p>
            </details>
            <details>
              <summary>
                <T>How do I check if a product suits my crop?</T>
                <span className="farm-question-toggle" aria-hidden="true">
                  <Plus className="farm-question-plus" size={18} />
                  <Minus className="farm-question-minus" size={18} />
                </span>
              </summary>
              <p>
                <T>
                  Share the crop, growth stage, symptoms, and product label with our team. Follow
                  the manufacturer label for approved uses and application instructions.
                </T>
              </p>
              <a href={getWhatsAppLink(contact.whatsapp)} className="farm-text-link">
                <T>Ask on WhatsApp</T>
                <ArrowUpRight size={17} />
              </a>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}
