import { useState } from 'react'
import { useStoreInfo, activePaymentOptions } from '../storeInfo'

function buildPolicies(info) {
  const { name, contact } = info
  return {
    terms: {
      title: 'Terms of Service',
      body: [
        `By using ${name} you agree to these terms. Please read them carefully.`,
        'Orders: An order is confirmed once we verify stock and payment details. We may cancel an order if a product is unavailable or an error in price or description is found, and we will refund any payment made.',
        'Prices and payment: Prices are shown in the store currency and may change without notice. Payment methods accepted are listed in the footer of this site.',
        'Use of the site: You agree not to misuse the site, attempt unauthorized access, or submit false information.',
        'Liability: We do our best to keep product details accurate, but we are not liable for indirect losses arising from the use of this site.',
        ...(contact.email ? [`Contact: ${contact.email}`] : []),
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      body: [
        'We collect only the information needed to process your order: your name, contact number, delivery address, and order details.',
        'We use this information to fulfil orders, contact you about your purchase, and improve our service. We do not sell your personal data.',
        'Your information is stored securely and shared only with the delivery and payment providers needed to complete your order.',
        `You may ask us to view, correct, or delete your data at any time by contacting ${contact.email || 'us'}.`,
      ],
    },
    shipping: {
      title: 'Shipping & Returns',
      body: [
        'Shipping: Orders are processed within 1-2 business days. Delivery time depends on your location and the courier.',
        'Pickup: Where available, you may pick up your order from our store address during business hours.',
        'Returns: If an item arrives damaged or is not what you ordered, contact us within 7 days of delivery with a photo and your order details. We will arrange a replacement or refund.',
        'Items must be unused and in their original packaging to be eligible for return, except where damaged on arrival.',
      ],
    },
  }
}

export default function Footer({ categories = [], onPickCategory }) {
  const info = useStoreInfo()
  const [policy, setPolicy] = useState(null)
  const policies = buildPolicies(info)
  const c = info.contact
  const socials = Object.entries(info.socials).filter(([, url]) => /^https?:\/\//i.test(url))
  const payments = activePaymentOptions(info)
  const link = 'text-neutral-400 hover:text-white text-left'

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-3xl font-brand font-bold">
            {info.name} <span aria-hidden="true">{info.emoji}</span>
          </h3>
          <p className="mt-3 text-sm text-neutral-400 leading-relaxed">{info.about}</p>
          {socials.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {socials.map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 rounded-full bg-neutral-800 text-sm hover:bg-neutral-700"
                >
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button className={link} onClick={() => onPickCategory?.(null)}>
                All products
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button className={link} onClick={() => onPickCategory?.(cat.id)}>
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Customer Care</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <button className={link} onClick={() => setPolicy('shipping')}>
                Shipping &amp; Returns
              </button>
            </li>
            <li>
              <button className={link} onClick={() => setPolicy('terms')}>
                Terms of Service
              </button>
            </li>
            <li>
              <button className={link} onClick={() => setPolicy('privacy')}>
                Privacy Policy
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Contact Us</h4>
          <ul className="space-y-2 text-sm text-neutral-400">
            {c.address && <li>📍 {c.address}</li>}
            {c.email && (
              <li>
                ✉️{' '}
                <a className="hover:text-white" href={`mailto:${c.email}`}>
                  {c.email}
                </a>
              </li>
            )}
            {c.phone && (
              <li>
                📞{' '}
                <a className="hover:text-white" href={`tel:${c.phone.replace(/\s/g, '')}`}>
                  {c.phone}
                </a>
              </li>
            )}
            {c.hours && <li>🕘 {c.hours}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-sm text-neutral-500">
          <p>
            © {new Date().getFullYear()} {info.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-2">
            {payments.map((p) => (
              <span key={p.id} className="px-2 py-1 rounded bg-neutral-900 text-neutral-400 text-xs">
                {p.label}
              </span>
            ))}
          </div>
          <p>
            Photos from{' '}
            <a className="underline hover:text-white" href="https://unsplash.com" target="_blank" rel="noreferrer">
              Unsplash
            </a>
          </p>
        </div>
      </div>

      {policy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setPolicy(null)} />
          <div className="relative bg-neutral-900 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">{policies[policy].title}</h3>
              <button onClick={() => setPolicy(null)} className="text-2xl" aria-label="Close">
                ×
              </button>
            </div>
            <div className="space-y-3 text-sm text-neutral-300 leading-relaxed">
              {policies[policy].body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
