export function matchesFaqSearch(faq, query, translate = (value) => value) {
  const normalized = query.trim().toLocaleLowerCase()
  return (
    !normalized ||
    [faq.question, faq.answer].some((value) =>
      translate(value || '')
        .toLocaleLowerCase()
        .includes(normalized),
    )
  )
}
