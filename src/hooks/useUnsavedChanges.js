import { useLanguage } from '../i18n/Language'
import { useCallback, useEffect, useRef } from 'react'
import { useBlocker } from 'react-router-dom'
import { shouldBlockSettingsNavigation } from '../utils/settingsNavigation'

export const useUnsavedChanges = (dirty) => {
  const { t } = useLanguage()
  const allowLogout = useRef(false)
  const shouldBlock = useCallback(
    ({ currentLocation, nextLocation }) =>
      !allowLogout.current && shouldBlockSettingsNavigation(dirty, currentLocation, nextLocation),
    [dirty],
  )
  const blocker = useBlocker(shouldBlock)

  useEffect(() => {
    allowLogout.current = false
    if (!dirty) return undefined
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    const confirmLogout = (event) => {
      if (window.confirm(t('You have unsaved settings. Log out and discard your changes?')))
        allowLogout.current = true
      else event.preventDefault()
    }
    window.addEventListener('admin-before-logout', confirmLogout)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('admin-before-logout', confirmLogout)
    }
  }, [dirty, t])

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm(t('You have unsaved settings. Leave this page and discard your changes?')))
      blocker.proceed()
    else blocker.reset()
  }, [blocker, t])
}
