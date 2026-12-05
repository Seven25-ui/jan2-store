import { useState } from 'react'
import { useCart } from '../CartContext'
import { formatPrice } from '../config'
import CheckoutModal from './CheckoutModal'

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, total } = useCart()
  const [checkout, setCheckout] = useState(false)
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
      <aside className="relative w-full max-w-md bg-neutral-900 h-full flex flex-col p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Your Cart</h2>
          <button onClick={() => setOpen(false)} className="text-2xl" aria-label="Close">&times;</button>
        </div>

        {items.length === 0 ? (
          <p className="text-neutral-400">Your cart is empty.</p>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4">
            {items.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium truncate">{i.name}</p>
                  <p className="text-sm text-neutral-400">{formatPrice(i.price)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => setQty(i.id, i.qty - 1)} className="w-7 h-7 rounded bg-neutral-800">-</button>
                  <span className="w-6 text-center">{i.qty}</span>
                  <button onClick={() => setQty(i.id, i.qty + 1)} className="w-7 h-7 rounded bg-neutral-800">+</button>
                  <button onClick={() => remove(i.id)} className="ml-2 text-red-400 text-sm">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-neutral-800 pt-4 mt-4">
          <div className="flex justify-between text-lg font-bold mb-3">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button
            onClick={() => setCheckout(true)}
            disabled={items.length === 0}
            className="w-full py-3 rounded-full bg-amber-400 text-black font-bold disabled:bg-neutral-700 disabled:text-neutral-400"
          >
            Checkout
          </button>
        </div>
      </aside>

      {checkout && <CheckoutModal onClose={() => setCheckout(false)} />}
    </div>
  )
}