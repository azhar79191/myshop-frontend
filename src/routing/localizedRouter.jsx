import { forwardRef, useCallback } from 'react'
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  Navigate as RouterNavigate,
  useNavigate as useRouterNavigate,
  useLocation as useRouterLocation,
} from 'react-router-dom'
import { localizedDestination, pathLocale, unlocalizedPath } from '../utils/localePaths'
export * from 'react-router-dom'

// Public navigation retains the language. Admin and relative navigation retain
// React Router's normal semantics, including settings blockers and history.
export const Link = forwardRef(function Link({ to, ...props }, ref) {
  const location = useRouterLocation()
  return (
    <RouterLink
      ref={ref}
      to={localizedDestination(to, pathLocale(location.pathname) || 'en')}
      {...props}
    />
  )
})
export const NavLink = forwardRef(function NavLink({ to, ...props }, ref) {
  const location = useRouterLocation()
  return (
    <RouterNavLink
      ref={ref}
      to={localizedDestination(to, pathLocale(location.pathname) || 'en')}
      {...props}
    />
  )
})
export function Navigate({ to, ...props }) {
  const location = useRouterLocation()
  return (
    <RouterNavigate
      to={localizedDestination(to, pathLocale(location.pathname) || 'en')}
      {...props}
    />
  )
}
export function useNavigate() {
  const navigate = useRouterNavigate()
  const { pathname } = useRouterLocation()
  return useCallback(
    (to, options) =>
      navigate(
        typeof to === 'number' ? to : localizedDestination(to, pathLocale(pathname) || 'en'),
        options,
      ),
    [navigate, pathname],
  )
}
export function useLocation() {
  const location = useRouterLocation()
  return { ...location, pathname: unlocalizedPath(location.pathname) }
}
