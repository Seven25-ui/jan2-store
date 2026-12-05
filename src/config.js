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

  payments: ['Cash on Delivery', 'GCash', 'Maya', 'Bank Transfer'],
}

export const formatPrice = (n) =>
  new Intl.NumberFormat(STORE.locale, {
    style: 'currency',
    currency: STORE.currency,
    maximumFractionDigits: 2,
  }).format(Number(n))