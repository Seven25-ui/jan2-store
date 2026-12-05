import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext()
export const useCart = () => useContext(CartContext)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('janjan_cart')) || []
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem('janjan_cart', JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }, [items])

  const add = (p) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.id === p.id)
      if (ex) {
        return prev.map((i) =>
          i.id === p.id ? { ...i, qty: Math.min(i.qty + 1, p.stock) } : i
        )
      }
      return [
        ...prev,
        { id: p.id, name: p.name, price: p.price, stock: p.stock, qty: 1 },
      ]
    })
    setOpen(true)
  }

  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i
      )
    )

  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
  const clear = () => setItems([])

  const count = items.reduce((n, i) => n + i.qty, 0)
  const total = items.reduce((n, i) => n + i.qty * Number(i.price), 0)

  return (
    <CartContext.Provider
      value={{ items, add, setQty, remove, clear, count, total, open, setOpen }}
    >
      {children}
    </CartContext.Provider>
  )
}