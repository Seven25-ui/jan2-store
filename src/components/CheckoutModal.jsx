import { useState } from 'react'
import { supabase } from '../supabase'
import { useCart } from '../CartContext'
import { formatPrice } from '../config'
import { useStoreInfo, activePaymentOptions } from '../storeInfo'

const field =
  'w-full px-3 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400'

const empty = {
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  payment: '',
}

export default function CheckoutModal({ onClose }) {
  const { items, total, clear, setOpen } = useCart()
  const info = useStoreInfo()
  const options = activePaymentOptions(info)
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const payment = options.some((o) => o.id === form.payment) ? form.payment : options[0].id
  const option = options.find((o) => o.id === payment)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { data, error } = await supabase.rpc('place_order', {
      p_name: form.name,
      p_phone: form.phone,
      p_email: form.email,
      p_address: form.address,
      p_notes: form.notes,
      p_payment: payment,
      p_items: items.map((i) => ({ id: i.id, qty: i.qty })),
    })
    setBusy(false)
    if (error) return setError(error.message)
    clear()
    setDone({ ...data, payment: option })
  }

  const finish = () => {
    setOpen(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={done ? finish : onClose} />
      <div className="relative bg-neutral-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        {done ? (
          <div className="text-center space-y-3">
            <div className="text-5xl">🎉</div>
            <h2 className="text-2xl font-bold">Thank you for your order!</h2>
            <p className="text-neutral-300">
              Your order number is <span className="font-bold text-amber-400">{done.order_code}</span>
            </p>
            <p className="text-neutral-300">Total: {formatPrice(done.total)}</p>
            <p className="text-sm text-neutral-400">{done.payment?.note}</p>
            <p className="text-sm text-neutral-400">
              Please keep your order number. We will contact you soon to confirm.
            </p>
            <button onClick={finish} className="mt-2 px-6 py-2 rounded-full bg-amber-400 text-black font-bold">
              Continue shopping
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Checkout</h2>
              <button type="button" onClick={onClose} className="text-2xl" aria-label="Close">
                &times;
              </button>
            </div>

            <input className={field} placeholder="Full name" value={form.name} onChange={set('name')} maxLength={100} required />
            <input className={field} placeholder="Phone number" value={form.phone} onChange={set('phone')} maxLength={30} required />
            <input className={field} type="email" placeholder="Email (optional)" value={form.email} onChange={set('email')} maxLength={120} />
            <textarea className={field} rows={2} placeholder="Delivery address" value={form.address} onChange={set('address')} maxLength={300} required />
            <textarea className={field} rows={2} placeholder="Notes (optional)" value={form.notes} onChange={set('notes')} maxLength={500} />

            <div>
              <label className="text-sm text-neutral-400">Payment method</label>
              <select className={`${field} mt-1`} value={payment} onChange={set('payment')}>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-neutral-500 mt-1">{option?.note}</p>
            </div>

            <div className="border-t border-neutral-800 pt-3 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              disabled={busy}
              className="w-full py-3 rounded-full bg-amber-400 text-black font-bold disabled:opacity-50"
            >
              {busy ? 'Placing order...' : 'Place order'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
