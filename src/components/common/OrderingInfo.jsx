import { MapPin, Truck, Store } from 'lucide-react'
import { T } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
export default function OrderingInfo() {
  const { deliveryAreas, deliveryDetails, collectionDetails } = useSiteSettings()
  return (
    <section className="ordering-info workflow-card">
      <h2>
        <T>Collection and delivery</T>
      </h2>
      <dl>
        {[
          [MapPin, 'Delivery areas', deliveryAreas],
          [Truck, 'Delivery arrangements', deliveryDetails],
          [Store, 'Shop collection', collectionDetails],
        ].map(([Icon, title, value]) => (
          <div key={title}>
            <dt>
              <Icon size={18} aria-hidden="true" />
              <T>{title}</T>
            </dt>
            <dd>
              <T>{value}</T>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
