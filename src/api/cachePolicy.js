export const hasAuthorizationHeader = (config) =>
  Boolean(
    config.headers?.get?.('Authorization') ||
    config.headers?.Authorization ||
    config.headers?.authorization,
  )

export const isCacheableGet = (config) =>
  config.method?.toLowerCase() === 'get' &&
  !config._skipCache &&
  !hasAuthorizationHeader(config) &&
  /^\/(products|brands|media|gallery|faqs)(\/|\?|$)|^\/testimonials\/approved(?:\?|$)/.test(
    config.url || '',
  ) &&
  !/\/(admin|upload-policy)(\/|\?|$)/.test(config.url || '')
