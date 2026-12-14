import { BookOpen, Bug, CalendarDays, FlaskConical, Leaf, Sprout, Wheat } from 'lucide-react'

const icons = {
  'crop-guides': Wheat,
  'pest-control': Bug,
  fertilizers: FlaskConical,
  'plant-diseases': Leaf,
  seeds: Sprout,
  'seasonal-farming': CalendarDays,
}

export default function BlogCategoryIcon({ slug, size = 15, className = '' }) {
  const Icon = icons[slug] || BookOpen
  return <Icon size={size} className={className} aria-hidden="true" />
}
