import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

const field =
  'px-3 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400'

const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const empty = { name: '', icon: '', sort_order: '0' }

export default function CategoriesManager() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [msg, setMsg] = useState('')

  const load = async () => {
    const { data, error } = await supabase.from('store_categories').select('*').order('sort_order')
    if (error) setMsg(error.message)
    else setCategories(data)
  }

  useEffect(() => {
    load()
  }, [])

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const name = form.name.trim()
    if (!name) return setMsg('Name is required.')
    const sort_order = parseInt(form.sort_order, 10) || 0
    const icon = form.icon.trim() || null

    const { error } = editingId
      ? await supabase.from('store_categories').update({ name, icon, sort_order }).eq('id', editingId)
      : await supabase.from('store_categories').insert({ name, icon, sort_order, slug: slugify(name) })

    if (error) return setMsg(error.message)
    setForm(empty)
    setEditingId(null)
    setMsg('Saved.')
    load()
  }

  const edit = (c) => {
    setEditingId(c.id)
    setForm({ name: c.name, icon: c.icon ?? '', sort_order: String(c.sort_order ?? 0) })
    setMsg('')
  }

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? Its products will become uncategorized.`)) return
    const { error } = await supabase.from('store_categories').delete().eq('id', c.id)
    if (error) setMsg(error.message)
    else load()
  }

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="bg-neutral-900 rounded-2xl p-5 flex flex-wrap gap-3 items-end">
        <h2 className="w-full text-lg font-semibold">{editingId ? 'Edit category' : 'Add category'}</h2>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400 block">Name</span>
          <input
            className={field}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            maxLength={60}
          />
        </label>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400 block">Icon (emoji)</span>
          <input
            className={`${field} w-24`}
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
          />
        </label>

        <label className="text-sm space-y-1">
          <span className="text-neutral-400 block">Order</span>
          <input
            className={`${field} w-24`}
            type="number"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
          />
        </label>

        <button className="px-5 py-2 rounded-full bg-amber-400 text-black font-bold">
          {editingId ? 'Update' : 'Add'}
        </button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null)
              setForm(empty)
            }}
            className="px-5 py-2 rounded-full bg-neutral-800"
          >
            Cancel
          </button>
        )}
        {msg && <span className="text-sm text-amber-300">{msg}</span>}
      </form>

      <ul className="divide-y divide-neutral-800">
        {categories.map((c) => (
          <li key={c.id} className="py-3 flex items-center justify-between gap-3">
            <span>
              {c.icon} {c.name} <span className="text-neutral-500 text-sm">(order {c.sort_order})</span>
            </span>
            <span className="whitespace-nowrap">
              <button onClick={() => edit(c)} className="px-3 py-1 rounded-full bg-neutral-800 mr-2">
                Edit
              </button>
              <button onClick={() => remove(c)} className="px-3 py-1 rounded-full bg-red-500/20 text-red-300">
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}