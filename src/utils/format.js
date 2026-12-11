export const CURRENCY = '₹'

export const money = (n) =>
  `${CURRENCY}${(Number(n) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`

export const pad = (n, len = 2) => String(n).padStart(len, '0')

export const formatDate = (d) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`

export const formatTime = (d) => {
  let h = d.getHours()
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12 || 12
  return `${pad(h)}:${pad(d.getMinutes())} ${ampm}`
}

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

// Receipt number like 20261130-0007 (date + running daily-safe counter)
export const makeReceiptNo = (date, seq) =>
  `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(seq, 4)}`
