import { useEffect, useState } from 'react'
import { api } from '../api'
import Spinner from '../components/Spinner'
const box = 'h-12 w-full rounded-xl border border-gray-200 bg-white px-3'
export default function AuthPage() {
  const [signup, setSignup] = useState(false)
  const [f, setF] = useState({ name: '', mobile: '', password: '', role: 'seller', code: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [signupAllowed, setSignupAllowed] = useState(true)
  useEffect(() => {
    // Public endpoint (no token). If it fails, keep the previous behaviour (signup shown).
    api('/auth/signup-status').then((r) => {
      const on = r.data?.signupEnabled !== false
      setSignupAllowed(on)
      if (!on) setSignup(false)
    }).catch(() => {})
  }, [])
  const input = (k, label, type = 'text', extra = {}) => <input className={box} type={type} placeholder={label} aria-label={label} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...extra} />
  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      const r = await api(`/auth/${signup && signupAllowed ? 'signup' : 'login'}`, 'POST', f)
      localStorage.setItem('pos_token', r.token)
      localStorage.setItem('pos_user', JSON.stringify(r.user))
      location.hash = '/'
      location.reload()
    } catch (err) { setError(err.message); setLoading(false) }
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 p-4 pt-16">
      <h1 className="text-xl font-bold">{signup ? 'Sign up' : 'Log in'}</h1>
      {signup && <>
        <select className={box} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="seller">Seller</option><option value="admin">Admin</option></select>
        {input('name', 'Name')}
        {f.role === 'admin' && input('code', 'Admin code (not needed for first admin)', 'password')}
      </>}
      {input('mobile', 'Mobile number (10 digits)', 'tel', { inputMode: 'numeric', autoComplete: 'tel', maxLength: 14 })}
      {input('password', 'Password (8+ characters)', 'password')}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 font-semibold text-white disabled:opacity-70">{loading && <Spinner />}{loading ? (signup ? 'Creating account…' : 'Logging in…') : signup ? 'Create account' : 'Log in'}</button>
      {(signupAllowed || signup) && <button type="button" className="w-full text-sm text-green-700" onClick={() => setSignup(!signup)}>{signup ? 'Have an account? Log in' : 'New here? Sign up'}</button>}
    </form>
  )
}
