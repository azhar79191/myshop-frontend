export const shouldBlockSettingsNavigation = (dirty, currentLocation, nextLocation) =>
  dirty && currentLocation.pathname !== nextLocation.pathname
