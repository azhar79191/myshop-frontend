import { Localized } from '../../i18n/Language'
import { responsiveImage } from '../../utils/responsiveImages'

// A fixed canvas keeps layout stable for square, portrait and landscape artwork.
export default function LogoImage({ src, label = 'Bismillah Spray Center logo', size = 48 }) {
  return (
    <Localized
      as="img"
      {...responsiveImage(src || '/favicon.svg', `${size}px`, [size, size * 2, size * 3])}
      alt={label}
      width={size}
      height={size}
      decoding="async"
      style={{
        width: size,
        height: size,
        minWidth: size,
        flexShrink: 0,
        objectFit: 'contain',
        objectPosition: 'center',
        display: 'block',
      }}
      onError={(event) => {
        if (!event.currentTarget.src.endsWith('/favicon.svg'))
          event.currentTarget.src = '/favicon.svg'
      }}
    />
  )
}
