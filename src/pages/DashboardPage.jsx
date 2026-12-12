import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Receipt, Trash2, TrendingUp } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { api, fail, withId } from '../api'
import { formatDate, formatTime, money } from '../utils/format'

const PERIODS = [
  { key: 'today', label: 'Today', days: 1 },
  { key: 'week', label: '1 Week', days: 7 },
  { key: 'month', label: '1 Month', days: 30 },
  { key: 'year', label: '1 Year', days: 365 },
  { key: 'all', label: 'All time', days: null },
]
const NO_SELLER = '__none__'

const startOfPeriod = (days) => {
  if (!days) return null
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - (days - 1)) // today counts as day 1
  return d
}

export default function DashboardPage() {
  const [sales, setSales] = useState([])
  const [sellers, setSellers] = useState([])
  const [period, setPeriod] = useState('today')
  useEffect(() => { api('/sellers').then((r) => setSellers(r.data.map((s) => s.name))).catch(fail) }, [])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let stale = false
    setLoading(true)
    const minWait = new Promise((r) => setTimeout(r, 400)) // keep the loader visible long enough to notice
    Promise.all([api(`/sales?period=${period}&limit=1000`), minWait])
      .then(([r]) => { if (!stale) setSales(r.receipts.map((s) => ({ ...withId(s), seller: s.sellerName }))) })
      .catch(fail)
      .finally(() => { if (!stale) setLoading(false) })
    return () => { stale = true }
  }, [period])
  const onDelete = (id) => api(`/receipts/${id}`, 'DELETE').then(() => setSales((l) => l.filter((x) => x.id !== id))).catch(fail)

  const [seller, setSeller] = useState('all')
  const [openId, setOpenId] = useState(null)

  // seller names that exist in the list or in saved bills
  const sellerNames = useMemo(() => {
    const set = new Set(sellers)
    sales.forEach((s) => s.seller && set.add(s.seller))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [sellers, sales])

  const filtered = useMemo(() => {
    const from = startOfPeriod(PERIODS.find((p) => p.key === period).days)
    return sales
      .filter((s) => !from || new Date(s.date) >= from)
      .filter((s) =>
        seller === 'all' ? true : seller === NO_SELLER ? !s.seller : s.seller === seller,
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [sales, period, seller])

  const stats = useMemo(() => {
    const total = filtered.reduce((n, s) => n + s.total, 0)
    const items = filtered.reduce((n, s) => n + s.itemCount, 0)
    return { total, bills: filtered.length, items, avg: filtered.length ? total / filtered.length : 0 }
  }, [filtered])

  const bySeller = useMemo(() => {
    const m = new Map()
    filtered.forEach((s) => {
      const k = s.seller || 'No seller'
      const e = m.get(k) || { name: k, bills: 0, total: 0 }
      e.bills += 1
      e.total += s.total
      m.set(k, e)
    })
    return [...m.values()].sort((a, b) => b.total - a.total)
  }, [filtered])

  const maxSeller = Math.max(1, ...bySeller.map((e) => e.total))

  const chip = (active) =>
    `h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-medium ${
      active ? 'border-green-600 bg-green-600 text-white' : 'border-gray-200 bg-white text-gray-700'
    }`

  const remove = (s) => {
    if (window.confirm(`Delete bill #${s.receiptNo} (${money(s.total)}) from history?`)) onDelete(s.id)
  }

  return (
    <div className="screen-only min-h-full bg-gray-50">
      <PageHeader title="Sales dashboard" />

      <div className="mx-auto max-w-3xl space-y-3 p-3 pb-10 sm:p-4">
        {/* Filters */}
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0">
          {PERIODS.map((p) => (
            <button key={p.key} aria-busy={period === p.key && loading} onClick={() => setPeriod(p.key)} className={chip(period === p.key)}>
              <span className="inline-flex items-center gap-2">
                {period === p.key && loading && (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {p.label}
              </span>
            </button>
          ))}
        </div>
        <select
          value={seller}
          onChange={(e) => setSeller(e.target.value)}
          aria-label="Filter by seller"
          className="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-base font-medium outline-none focus:border-green-500"
        >
          <option value="all">All sellers</option>
          {sellerNames.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
          <option value={NO_SELLER}>No seller</option>
        </select>

        {loading ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading dashboard">
            <div className="grid animate-pulse grid-cols-2 gap-2.5">
              <div className="col-span-2 h-24 rounded-2xl bg-green-200" />
              <div className="h-16 rounded-2xl border border-gray-200 bg-white" />
              <div className="h-16 rounded-2xl border border-gray-200 bg-white" />
              <div className="col-span-2 h-16 rounded-2xl border border-gray-200 bg-white" />
            </div>
            <div className="animate-pulse space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-2xl border border-gray-200 bg-white" />
              ))}
            </div>
          </div>
        ) : (<>
        {/* Summary */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="col-span-2 rounded-2xl bg-green-600 p-4 text-white">
            <div className="flex items-center gap-1.5 text-sm opacity-90">
              <TrendingUp size={16} /> Total sales
            </div>
            <div className="mt-1 text-3xl font-extrabold" data-testid="total">{money(stats.total)}</div>
          </div>
          {[
            ['Bills', stats.bills],
            ['Items sold', stats.items],
          ].map(([l, v]) => (
            <div key={l} className="rounded-2xl border border-gray-200 bg-white p-3">
              <div className="text-xs text-gray-500">{l}</div>
              <div className="text-xl font-bold">{v}</div>
            </div>
          ))}
          <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-3">
            <div className="text-xs text-gray-500">Average bill</div>
            <div className="text-xl font-bold">{money(stats.avg)}</div>
          </div>
        </div>

        {/* By seller */}
        {bySeller.length > 0 && (
          <section className="rounded-2xl border border-gray-200 bg-white p-3">
            <h2 className="mb-2 text-sm font-bold">Sales by seller</h2>
            <ul className="space-y-2.5">
              {bySeller.map((e) => (
                <li key={e.name}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold">{e.name}</span>
                    <span>
                      <span className="text-gray-500">{e.bills} {e.bills === 1 ? 'bill' : 'bills'} · </span>
                      <span className="font-bold">{money(e.total)}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-gray-100">
                    <div className="h-2 rounded-full bg-green-600" style={{ width: `${(e.total / maxSeller) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Receipts */}
        <section>
          <h2 className="mb-2 text-sm font-bold">Receipts ({filtered.length})</h2>
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-12 text-center">
              <Receipt size={34} className="text-gray-300" />
              <p className="mt-3 font-semibold text-gray-700">No receipts found</p>
              <p className="mt-1 text-sm text-gray-500">
                Bills appear here after you tap Complete &amp; Print.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((s) => {
                const d = new Date(s.date)
                const open = openId === s.id
                return (
                  <li key={s.id} className="rounded-2xl border border-gray-200 bg-white">
                    <button
                      onClick={() => setOpenId(open ? null : s.id)}
                      className="flex w-full items-center gap-2 p-3 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold">#{s.receiptNo}</div>
                        <div className="truncate text-xs text-gray-500">
                          {formatDate(d)} {formatTime(d)} · {s.seller || 'No seller'}
                        </div>
                      </div>
                      <div className="text-base font-bold">{money(s.total)}</div>
                      {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {open && (
                      <div className="border-t border-gray-100 p-3 text-sm">
                        <ul className="space-y-1">
                          {s.items.map((i, idx) => (
                            <li key={idx} className="flex justify-between gap-2">
                              <span className="min-w-0">{i.name} <span className="text-gray-500">× {i.qty} @ {money(i.price)}</span></span>
                              <span className="shrink-0 font-semibold">{money(i.price * i.qty)}</span>
                            </li>
                          ))}
                        </ul>
                        <button
                          onClick={() => remove(s)}
                          className="mt-3 flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-red-600 active:bg-red-50"
                        >
                          <Trash2 size={16} /> Delete this bill
                        </button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        </>)}
      </div>
    </div>
  )
}
