import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { api, fail, toShop, withId } from '../api'
import CategoryManager from '../components/CategoryManager'
import Spinner from '../components/Spinner'
import { DEFAULT_SHOP } from '../data/defaults'

const field =
  'h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-base outline-none focus:border-green-500'

function Section({ title, hint, children }) {
  return (
    <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
      <div>
        <h2 className="text-sm font-bold">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

export default function SettingsPage() {
  const [shop, setShop] = useState(DEFAULT_SHOP)
  const [width, setWidth] = useState(58)
  const [sellers, setSellers] = useState([])
  const [newSeller, setNewSeller] = useState('')
  const [signupEnabled, setSignupEnabled] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingSignup, setTogglingSignup] = useState(false)
  const [addingSeller, setAddingSeller] = useState(false)
  const [removingId, setRemovingId] = useState(null)
  useEffect(() => {
    api('/settings').then((r) => { setShop(toShop(r.data)); setWidth(r.data.receiptWidth); setSignupEnabled(r.data.signupEnabled !== false) }).catch(fail)
    api('/sellers').then((r) => setSellers(r.data.map(withId))).catch(fail)
  }, [])
  const set = (k) => (e) => setShop({ ...shop, [k]: e.target.value })
  const payload = (signup = signupEnabled) => ({ shopName: shop.name, address: shop.address, phone: shop.phone, thankYouMessage: shop.thanks, receiptWidth: width, signupEnabled: signup })
  const save = () => {
    setSaving(true)
    return api('/settings', 'PUT', payload()).then(() => window.alert('Saved')).catch(fail).finally(() => setSaving(false))
  }
  // Saves immediately so the login screen reflects the change without pressing Save.
  const toggleSignup = () => {
    const next = !signupEnabled
    setSignupEnabled(next)
    setTogglingSignup(true)
    api('/settings', 'PUT', payload(next)).catch((e) => { setSignupEnabled(!next); fail(e) }).finally(() => setTogglingSignup(false))
  }
  const addSeller = (e) => {
    e.preventDefault()
    if (!newSeller.trim() || addingSeller) return
    setAddingSeller(true)
    api('/sellers', 'POST', { name: newSeller }).then((r) => { setSellers((l) => [...l, withId(r.data)]); setNewSeller('') }).catch(fail).finally(() => setAddingSeller(false))
  }
  const removeSeller = (s) => {
    if (!window.confirm(`Remove seller "${s.name}"?`)) return
    setRemovingId(s.id)
    api(`/sellers/${s.id}`, 'DELETE').then(() => setSellers((l) => l.filter((x) => x.id !== s.id))).catch(fail).finally(() => setRemovingId(null))
  }

  return (
    <div className="screen-only min-h-full bg-gray-50">
      <PageHeader title="Settings" />

      <div className="mx-auto max-w-2xl space-y-3 p-3 pb-10 sm:p-4">
        <Section title="Shop details" hint="Printed at the top of every receipt. Tap Save below.">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-600">Shop name</span>
            <input className={field} value={shop.name} onChange={set('name')} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-600">Address</span>
            <textarea
              rows={2}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-base outline-none focus:border-green-500"
              value={shop.address}
              onChange={set('address')}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-600">Phone</span>
            <input className={field} inputMode="tel" value={shop.phone} onChange={set('phone')} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-600">Thank-you message</span>
            <input className={field} value={shop.thanks} onChange={set('thanks')} />
          </label>
        </Section>

        <Section title="Receipt paper width" hint="Match your thermal printer's paper roll.">
          <div className="flex rounded-xl bg-gray-100 p-1">
            {[58, 80].map((w) => (
              <button
                key={w}
                onClick={() => setWidth(w)}
                className={`h-11 flex-1 rounded-lg text-sm font-semibold ${
                  width === w ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                }`}
              >
                {w}mm
              </button>
            ))}
          </div>
        </Section>

        <Section title="Seller signup" hint="When off, the Sign up option is hidden on the login screen and new accounts cannot be created.">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{signupEnabled ? 'Signup is ON' : 'Signup is OFF'}</span>
            <button
              type="button"
              role="switch"
              aria-checked={signupEnabled}
              aria-label="Allow signup"
              onClick={toggleSignup}
              disabled={togglingSignup}
              className={`relative h-8 w-14 rounded-full transition-colors ${signupEnabled ? 'bg-green-600' : 'bg-gray-300'}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${signupEnabled ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </Section>

        <button onClick={save} disabled={saving} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white disabled:opacity-70">{saving && <Spinner />}{saving ? 'Saving…' : 'Save settings'}</button>

        <CategoryManager />

        <Section title="Sellers" hint="Pick a seller on each bill; it prints on the receipt and feeds the dashboard.">
          <form onSubmit={addSeller} className="flex gap-2">
            <input
              value={newSeller}
              onChange={(e) => setNewSeller(e.target.value)}
              placeholder="New seller name"
              className={`${field} min-w-0 flex-1`}
            />
            <button
              type="submit"
              disabled={addingSeller}
              className="flex h-12 items-center gap-1.5 rounded-xl bg-green-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
            >
              {addingSeller ? <Spinner /> : <Plus size={18} />} Add
            </button>
          </form>

          {sellers.length === 0 ? (
            <p className="text-sm text-gray-500">No sellers yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {sellers.map((n) => (
                <li key={n.id} className="flex items-center justify-between py-1.5">
                  <span className="text-sm font-medium">{n.name}</span>
                  <button
                    onClick={() => removeSeller(n)}
                    disabled={removingId === n.id}
                    aria-label={`Remove ${n.name}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 active:bg-red-50 disabled:opacity-70"
                  >
                    {removingId === n.id ? <Spinner /> : <Trash2 size={18} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}
