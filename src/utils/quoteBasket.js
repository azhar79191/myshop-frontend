export const normalizeQuoteItems = (items) => {
  if (!Array.isArray(items)) return []
  const seen = new Set()
  return items
    .filter(
      (item) =>
        item &&
        /^[a-f0-9]{24}$/i.test(item.productId) &&
        typeof item.size === 'string' &&
        item.size.length <= 100 &&
        typeof item.name === 'string',
    )
    .slice(0, 30)
    .map((item) => ({
      key: `${item.productId}:${item.size}`,
      productId: item.productId,
      name: item.name.slice(0, 100),
      image:
        typeof item.image === 'string' && /^(https?:\/\/|\/(?!\/))/.test(item.image)
          ? item.image
          : '',
      size: item.size,
      quantity: Math.min(999, Math.max(1, Math.floor(Number(item.quantity) || 1))),
    }))
    .filter((item) => {
      if (seen.has(item.key)) return false
      seen.add(item.key)
      return true
    })
}
export const quoteMessage = (items) =>
  `Assalamualaikum! Please confirm availability and pricing:\n${items.map((item, i) => `${i + 1}. ${item.name} — ${item.size} × ${item.quantity}`).join('\n')}\nDelivery or collection options, please.`

// A completed submission must not restore removed packs or overwrite later edits.
export const refreshQuoteMetadata = (items, checkedItems) =>
  items.map((item) => {
    const checked = checkedItems.find((row) => row.key === item.key)
    return checked ? { ...item, name: checked.name, image: checked.image } : item
  })
