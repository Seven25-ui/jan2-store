import { useEffect, useState } from 'react'
import { supabase } from '../supabase'
import { formatPrice } from '../config'

const empty = {
  name: '',
  description: '',
  price: '',
  stock: '0',
  category_id: '',
  image_url: '',
  is_active: true,
}

const field =
  'w-full px-3 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400'

export default function ProductsManager() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const [p, c] = await Promise.all([
      supabase.from('store_products').select('*').order('id', { ascending: false }),
      supabase.from('store_categories').select('*').order('sort_order'),
    ])
    if (p.error) setMsg(p.error.message)
    else setProducts(p.data)
    if (c.error) setMsg(c.error.message)
    else setCategories(c.data)
  }

  useEffect(() => {
    load()
  }, [])

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const price = Number(form.price)
    const stock = parseInt(form.stock, 10)
    if (!form.name.trim()) return setMsg('Name is required.')
    if (form.price === '' || Number.isNaN(price) || price < 0) return setMsg('Enter a valid price.')
    if (Number.isNaN(stock) || stock < 0) return setMsg('Enter a valid stock number.')

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price,
      stock,
      category_id: form.category_id ? Number(form.category_id) : null,
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
    }

    setSaving(true)
    const { error } = editingId
      ? await supabase.from('store_products').update(payload).eq('id', editingId)
      : await supabase.from('store_products').insert(payload)
    setSaving(false)

    if (error) return setMsg(error.message)
    setForm(empty)
    setEditingId(null)
    setMsg('Saved.')
    load()
  }

  const edit = (p) => {
    setEditingId(p.id)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      stock: String(p.stock),
      category_id: p.category_id ? String(p.category_id) : '',
      image_url: p.image_url ?? '',
      is_active: p.is_active,
    })
    setMsg('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancel = () => {
    setEditingId(null)
    setForm(empty)
    setMsg('')
  }

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    const { error } = await supabase.from('store_products').delete().eq('id', p.id)
    if (error) setMsg(error.message)
    else load()
  }

  const toggle = async (p) => {
    const { error } = await supabase
      .from('store_products')
      .update({ is_active: !p.is_active })
      .eq('id', p.id)
    if (error) setMsg(error.message)
    else load()
  }

  const catName = (id) => categories.find((c) => c.id === id)?.name ?? '-'

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="bg-neutral-900 rounded-2xl p-5 grid gap-4 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">
          {editingId ? 'Edit product' : 'Add product'}
        </h2>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400">Name</span>
          <input className={field} value={form.name} onChange={set('name')} maxLength={120} />
        </label>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400">Category</span>
          <select className={field} value={form.category_id} onChange={set('category_id')}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400">Price</span>
          <input className={field} type="number" min="0" step="0.01" value={form.price} onChange={set('price')} />
        </label>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400">Stock</span>
          <input className={field} type="number" min="0" step="1" value={form.stock} onChange={set('stock')} />
        </label>

        <label className="text-sm space-y-1 md:col-span-2">
          <span className="text-neutral-400">Description</span>
          <textarea className={field} rows={2} value={form.description} onChange={set('description')} maxLength={1000} />
        </label>

        <label className="text-sm space-y-1 md:col-span-2">
          <span className="text-neutral-400">Image URL</span>
          <input className={field} value={form.image_url} onChange={set('image_url')} placeholder="https://..." />
        </label>

        {form.image_url && (
          <img
            src={form.image_url}
            alt="Preview"
            className="h-32 w-48 object-cover rounded-lg bg-neutral-800"
            onError={(e) => (e.currentTarget.style.display = 'none')}
            onLoad={(e) => (e.currentTarget.style.display = 'block')}
          />
        )}

        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" checked={form.is_active} onChange={set('is_active')} />
          Visible in the store
        </label>

        <div className="md:col-span-2 flex items-center gap-3">
          <button
            disabled={saving}
            className="px-5 py-2 rounded-full bg-amber-400 text-black font-bold disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingId ? 'Update product' : 'Add product'}
          </button>
          {editingId && (
            <button type="button" onClick={cancel} className="px-5 py-2 rounded-full bg-neutral-800">
              Cancel
            </button>
          )}
          {msg && <span className="text-sm text-amber-300">{msg}</span>}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-neutral-400">
            <tr>
              <th className="py-2 pr-3">Product</th>
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Price</th>
              <th className="py-2 pr-3">Stock</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-neutral-800">
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-3">
                    {p.image_url ? (
                      <img src={p.image_url} alt="" className="w-12 h-12 rounded object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded bg-neutral-800" />
                    )}
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="py-3 pr-3 text-neutral-400">{catName(p.category_id)}</td>
                <td className="py-3 pr-3">{formatPrice(p.price)}</td>
                <td className="py-3 pr-3">{p.stock}</td>
                <td className="py-3 pr-3">
                  <button
                    onClick={() => toggle(p)}
                    className={`px-2 py-1 rounded-full text-xs ${
                      p.is_active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-neutral-700 text-neutral-300'
                    }`}
                  >
                    {p.is_active ? 'Visible' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3 text-right whitespace-nowrap">
                  <button onClick={() => edit(p)} className="px-3 py-1 rounded-full bg-neutral-800 mr-2">
                    Edit
                  </button>
                  <button onClick={() => remove(p)} className="px-3 py-1 rounded-full bg-red-500/20 text-red-300">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-neutral-400">
                  No products yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}