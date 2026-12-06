export const STORE = {
  name: 'JAN-JAN',
  emoji: '🧸',
  tagline: 'Everything you need, in one place.',
  subtitle: 'Easy shopping and fast delivery.',
  about:
    'JAN-JAN is a family-run online store, named after our little one. We bring you quality everyday products at fair prices, with friendly service every step of the way.',
  currency: 'PHP', // change to 'USD', 'EUR', etc.
  locale: 'en-US',

  // Replace these with the real business details
  contact: {
    email: 'hello@janjan.store',
    phone: '+63 900 000 0000',
    address: 'Cebu City, Philippines',
    hours: 'Mon–Sat, 9:00 AM – 6:00 PM',
  },

  // Leave a link empty ('') to hide that icon
  socials: {
    Facebook: '',
    Instagram: '',
    TikTok: '',
    X: '',
  },

  // Shown in the footer
  payments: ['Cash on Delivery', 'GCash', 'Maya', 'Bank Transfer'],

  // Used at checkout. The id must stay: cod, gcash, maya, bank
  paymentOptions: [
    { id: 'cod', label: 'Cash on Delivery', note: 'Pay in cash when your order arrives.' },
    { id: 'gcash', label: 'GCash', note: 'Send payment to GCash 09XX XXX XXXX (Account Name), then reply with the screenshot.' },
    { id: 'maya', label: 'Maya', note: 'Send payment to Maya 09XX XXX XXXX (Account Name), then reply with the screenshot.' },
    { id: 'bank', label: 'Bank Transfer', note: 'Bank details will be sent to you after you place the order.' },
  ],
}

export const formatPrice = (n) => {
  const num = Number(n)
  return new Intl.NumberFormat(STORE.locale, {
    style: 'currency',
    currency: STORE.currency,
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num)
}