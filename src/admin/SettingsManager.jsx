import { useEffect, useState } from 'react'
import { STORE } from '../config'
import { useStoreInfo, saveStoreInfo } from '../storeInfo'

const field =
  'w-full px-3 py-2 rounded-lg bg-neutral-800 outline-none focus:ring-2 focus:ring-amber-400'
const card = 'bg-neutral-900 rounded-2xl p-5 grid gap-4 md:grid-cols-2'

function Field({ label, hint, className = '', children }) {
  return (
    <label className={`text-sm space-y-1 block ${className}`}>
      <span className="text-neutral-400">{label}</span>
      {children}
      {hint && <span className="block text-xs text-neutral-500">{hint}</span>}
    </label>
  )
}

const trimDeep = (v) => {
  if (typeof v === 'string') return v.trim()
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trimDeep(x)]))
  }
  return v
}

const contactLabels = {
  address: 'Address',
  email: 'Email',
  phone: 'Phone',
  hours: 'Opening hours',
}

export default function SettingsManager() {
  const info = useStoreInfo()
  const [form, setForm] = useState(info)
  const [msg, setMsg] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(info)
  }, [info])

  const setTop = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setIn = (group, key) => (e) =>
    setForm({ ...form, [group]: { ...form[group], [key]: e.target.value } })
  const setPay = (id, key, value) =>
    setForm({ ...form, payments: { ...form.payments, [id]: { ...form.payments[id], [key]: value } } })

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const clean = trimDeep(form)

    if (!clean.name) return setMsg('Store name is required.')
    if (clean.contact.email && !/^\S+@\S+\.\S+$/.test(clean.contact.email))
      return setMsg('Enter a valid email address.')
    for (const [name, url] of Object.entries(clean.socials)) {
      if (url && !/^https?:\/\/\S+$/i.test(url)) return setMsg(`${name} link must start with https://`)
    }
    if (!STORE.paymentOptions.some((o) => clean.payments[o.id].enabled))
      return setMsg('Keep at least one payment method turned on.')

    setSaving(true)
    const error = await saveStoreInfo(clean)
    setSaving(false)
    setMsg(error ? error.message : 'Saved. Your store is updated.')
  }

  return (
    <form onSubmit={save} className="space-y-6 max-w-3xl">
      <section className={card}>
        <h2 className="md:col-span-2 text-lg font-semibold">Store identity</h2>
        <Field label="Store name">
          <input className={field} value={form.name} onChange={setTop('name')} maxLength={40} />
        </Field>
        <Field label="Emoji" hint="Shown next to the name. Leave empty for none.">
          <input className={field} value={form.emoji} onChange={setTop('emoji')} maxLength={8} />
        </Field>
        <Field label="Headline" className="md:col-span-2">
          <input className={field} value={form.tagline} onChange={setTop('tagline')} maxLength={80} />
        </Field>
        <Field label="Sub headline" className="md:col-span-2">
          <input className={field} value={form.subtitle} onChange={setTop('subtitle')} maxLength={120} />
        </Field>
        <Field label="About the store (footer)" className="md:col-span-2">
          <textarea className={field} rows={3} value={form.about} onChange={setTop('about')} maxLength={400} />
        </Field>
      </section>

      <section className={card}>
        <h2 className="md:col-span-2 text-lg font-semibold">Contact details</h2>
        {Object.keys(STORE.contact).map((k) => (
          <Field key={k} label={contactLabels[k] ?? k}>
            <input className={field} value={form.contact[k]} onChange={setIn('contact', k)} maxLength={120} />
          </Field>
        ))}
        <p className="md:col-span-2 text-xs text-neutral-500">
          Leave a field empty to hide it from the footer.
        </p>
      </section>

      <section className={card}>
        <h2 className="md:col-span-2 text-lg font-semibold">Social links</h2>
        {Object.keys(STORE.socials).map((k) => (
          <Field key={k} label={k}>
            <input
              className={field}
              value={form.socials[k]}
              onChange={setIn('socials', k)}
              placeholder="https://..."
              maxLength={200}
            />
          </Field>
        ))}
        <p className="md:col-span-2 text-xs text-neutral-500">Leave empty to hide that button.</p>
      </section>

      <section className="bg-neutral-900 rounded-2xl p-5 space-y-4">
        <h2 className="text-lg font-semibold">Payment methods</h2>
        <p className="text-xs text-neutral-500">
          The note is shown at checkout and on the order confirmation. Put your real GCash / Maya
          number and account name here.
        </p>
        {STORE.paymentOptions.map((o) => (
          <div key={o.id} className="border-t border-neutral-800 pt-4 space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.payments[o.id].enabled}
                onChange={(e) => setPay(o.id, 'enabled', e.target.checked)}
              />
              {o.label}
            </label>
            <textarea
              className={field}
              rows={2}
              value={form.payments[o.id].note}
              onChange={(e) => setPay(o.id, 'note', e.target.value)}
              maxLength={300}
            />
          </div>
        ))}
      </section>

      <div className="flex items-center gap-3">
        <button
          disabled={saving}
          className="px-6 py-2 rounded-full bg-amber-400 text-black font-bold disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save settings'}
        </button>
        {msg && <span className="text-sm text-amber-300">{msg}</span>}
      </div>
    </form>
  )
}
