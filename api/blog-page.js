import { DEFAULT_SITE_SETTINGS } from '../src/data/defaultSiteSettings.js'
import { BLOG_CATEGORIES, CATEGORY_MAP, READING_TIME_LABEL } from '../src/data/blogData.js'
import { mergeSettings } from '../src/utils/mergeSettings.js'
import { pageCopy, pageMetadata, contentText } from '../src/utils/siteContent.js'
import { routeHtml } from '../src/utils/staticSeo.js'
import { localizedPath } from '../src/utils/localePaths.js'
import {
  canonicalUrl,
  escapeHtml,
  jsonLd,
  siteOrigin,
  structuredData,
} from '../src/utils/seoMetadata.js'
import { translate } from '../src/i18n/translate.js'
import { readFile } from 'node:fs/promises'

const PAGE_SIZE = 9
const DEFAULT_API_BASE = 'https://myshop-1sp3.onrender.com/api'
let template

const loadBuiltTemplate = () =>
  (template ||= readFile(new URL('../dist/index.html', import.meta.url), 'utf8').catch((error) => {
    template = null
    throw error
  }))

const apiEndpoint = (value) => {
  const base = (value || DEFAULT_API_BASE).replace(/\/+$/, '')
  return /\/api$/i.test(base) ? base : `${base}/api`
}

const plainText = (value) =>
  String(value || '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|h[1-6]|li|div|blockquote|section|pre)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim()

const safeImageUrl = (value, endpoint) => {
  if (typeof value !== 'string' || !value.trim()) return ''
  try {
    const url = new URL(value, endpoint.replace(/\/api$/i, '') + '/')
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : ''
  } catch {
    return ''
  }
}

const positivePage = (value) =>
  value === undefined
    ? 1
    : typeof value === 'string' &&
        /^\d+$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) > 0
      ? Number(value)
      : null

const validDate = (value) => {
  if (typeof value !== 'string' || !value.trim()) return ''
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? date.toISOString() : ''
}

export function createBlogPageHandler({
  fetcher = fetch,
  loadTemplate = loadBuiltTemplate,
  apiBase,
  siteBase,
} = {}) {
  return async function handler(request, response) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD')
      return response.status(405).end()
    }

    const locale = request.query.lang === 'ur' ? 'ur' : 'en'
    const kind = request.query.kind || 'index'
    const slug = request.query.slug
    const base = siteOrigin(siteBase || process.env.VITE_SITE_URL)
    const endpoint = apiEndpoint(
      apiBase || process.env.API_BASE_URL || process.env.VITE_API_BASE_URL,
    )
    const page = positivePage(request.query.page)
    const search = typeof request.query.search === 'string' ? request.query.search.trim() : ''
    const categoryFilter =
      typeof request.query.category === 'string' ? request.query.category.trim() : ''
    const invalidFilterShape =
      (request.query.search !== undefined && typeof request.query.search !== 'string') ||
      (request.query.category !== undefined && typeof request.query.category !== 'string')

    const send = (status, html, cacheControl = 'no-store') => {
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.setHeader('Cache-Control', cacheControl)
      return request.method === 'HEAD'
        ? response.status(status).end()
        : response.status(status).send(html)
    }

    let shell
    try {
      shell = await loadTemplate()
      if (
        (kind !== 'index' && kind !== 'category' && kind !== 'article') ||
        (kind !== 'index' &&
          (typeof slug !== 'string' ||
            slug.length > 220 ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) ||
        (kind === 'category' && !CATEGORY_MAP[slug]) ||
        (kind !== 'article' && page === null) ||
        (kind === 'index' &&
          (invalidFilterShape ||
            search.length > 100 ||
            (categoryFilter && !BLOG_CATEGORIES.some((item) => item.slug === categoryFilter))))
      ) {
        response.setHeader('X-Robots-Tag', 'noindex, follow')
        return send(
          404,
          routeHtml(shell, '/blog', base, {
            title: 'Page not found',
            description: 'This farming guide page could not be found.',
            noIndex: true,
            locale,
          }),
        )
      }

      const options = {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/json' },
      }
      const settingsRequest = fetcher(`${endpoint}/site-settings`, options)
      const query = new URLSearchParams({ page: String(page || 1), limit: String(PAGE_SIZE) })
      if (kind === 'category') query.set('category', slug)
      if (kind === 'index' && categoryFilter) query.set('category', categoryFilter)
      if (kind === 'index' && search) query.set('search', search)

      const contentUrl =
        kind === 'article'
          ? `${endpoint}/blog/${encodeURIComponent(slug)}`
          : `${endpoint}/blog?${query}`
      const [settingsResponse, contentResponse] = await Promise.all([
        settingsRequest,
        fetcher(contentUrl, options),
      ])
      if (!settingsResponse.ok || !contentResponse.ok) {
        if (kind === 'article' && contentResponse.status === 404) {
          response.setHeader('X-Robots-Tag', 'noindex, follow')
          return send(
            404,
            routeHtml(shell, localizedPath(`/blog/${slug}`, locale), base, {
              title: 'Article not found',
              description: 'This farming guide could not be found.',
              noIndex: true,
              locale,
            }),
          )
        }
        throw new Error('Public blog content unavailable')
      }

      const [settingsPayload, contentPayload] = await Promise.all([
        settingsResponse.json(),
        contentResponse.json(),
      ])
      const settings = mergeSettings(
        DEFAULT_SITE_SETTINGS,
        settingsPayload?.data && typeof settingsPayload.data === 'object'
          ? settingsPayload.data
          : {},
      )
      const t = (value) => translate(value, locale, settings.urduTranslations)
      const text = (value) => escapeHtml(contentText(value, locale, settings))
      const blogPath = localizedPath('/blog', locale)
      let path = blogPath
      let title
      let description
      let image = ''
      let visibleTitle
      let visibleIntro
      let content
      let schema
      let noIndex = Boolean(search || categoryFilter || page > 1)

      if (kind === 'article') {
        const article = contentPayload?.data
        if (!article || typeof article.title !== 'string') throw new Error('Invalid blog article')
        if (typeof article.slug === 'string' && article.slug !== slug) {
          response.setHeader(
            'Location',
            localizedPath(`/blog/${encodeURIComponent(article.slug)}`, locale),
          )
          response.setHeader('Cache-Control', 'public, s-maxage=300')
          return response.status(308).end()
        }
        path = localizedPath(`/blog/${encodeURIComponent(article.slug || slug)}`, locale)
        const translation = locale === 'ur' ? article.translations?.ur || {} : {}
        visibleTitle = contentText(translation.title || article.title, locale, settings)
        visibleIntro = contentText(
          translation.introduction || article.introduction,
          locale,
          settings,
        )
        title =
          contentText(translation.metaTitle || article.metaTitle, locale, settings) || visibleTitle
        description =
          contentText(translation.metaDescription || article.metaDescription, locale, settings) ||
          visibleIntro
        image = safeImageUrl(article.featuredImage, endpoint)
        const articleFaqs =
          (locale === 'ur' && translation.faqs?.length ? translation.faqs : article.faqs) || []
        const body = plainText(
          locale === 'ur' && translation.content ? translation.content : article.content,
        )
        const paragraphs = body
          .split('\n')
          .filter(Boolean)
          .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
          .join('')
        const faqMarkup = articleFaqs.length
          ? `<section class="blog-faqs"><h2 class="blog-section-title">${escapeHtml(t('Questions and answers'))}</h2>${articleFaqs
              .map(
                (faq) =>
                  `<article class="blog-faq-item"><h3 class="blog-faq-question">${text(faq.question)}</h3><p class="blog-faq-answer">${text(faq.answer)}</p></article>`,
              )
              .join('')}</section>`
          : ''
        const publishedAt = validDate(article.publishedAt)
        const categoryInfo = CATEGORY_MAP[article.category]
        const articleCategory = categoryInfo
          ? `<a class="blog-article-category" href="${localizedPath(`/blog/category/${article.category}`, locale)}">${escapeHtml(t(locale === 'ur' ? categoryInfo.labelUr : categoryInfo.label))}</a>`
          : ''
        const relatedMarkup = (article.related || [])
          .filter((item) => typeof item.slug === 'string' && item.slug)
          .map((item) => {
            const relatedUrl = localizedPath(`/blog/${encodeURIComponent(item.slug)}`, locale)
            return `<article class="blog-card"><div class="blog-card-body"><h3 class="blog-card-title"><a href="${relatedUrl}">${text(item.title)}</a></h3><a class="blog-card-read-link" href="${relatedUrl}">${escapeHtml(t('Read guide'))} <span aria-hidden="true">↗</span></a></div></article>`
          })
          .join('')
        const publishedMeta = publishedAt
          ? `<span class="blog-article-meta-item"><time datetime="${escapeHtml(publishedAt)}">${escapeHtml(publishedAt.slice(0, 10))}</time></span>`
          : ''
        const readingMeta = article.readingTime
          ? `<span class="blog-article-meta-item">${escapeHtml(READING_TIME_LABEL(article.readingTime, locale))}</span>`
          : ''
        const categorySidebar = [
          `<a class="blog-sidebar-category" href="${blogPath}">${escapeHtml(t('All Articles'))}</a>`,
          ...BLOG_CATEGORIES.map(
            (category) =>
              `<a class="blog-sidebar-category" href="${localizedPath(`/blog/category/${category.slug}`, locale)}">${escapeHtml(t(locale === 'ur' ? category.labelUr : category.label))}</a>`,
          ),
        ].join('')
        content = `<main class="blog-article-page"><div class="container-premium blog-article-shell"><nav aria-label="${escapeHtml(t('Breadcrumb'))}" class="blog-breadcrumb"><a href="${localizedPath('/', locale)}">${escapeHtml(t('Home'))}</a> · <a href="${blogPath}">${escapeHtml(t('Knowledge Hub'))}</a>${categoryInfo ? ` · <a href="${localizedPath(`/blog/category/${article.category}`, locale)}">${escapeHtml(t(locale === 'ur' ? categoryInfo.labelUr : categoryInfo.label))}</a>` : ''} · <span class="blog-breadcrumb-current">${escapeHtml(visibleTitle)}</span></nav><div class="blog-article-layout"><article class="blog-article-main"><header class="blog-article-header">${articleCategory}<h1 class="blog-article-title">${escapeHtml(visibleTitle)}</h1>${visibleIntro ? `<p class="blog-article-deck">${escapeHtml(visibleIntro)}</p>` : ''}<div class="blog-article-meta">${article.author ? `<span class="blog-article-meta-item">${text(article.author)}</span>` : ''}${publishedMeta}${readingMeta}</div></header>${image ? `<figure class="blog-article-hero-image"><img src="${escapeHtml(image)}" alt="${text(article.featuredImageAlt || visibleTitle)}" width="1200" height="675" loading="eager" decoding="async" fetchpriority="high"></figure>` : ''}${paragraphs ? `<div class="blog-article-content">${paragraphs}</div>` : ''}${faqMarkup}${relatedMarkup ? `<section class="blog-related-section"><h2 class="blog-section-title">${escapeHtml(t('Related Articles'))}</h2><div class="blog-grid blog-related-grid">${relatedMarkup}</div></section>` : ''}<p><a class="blog-cta-btn" href="${localizedPath('/contact', locale)}">${escapeHtml(t('Contact'))}</a></p></article><aside class="blog-sidebar" aria-label="${escapeHtml(t('Article sidebar'))}"><div class="blog-cta-box"><h3>${escapeHtml(t('Have a farming question?'))}</h3><p>${escapeHtml(t('Contact our team for crop advice and product recommendations.'))}</p><a class="blog-cta-btn" href="${localizedPath('/contact', locale)}">${escapeHtml(t('Contact'))}</a></div><div class="blog-sidebar-box"><h3>${escapeHtml(t('Categories'))}</h3><nav aria-label="${escapeHtml(t('Blog categories'))}">${categorySidebar}</nav></div></aside></div></div></main>`
        schema = structuredData({
          settings,
          siteUrl: base,
          canonical: canonicalUrl(base, path),
          title,
          description,
          locale,
          article: {
            publishedTime: article.publishedAt,
            modifiedTime: article.lastUpdatedAt || article.updatedAt,
            author: article.author,
            image,
            keywords: article.keywords,
          },
          faqSchema: articleFaqs.map((faq) => ({
            question: contentText(faq.question, locale, settings),
            answer: contentText(faq.answer, locale, settings),
          })),
        })
      } else {
        let articles
        let pagination
        if (!Array.isArray(contentPayload?.data)) throw new Error('Invalid blog list response')
        articles = contentPayload.data
        pagination = contentPayload.pagination || {}
        const categorySlug = kind === 'category' ? slug : categoryFilter
        const category = categorySlug ? CATEGORY_MAP[categorySlug] : null
        if (kind === 'category') {
          visibleTitle = contentText(
            locale === 'ur' ? category.labelUr : category.label,
            locale,
            settings,
          )
          visibleIntro = contentText(category.description, locale, settings)
          title = `${visibleTitle} – ${t('Agriculture Knowledge Hub')} | ${settings.siteName}`
          description = visibleIntro
          path = localizedPath(`/blog/category/${slug}`, locale)
        } else {
          const metadata = pageMetadata(settings, '/blog', locale)
          const copy = pageCopy(settings, '/blog', locale)
          visibleTitle = copy.heading || metadata.title
          visibleIntro = copy.intro || metadata.description
          title = metadata.title
          description = metadata.description
          if (category) path = blogPath
        }

        const activeCategory = kind === 'category' ? slug : categoryFilter
        const categoryLinks = [
          `<a class="blog-category-pill${!activeCategory ? ' is-active' : ''}" href="${blogPath}">${escapeHtml(t('All Topics'))}</a>`,
          ...BLOG_CATEGORIES.map(
            (item) =>
              `<a class="blog-category-pill${activeCategory === item.slug ? ' is-active' : ''}" href="${localizedPath(`/blog/category/${item.slug}`, locale)}">${escapeHtml(t(locale === 'ur' ? item.labelUr : item.label))}</a>`,
          ),
        ].join('')
        const articleCards = articles
          .filter((article) => typeof article.slug === 'string' && article.slug)
          .map((article, index) => {
            const translatedTitle =
              locale === 'ur' && article.translations?.ur?.title
                ? article.translations.ur.title
                : article.title
            const translatedIntro =
              locale === 'ur' && article.translations?.ur?.introduction
                ? article.translations.ur.introduction
                : article.introduction
            const articleUrl = localizedPath(`/blog/${encodeURIComponent(article.slug)}`, locale)
            const categoryInfo = CATEGORY_MAP[article.category]
            const articleImage = safeImageUrl(article.featuredImage, endpoint)
            const publishedDate = validDate(article.publishedAt)
            const featuredClass = index === 0 && article.featured ? ' blog-card--featured' : ''
            return `<article class="blog-card${featuredClass}">${articleImage ? `<a class="blog-card-image-link" href="${articleUrl}" tabindex="-1" aria-hidden="true"><div class="blog-card-image"><img class="blog-card-img" src="${escapeHtml(articleImage)}" alt="${text(article.featuredImageAlt || translatedTitle)}" width="640" height="360" loading="lazy" decoding="async"></div></a>` : ''}<div class="blog-card-body">${categoryInfo ? `<a class="blog-card-category" href="${localizedPath(`/blog/category/${article.category}`, locale)}">${escapeHtml(t(locale === 'ur' ? categoryInfo.labelUr : categoryInfo.label))}</a>` : ''}<h2 class="blog-card-title"><a href="${articleUrl}">${text(translatedTitle)}</a></h2>${translatedIntro ? `<p class="blog-card-intro">${text(translatedIntro)}</p>` : ''}<div class="blog-card-meta">${publishedDate ? `<span class="blog-card-meta-item"><time datetime="${escapeHtml(publishedDate)}">${escapeHtml(publishedDate.slice(0, 10))}</time></span>` : ''}${article.readingTime ? `<span class="blog-card-meta-item">${escapeHtml(READING_TIME_LABEL(article.readingTime, locale))}</span>` : ''}</div><a class="blog-card-read-link" href="${articleUrl}">${escapeHtml(t('Read guide'))} <span aria-hidden="true">↗</span></a></div></article>`
          })
          .join('')
        const currentPage = Number(pagination.currentPage || page || 1)
        const totalPages = Number(pagination.totalPages || 1)
        const pageLink = (target, label) => {
          const params = new URLSearchParams()
          if (categoryFilter && kind === 'index') params.set('category', categoryFilter)
          if (search && kind === 'index') params.set('search', search)
          if (target > 1) params.set('page', String(target))
          const basePath = kind === 'category' ? path : blogPath
          return `<a class="blog-pagination-btn" href="${basePath}${params.size ? `?${params}` : ''}">${escapeHtml(t(label))}</a>`
        }
        const paginationMarkup =
          Number.isSafeInteger(currentPage) && Number.isSafeInteger(totalPages) && totalPages > 1
            ? `<nav aria-label="${escapeHtml(t('Pagination'))}" class="blog-pagination">${currentPage > 1 ? pageLink(currentPage - 1, 'Previous page') : ''}${currentPage < totalPages ? pageLink(currentPage + 1, 'Next page') : ''}</nav>`
            : ''
        const searchForm =
          kind === 'index'
            ? `<form class="page-header-search blog-landing-search" role="search" action="${blogPath}" method="get"><div class="blog-search-inner"><input type="search" name="search" maxlength="100" value="${escapeHtml(search)}" placeholder="${escapeHtml(t('Search articles'))}" aria-label="${escapeHtml(t('Search articles'))}"><button type="submit" class="blog-search-btn" aria-label="${escapeHtml(t('Search'))}">⌕</button></div></form>`
            : ''
        content = `<section class="page-header ${kind === 'category' ? 'blog-category-hero' : 'blog-landing-hero'}"><div class="container-premium page-header-content ${kind === 'category' ? 'blog-category-hero-content' : 'blog-landing-content'}"><nav aria-label="${escapeHtml(t('Breadcrumb'))}" class="page-header-breadcrumb"><a href="${localizedPath('/', locale)}">${escapeHtml(t('Home'))}</a> · <a href="${blogPath}">${escapeHtml(t('Knowledge Hub'))}</a>${category ? ` · ${escapeHtml(t(locale === 'ur' ? category.labelUr : category.label))}` : ''}</nav><div class="page-header-eyebrow">${escapeHtml(t(kind === 'category' ? 'Farming topic' : 'Practical knowledge for better farming'))}</div><h1>${escapeHtml(visibleTitle)}</h1><p class="page-header-description">${escapeHtml(visibleIntro)}</p>${searchForm}</div></section><main class="container-premium section-padding blog-index-main"><nav aria-label="${escapeHtml(t('Blog categories'))}" class="blog-category-nav">${categoryLinks}</nav><div class="blog-results-heading"><h2>${escapeHtml(t(search ? 'Search results' : 'Latest farming guides'))}</h2>${pagination.totalItems ? `<span>${escapeHtml(String(pagination.totalItems))} ${escapeHtml(t('guides'))}</span>` : ''}</div>${articleCards ? `<section class="blog-grid">${articleCards}</section>` : `<p class="blog-empty-state">${escapeHtml(t('No articles found'))}</p>`}${paginationMarkup}<section class="blog-index-cta"><div><p class="blog-index-cta-title">${escapeHtml(t('Have a farming question?'))}</p><p class="blog-index-cta-copy">${escapeHtml(t('Contact our team for crop advice and product recommendations.'))}</p></div><a class="blog-cta-btn" href="${localizedPath('/contact', locale)}">${escapeHtml(t('Contact'))}</a></section></main>`
        schema = structuredData({
          settings,
          siteUrl: base,
          canonical: canonicalUrl(base, path),
          title,
          description,
          locale,
        })
        schema['@graph'].push({
          '@type': 'CollectionPage',
          '@id': `${canonicalUrl(base, path)}#collection`,
          name: title,
          description,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: articles.map((article, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: canonicalUrl(
                base,
                localizedPath(`/blog/${encodeURIComponent(article.slug)}`, locale),
              ),
              name: contentText(
                locale === 'ur' && article.translations?.ur?.title
                  ? article.translations.ur.title
                  : article.title,
                locale,
                settings,
              ),
            })),
          },
        })
      }

      const canonical = canonicalUrl(base, path)
      const html = routeHtml(shell, path, base, {
        title,
        description,
        image,
        schema,
        ogType: kind === 'article' ? 'article' : 'website',
        articlePublishedTime:
          kind === 'article' ? validDate(contentPayload?.data?.publishedAt) : '',
        locale,
        settings,
        content,
        canonical,
        noIndex,
      }).replace(
        '</body>',
        `<script id="bsc-site-settings" type="application/json">${jsonLd(settings)}</script></body>`,
      )
      if (noIndex) response.setHeader('X-Robots-Tag', 'noindex, follow')
      return send(
        200,
        html,
        noIndex ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
      )
    } catch {
      response.setHeader('X-Robots-Tag', 'noindex, follow')
      response.setHeader('Retry-After', '30')
      const html = shell
        ? routeHtml(shell, localizedPath('/blog', locale), base, {
            title: 'Temporarily unavailable',
            description: 'Please try again shortly.',
            noIndex: true,
            locale,
          })
        : '<!doctype html><html lang="' +
          locale +
          '"><meta name="robots" content="noindex"><title>Temporarily unavailable</title><body>Please try again shortly.</body></html>'
      return send(503, html)
    }
  }
}

export default createBlogPageHandler()
