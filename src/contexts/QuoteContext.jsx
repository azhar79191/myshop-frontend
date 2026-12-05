import { createContext, useContext, useState } from 'react'
import { normalizeQuoteItems } from '../utils/quoteBasket'
const QuoteContext = createContext(null)
export const QuoteProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      return normalizeQuoteItems(JSON.parse(localStorage.getItem('bsc_quote') || '[]'))
    } catch {
      return []
    }
  })
  const update = (action) =>
    setItems((previous) => {
      const next = normalizeQuoteItems(typeof action === 'function' ? action(previous) : action)
      try {
        localStorage.setItem('bsc_quote', JSON.stringify(next))
      } catch {
        /* Basket remains usable without storage. */
      }
      return next
    })
  const add = (product, size, quantity = 1) =>
    update((previous) => {
      const key = `${product._id}:${size.size}`
      const existing = previous.find((item) => item.key === key)
      return existing
        ? previous.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
          )
        : [
            ...previous,
            {
              key,
              productId: product._id,
              name: product.name,
              image: product.image,
              size: size.size,
              quantity,
            },
          ]
    })
  return <QuoteContext.Provider value={{ items, add, update }}>{children}</QuoteContext.Provider>
}
export const useQuote = () => useContext(QuoteContext)
