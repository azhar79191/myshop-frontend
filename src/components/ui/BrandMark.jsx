import LogoImage from './LogoImage'
import { useSiteSettings } from '../../hooks/useSiteSettings'

const BrandMark = ({ label = 'Bismillah Spray Center logo', size = 48 }) => {
  const { siteLogo } = useSiteSettings()
  return <LogoImage src={siteLogo} label={label} size={size} />
}

export default BrandMark
