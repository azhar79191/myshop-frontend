import { useSiteSettingsContext } from '../contexts/DataContext'

export const useSiteSettings = () => useSiteSettingsContext().siteSettings

export default useSiteSettings
