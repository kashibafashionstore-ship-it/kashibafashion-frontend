import { useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_SHOP } from '../data/defaults'
import { Eraser, Printer, ShoppingCart, ChevronUp } from 'lucide-react'
import Header from '../components/Header'
import ProductSearch from '../components/ProductSearch'
import CategoryFilter from '../components/CategoryFilter'
import ProductList from '../components/ProductList'
import Cart from '../components/Cart'
import Checkout from '../components/Checkout'
import Receipt from '../components/Receipt'
import SellerSelect from '../components/SellerSelect'
import ProductManagement from '../components/ProductManagement'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import Spinner from '../components/Spinner'
import useLocalStorage from '../hooks/useLocalStorage'
import useToasts from '../hooks/useToasts'
import { api, fail, getUser, toShop, withId } from '../api'
import { computeTotals } from '../utils/calc'
import { money, uid } from '../utils/format'

function useIsDesktop() {
  const q = '(min-width: 1024px)'
  const [v, setV] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const h = () => setV(m.matches)
    m.addEventListener('change', h)
    return () => m.removeEventListener('change', h)
  }, [])
  return v
}

export default function BillingPage() {
  const isDesktop = useIsDesktop()
  // ---- persisted data ----
  const user = getUser()
  const isSeller = user.role === 'seller'
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [shop, setShop] = useState(DEFAULT_SHOP)
  const [receiptWidth, setReceiptWidth] = useState(58)
  const [sellers, setSellers] = useState([])
  const [picked, setSeller] = useLocalStorage('pos_current_seller', '')
  // sellers default to their own name on every receipt but can pick another
  const seller = picked || (isSeller ? user.name : '')
  const [receiptNo, setReceiptNo] = useLocalStorage('pos_receipt_no', 'NEW')
  const saving = useRef(false)
  const [completing, setCompleting] = useState(false)
  const timers = useRef({})
  const pending = useRef({})

  const [loading, setLoading] = useState(true)
  // (re)load products; keeps the spinner visible long enough to be noticed
  const loadProducts = () => {
    setLoading(true)
    const minWait = new Promise((r) => setTimeout(r, 400))
    return Promise.all([api('/products'), minWait])
      .then(([r]) => setProducts(r.data.map(withId)))
      .catch(fail)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadProducts()
    api('/categories').then((r) => setCategories(r.data.map((c) => c.name))).catch(fail)
    api('/settings').then((r) => { setShop(toShop(r.data)); setReceiptWidth(r.data.receiptWidth) }).catch(fail)
    // admins see errors; for seller logins the list is best-effort (falls back to own name)
    api('/sellers').then((r) => setSellers(r.data.map(withId))).catch(isSeller ? () => {} : fail)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSeller])

  // ---- current bill ----
  // kept in localStorage so the bill survives moving between pages / refreshing
  const [cart, saveCart] = useLocalStorage('pos_cart_v2', [])
  const [completed, setCompleted] = useLocalStorage('pos_completed', false)
  const [billDateISO, setBillDateISO] = useLocalStorage('pos_bill_date', () => new Date().toISOString())
  const billDate = useMemo(() => new Date(billDateISO), [billDateISO])
  const setBillDate = (d) => setBillDateISO(d.toISOString())

  // ---- UI ----
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All Products')
  const [cartOpen, setCartOpen] = useState(false)
  const [showProducts, setShowProducts] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const pickCategory = (c) => {
    setCategory(c)
    if (c === 'All Products' && !loading) loadProducts() // tapping "All Products" reloads the full list
  }
  const { toasts, toast } = useToasts()

  const totals = useMemo(() => computeTotals(cart), [cart])
  const setCart = (v) => (completed ? toast('Bill is saved. Tap New Bill', 'error') : saveCart(v))

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter(
      (p) =>
        (category === 'All Products' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q)),
    )
  }, [products, query, category])

  // ---- cart actions (any edit re-opens a completed bill) ----
  const addProduct = (product) => {
    setCart((c) => {
      const existing = c.find((i) => i.productId === product.id)
      if (existing) {
        return c.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [
        ...c,
        { id: uid(), productId: product.id, name: product.name, price: product.price, qty: 1 },
      ]
    })
    toast(`${product.name} added`)
  }

  const decreaseProduct = (product) => {
    setCart((c) =>
      c.flatMap((i) => {
        if (i.productId !== product.id) return [i]
        return i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : [] // last one removes the line
      }),
    )
  }

  const addCustom = ({ name, price, qty }) => {
    setCart((c) => [...c, { id: uid(), productId: null, name, price, qty }])
    toast('Custom item added')
  }

  const updateItem = (id, patch) => {
    setCart((c) => c.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  }

  const removeItem = (id) => {
    setCart((c) => c.filter((i) => i.id !== id))
  }

  // ---- sellers (admin) ----
  const addSeller = (name) => api('/sellers', 'POST', { name }).then((r) => { setSellers((l) => [...l, withId(r.data)]); setSeller(r.data.name) }).catch(fail)
  const removeSeller = (name) => {
    const s = sellers.find((x) => x.name === name)
    if (s && window.confirm(`Remove seller "${name}"?`)) return api(`/sellers/${s.id}`, 'DELETE').then(() => { setSellers((l) => l.filter((x) => x !== s)); setSeller('') }).catch(fail)
  }
  const changeSeller = (name) => (completed ? toast('Bill is saved. Tap New Bill', 'error') : setSeller(name))

  // ---- bill actions ----
  const resetBill = () => {
    saveCart([])
    if (isSeller) setSeller('') // next receipt starts on the seller's own name again
    setReceiptNo('NEW')
    setCompleted(false)
    setBillDate(new Date())
    setCartOpen(false)
  }

  const newBill = () => {
    if (cart.length > 0 && !completed && !window.confirm('Clear the current bill and start a new one?')) {
      return
    }
    resetBill()
  }

  const clearBill = () => {
    if (cart.length === 0) return
    if (window.confirm('Clear all items from this bill?')) {
      resetBill()
      toast('Bill cleared')
    }
  }

  const printNow = (date = new Date()) => {
    setBillDate(date)
    // wait a tick so the print copy re-renders with the fresh timestamp
    setTimeout(() => window.print(), 120)
  }

  const confirmSeller = () =>
    seller || window.confirm('No seller selected – the receipt will print without a seller name. Print anyway?')

  const completeBill = async () => {
    if (cart.length === 0 || saving.current) return
    if (completed) return printNow(billDate)
    if (!confirmSeller()) return
    saving.current = true
    setCompleting(true)
    try {
      const { data } = await api('/receipts', 'POST', {
        sellerName: seller,
        paperWidth: receiptWidth,
        items: cart.map((i) => ({ productId: i.productId || undefined, name: i.name, price: Number(i.price) || 0, qty: Number(i.qty) || 1 })),
      })
      setReceiptNo(data.receiptNo)
      setCompleted(true)
      setShowPreview(false)
      toast('Bill completed & saved')
      printNow(new Date(data.date))
    } catch (e) { fail(e) } finally { saving.current = false; setCompleting(false) }
  }

  const handlePrint = () => (cart.length === 0 ? toast('Add items before printing', 'error') : completeBill())

  // ---- product management (admin) ----
  const addNewProduct = (p) => api('/products', 'POST', p).then((r) => { setProducts((l) => [withId(r.data), ...l]); toast('Product added') }).catch(fail)
  const updateProduct = (id, patch) => {
    setProducts((l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    const body = (pending.current[id] = { ...pending.current[id], ...patch })
    clearTimeout(timers.current[id])
    timers.current[id] = setTimeout(() => {
      if (body.name === '' || body.price === '') return
      delete pending.current[id]
      api(`/products/${id}`, 'PUT', body).catch(fail)
    }, 600)
  }
  const addNewCategory = (name) =>
    api('/categories', 'POST', { name }).then((r) => { setCategories((l) => [...l, r.data.name].sort((a, b) => a.localeCompare(b))); toast('Category added') }).catch(fail)
  const deleteProduct = (id) => api(`/products/${id}`, 'DELETE').then(() => setProducts((l) => l.filter((p) => p.id !== id))).catch(fail)

  // ---- shared bill panel (desktop sidebar + mobile drawer) ----
  const billPanel = (
    <div className="space-y-3 p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">
          Current bill{' '}
          <span className="text-sm font-normal text-gray-500">#{receiptNo}</span>
        </h2>
        <button
          onClick={clearBill}
          disabled={cart.length === 0}
          className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-red-600 active:bg-red-50 disabled:opacity-30"
        >
          <Eraser size={16} /> Clear
        </button>
      </div>
      <SellerSelect
        sellers={[...new Set([...(isSeller ? [user.name] : []), ...sellers.map((s) => s.name)])]}
        value={seller}
        onChange={changeSeller}
        onAdd={addSeller}
        onRemove={removeSeller}
        canManage={!isSeller}
      />
      <Cart cart={cart} onChange={updateItem} onRemove={removeItem} onAddCustom={addCustom} />
      <Checkout
        totals={totals}
        receiptWidth={receiptWidth}
        onReceiptWidthChange={setReceiptWidth}
        completed={completed}
        receiptNo={receiptNo}
        onComplete={completeBill}
        onPreview={() => setShowPreview(true)}
        onPrint={handlePrint}
        onNewBill={newBill}
        hasItems={cart.length > 0}
        busy={completing}
      />
    </div>
  )

  const receiptEl = (
    <Receipt
      shop={shop}
      seller={seller}
      items={cart}
      totals={totals}
      receiptNo={receiptNo}
      date={billDate}
      width={receiptWidth}
    />
  )

  return (
    <>
      {/* Thermal paper size for the print dialog */}
      <style>{`@page { size: ${receiptWidth}mm auto; margin: 0; }`}</style>

      <div className="screen-only flex min-h-full flex-col">
        <Header
          shopName={shop.name}
          onNewBill={newBill}
          onPrint={handlePrint}
          onManageProducts={() => setShowProducts(true)}
          canPrint={cart.length > 0}
          busy={completing}
        />

        <div className="mx-auto flex w-full max-w-[1500px] flex-1 lg:items-start">
          {/* Products */}
          <main className="min-w-0 flex-1 space-y-3 p-3 pb-28 sm:p-4 lg:pb-6">
            <ProductSearch value={query} onChange={setQuery} />
            <CategoryFilter categories={categories} active={category} onChange={pickCategory} loading={loading} />
            <ProductList
              products={visibleProducts}
              loading={loading}
              cart={cart}
              onAdd={addProduct}
              onDecrease={decreaseProduct}
              hasAnyProducts={products.length > 0}
              onManage={() => setShowProducts(true)}
            />
          </main>

          {/* Desktop billing panel */}
          {isDesktop && (
            <aside className="sticky top-[65px] h-[calc(100vh-65px)] w-[420px] shrink-0 overflow-y-auto border-l border-gray-200 bg-gray-50">
              {billPanel}
            </aside>
          )}
        </div>

        {/* Mobile sticky cart bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 p-3 backdrop-blur lg:hidden"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <button
            onClick={() => setCartOpen(true)}
            className="flex h-14 w-full items-center justify-between rounded-2xl bg-green-600 px-4 text-white active:bg-green-700"
          >
            <span className="flex items-center gap-2 font-semibold">
              <span className="relative">
                <ShoppingCart size={22} />
                {totals.itemCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-green-700">
                    {totals.itemCount}
                  </span>
                )}
              </span>
              <span className="ml-2">View bill</span>
            </span>
            <span className="flex items-center gap-1 text-lg font-extrabold">
              {money(totals.total)} <ChevronUp size={18} />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile cart drawer */}
      {cartOpen && !isDesktop && (
        <div className="lg:hidden">
          <Modal title="Bill" onClose={() => setCartOpen(false)} full>
            <div className="bg-gray-50">{billPanel}</div>
          </Modal>
        </div>
      )}

      {showProducts && (
        <ProductManagement
          products={products}
          categories={categories}
          isAdmin={!isSeller}
          onAddCategory={addNewCategory}
          onAdd={addNewProduct}
          onUpdate={updateProduct}
          onDelete={deleteProduct}
          onClose={() => setShowProducts(false)}
        />
      )}

      {showPreview && (
        <Modal
          title="Receipt preview"
          onClose={() => setShowPreview(false)}
          footer={
            <div className="flex gap-2">
              <button
                onClick={() => setReceiptWidth(receiptWidth === 58 ? 80 : 58)}
                className="h-12 rounded-xl border border-gray-200 px-4 text-sm font-semibold"
              >
                {receiptWidth}mm
              </button>
              <button
                onClick={completeBill}
                disabled={completing}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white disabled:opacity-70"
              >
                {completing ? <Spinner /> : <Printer size={18} />} {completing ? 'Saving…' : 'Complete & Print'}
              </button>
            </div>
          }
        >
          <div className="flex justify-center bg-gray-100 p-4">
            <div className="shadow-md">{receiptEl}</div>
          </div>
        </Modal>
      )}

      <Toast toasts={toasts} />

      {/* Print-only copy of the receipt: the only thing that prints */}
      <div id="print-area">{receiptEl}</div>
    </>
  )
}
