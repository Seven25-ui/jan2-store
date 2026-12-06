import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { useCart } from './CartContext'
import { useStoreInfo } from './storeInfo'
import ProductCard from './components/ProductCard'
import CartDrawer from './components/CartDrawer'
import Footer from './components/Footer'

export default function App() {
  const info = useStoreInfo()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [active, setActive] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const { count, setOpen } = useCart()

  useEffect(() => {
    document.title = `${info.name} | Online Store`
  }, [info.name])

  useEffect(() => {
    Promise.all([
      supabase.from('store_categories').select('*').order('sort_order'),
      supabase.from('store_products').select('*').order('created_at', { ascending: false }),
    ]).then(([c, p]) => {
      if (c.error || p.error) setError((c.error || p.error).message)
      else {
        setCategories(c.data)
        setProducts(p.data)
      }
      setLoading(false)
    })
  }, [])

  const shown = products.filter(
    (p) =>
      (!active || p.category_id === active) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  )

  const chip = (isActive) =>
    `px-4 py-2 rounded-full whitespace-nowrap ${
      isActive ? 'bg-amber-400 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700'
    }`

  const scrollToProducts = () =>
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-white">
      <header className="sticky top-0 z-40 bg-neutral-950/90 backdrop-blur border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-brand font-bold tracking-tight">
            {info.name} <span aria-hidden="true">{info.emoji}</span>
          </h1>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="flex-1 max-w-md px-4 py-2 rounded-full bg-neutral-900 outline-none focus:ring-2 focus:ring-amber-400"
          />
          <button
            onClick={() => setOpen(true)}
            className="relative px-4 py-2 rounded-full bg-neutral-900"
            aria-label="Open cart"
          >
            🛒
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-400 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </button>
        </div>
      </header>

      <section className="max-w-6xl w-full mx-auto px-4 pt-8 pb-6">
        <div className="rounded-3xl bg-gradient-to-r from-amber-400 to-orange-500 text-black p-8 md:p-12">
          <h2 className="text-3xl md:text-5xl font-extrabold">{info.tagline}</h2>
          <p className="mt-2 md:text-lg">{info.subtitle}</p>
          <button
            onClick={scrollToProducts}
            className="mt-5 px-6 py-3 rounded-full bg-black text-white font-semibold hover:scale-105 transition"
          >
            Shop now
          </button>
        </div>
      </section>

      <main id="products" className="max-w-6xl w-full mx-auto px-4 pb-16 flex-1 scroll-mt-20">
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
          <button onClick={() => setActive(null)} className={chip(!active)}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.id} onClick={() => setActive(c.id)} className={chip(active === c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>

        {error && <p className="text-red-400">{error}</p>}
        {loading && <p className="text-neutral-400">Loading...</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="text-neutral-400">No products found.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {shown.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              category={categories.find((c) => c.id === p.category_id)}
            />
          ))}
        </div>
      </main>

      <Footer
        categories={categories}
        onPickCategory={(id) => {
          setActive(id)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
      <CartDrawer />
    </div>
  )
}
