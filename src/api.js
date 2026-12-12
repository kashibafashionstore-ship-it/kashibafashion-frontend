const BASE = import.meta.env.VITE_API_URL || 'https://kashibafashion-backend.vercel.app/api'
export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('pos_token')
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...(import.meta.env.VITE_API_KEY && { 'x-api-key': import.meta.env.VITE_API_KEY }) },
    body: body && JSON.stringify(body),
  })
  const json = await res.json()
  if (res.status === 401 && token) logout()
  if (!res.ok) throw new Error(json.error?.message || 'Request failed')
  return json
}
export function logout() {
  ;['pos_token', 'pos_user', 'pos_cart_v2', 'pos_completed', 'pos_receipt_no', 'pos_current_seller'].forEach((k) => localStorage.removeItem(k))
  location.hash = '/'
  location.reload()
}
export const getUser = () => JSON.parse(localStorage.getItem('pos_user') || 'null')
export const withId = (x) => ({ ...x, id: x._id })
export const toShop = (s) => ({ name: s.shopName, address: s.address, phone: s.phone, thanks: s.thankYouMessage, width: s.receiptWidth })
export const fail = (e) => window.alert(e.message)
