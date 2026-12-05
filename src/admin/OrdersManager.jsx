import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { formatPrice } from '../config'

const STATUSES = ['pending', 'paid', 'shipped', 'completed', 'cancelled']
const badge = {
  pending: 'bg-amber-500/20 text-amber-300',
  paid: 'bg-sky-500/20 text-sky-300',
  shipped: 'bg-indigo-500/20 text-indigo-300',
  completed: 'bg-emerald-500/20 text-emerald-300',
  cancelled: 'bg-red-500/20 text-red-300',
}
const payLabel = { cod: 'Cash on Delivery', gcash: 'GCash', maya: 'Maya', bank: 'Bank Transfer' }

export default function OrdersManager({ refreshKey = 0 }) {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')
  const [msg, setMsg] = useState('')

  const load = async () => {
    const { data, error } = await supabase
      .from('store_orders')
      .select('*, store_order_items(*)')
      .order('id', { ascending: false })
    if (error) setMsg(error.message)
    else setOrders(data)
  }

  useEffect(() => {
    load()
  }, [refreshKey])

  const setStatus = async (id, status) => {
    const { error } = await supabase.from('store_orders').update({ status }).eq('id', id)
    if (error) setMsg(error.message)
    else load()
  }

  const shown = orders.filter((o) => filter === 'all' || o.status === filter)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {['all', ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full text-sm capitalize ${
              filter === s ? 'bg-amber-400 text-black font-semibold' : 'bg-neutral-800'
            }`}
          >
            {s}
          </button>
        ))}
        <button onClick={load} className="ml-auto px-3 py-1 rounded-full bg-neutral-800 text-sm">
          Refresh
        </button>
      </div>

      {msg && <p className="text-sm text-amber-300">{msg}</p>}
      {shown.length === 0 && <p className="text-neutral-400">No orders yet.</p>}

      {shown.map((o) => (
        <div key={o.id} className="bg-neutral-900 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-lg">{o.order_code}</span>
              <span className="ml-3 text-sm text-neutral-400">
                {new Date(o.created_at).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded-full text-xs capitalize ${badge[o.status]}`}>
                {o.status}
              </span>
              <select
                value={o.status}
                onChange={(e) => setStatus(o.id, e.target.value)}
                className="px-2 py-1 rounded-lg bg-neutral-800 text-sm capitalize"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-1 text-sm text-neutral-300 md:grid-cols-2">
            <p>👤 {o.customer_name}</p>
            <p>📞 {o.phone}</p>
            {o.email && <p>✉️ {o.email}</p>}
            <p>💳 {payLabel[o.payment_method]}</p>
            <p className="md:col-span-2">📍 {o.address}</p>
            {o.notes && <p className="md:col-span-2">📝 {o.notes}</p>}
          </div>

          <ul className="text-sm border-t border-neutral-800 pt-3 space-y-1">
            {o.store_order_items.map((i) => (
              <li key={i.id} className="flex justify-between">
                <span>
                  {i.qty} x {i.name}
                </span>
                <span>{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
            <li className="flex justify-between font-bold pt-2">
              <span>Total</span>
              <span>{formatPrice(o.total)}</span>
            </li>
          </ul>
        </div>
      ))}
    </div>
  )
}