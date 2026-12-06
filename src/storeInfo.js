import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { STORE } from './config'

// Store details the owner edits in Admin -> Settings (name, contact, socials,
// payment notes). config.js holds the defaults used until something is saved.

const CACHE_KEY = 'store-info-cache-v1'
const text = (value, fallback) => (typeof value === 'string' ? value : fallback)

export function mergeInfo(saved) {
  const s = saved && typeof saved === 'object' ? saved : {}
  return {
    name: text(s.name, STORE.name).trim() || STORE.name,
    emoji: text(s.emoji, STORE.emoji),
    tagline: text(s.tagline, STORE.tagline),
    subtitle: text(s.subtitle, STORE.subtitle),
    about: text(s.about, STORE.about),
    contact: Object.fromEntries(
      Object.keys(STORE.contact).map((k) => [k, text(s.contact?.[k], STORE.contact[k])])
    ),
    socials: Object.fromEntries(
      Object.keys(STORE.socials).map((k) => [k, text(s.socials?.[k], STORE.socials[k])])
    ),
    payments: Object.fromEntries(
      STORE.paymentOptions.map((o) => [
        o.id,
        {
          enabled: typeof s.payments?.[o.id]?.enabled === 'boolean' ? s.payments[o.id].enabled : true,
          note: text(s.payments?.[o.id]?.note, o.note),
        },
      ])
    ),
  }
}

// Payment methods the customer can pick (never an empty list).
export function activePaymentOptions(info) {
  const all = STORE.paymentOptions.map((o) => ({
    ...o,
    note: info.payments[o.id].note,
    enabled: info.payments[o.id].enabled,
  }))
  const on = all.filter((o) => o.enabled)
  return on.length ? on : all
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY))
  } catch {
    return null
  }
}

let current = mergeInfo(readCache())
let started = false
const listeners = new Set()

const subscribe = (fn) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const getSnapshot = () => current

function publish(next) {
  current = next
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(next))
  } catch {
    /* cache is optional */
  }
  listeners.forEach((fn) => fn())
}

async function load() {
  const { data, error } = await supabase.from('store_info').select('data').eq('id', 1).maybeSingle()
  if (!error && data?.data) publish(mergeInfo(data.data))
}

export function useStoreInfo() {
  useEffect(() => {
    if (started) return
    started = true
    load()
  }, [])
  return useSyncExternalStore(subscribe, getSnapshot)
}

// Returns null on success, or the error.
export async function saveStoreInfo(info) {
  const clean = mergeInfo(info)
  const { error } = await supabase
    .from('store_info')
    .upsert({ id: 1, data: clean, updated_at: new Date().toISOString() })
  if (error) return error
  publish(clean)
  return null
}
