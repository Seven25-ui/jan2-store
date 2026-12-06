import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { useStoreInfo } from '../storeInfo'
import OrdersManager from './OrdersManager'
import ProductsManager from './ProductsManager'
import CategoriesManager from './CategoriesManager'
import SettingsManager from './SettingsManager'

const tabs = [
  ['orders', 'Orders'],
  ['products', 'Products'],
  ['categories', 'Categories'],
  ['settings', 'Settings'],
]

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(1175, ctx.currentTime + 0.18)
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7)
    osc.start()
    osc.stop(ctx.currentTime + 0.7)
  } catch {
    /* sound is optional */
  }
}

export default function Admin() {
  const info = useStoreInfo()
  const [session, setSession] = useState(undefined)
  const [tab, setTab] = useState('orders')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(0)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  // Live new-order alerts
  useEffect(() => {
    if (!session) return

    const loadPending = async () => {
      const { count } = await supabase
        .from('store_orders')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
      setPending(count ?? 0)
    }
    loadPending()

    const channel = supabase
      .channel('orders-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'store_orders' }, () => {
        beep()
        setTick((t) => t + 1)
        loadPending()
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'store_orders' }, () => {
        setTick((t) => t + 1)
        loadPending()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session])

  // Pending count in the tab title; the normal title comes back when leaving admin
  useEffect(() => {
    const previous = document.title
    document.title = pending > 0 ? `(${pending}) ${info.name} Admin` : `${info.name} Admin`
    return () => {
      document.title = previous
    }
  }, [pending, info.name])

  const login = async (e) => {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
  }

  if (session === undefined) {
    return <div className="min-h-screen bg-neutral-950 text-neutral-400 p-8">Loading...</div>
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-4">
        <form onSubmit={login} className="w-full max-w-sm bg-neutral-900 rounded-2xl p-6 space-y-4">
          <h1 className="text-2xl font-brand font-bold">{info.name} Admin</h1>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400"
            required
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button className="w-full py-2 rounded-lg bg-amber-400 text-black font-bold">Log in</button>
          <a href="#" className="block text-center text-sm text-neutral-400 hover:text-white">
            Back to store
          </a>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-xl font-brand font-bold">{info.name} Admin</h1>
          <div className="flex items-center gap-3 text-sm">
            <a href="#" className="text-neutral-400 hover:text-white">
              View store
            </a>
            <button
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-1 rounded-full bg-neutral-800 hover:bg-neutral-700"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-full flex items-center gap-2 whitespace-nowrap ${
                tab === id ? 'bg-amber-400 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700'
              }`}
            >
              {label}
              {id === 'orders' && pending > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                  {pending}
                </span>
              )}
            </button>
          ))}
        </div>
        {tab === 'orders' && <OrdersManager refreshKey={tick} />}
        {tab === 'products' && <ProductsManager />}
        {tab === 'categories' && <CategoriesManager />}
        {tab === 'settings' && <SettingsManager />}
      </main>
    </div>
  )
}
