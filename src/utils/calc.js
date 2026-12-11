// All money maths is done in integer paise to avoid floating point errors.
const toPaise = (v) => Math.round((Number(v) || 0) * 100)

export function computeTotals(cart) {
  const totalP = cart.reduce(
    (sum, item) => sum + toPaise(item.price) * (Number(item.qty) || 0),
    0,
  )
  return {
    total: totalP / 100,
    itemCount: cart.reduce((n, i) => n + (Number(i.qty) || 0), 0),
    lines: cart.length,
  }
}

export const lineTotal = (item) =>
  Math.round(toPaise(item.price) * (Number(item.qty) || 0)) / 100
