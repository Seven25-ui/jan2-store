import { useState } from 'react'
import { motion } from 'framer-motion'
import { useCart } from '../CartContext'
import { formatPrice } from '../config'

const gradients = [
  'from-pink-500 to-rose-600',
  'from-sky-500 to-indigo-600',
  'from-amber-400 to-orange-500',
  'from-fuchsia-500 to-purple-600',
  'from-emerald-400 to-teal-600',
]

export default function ProductCard({ product, category }) {
  const { add } = useCart()
  const [imgFailed, setImgFailed] = useState(false)
  const soldOut = product.stock <= 0
  const gradient = gradients[((category?.sort_order ?? 1) - 1) % gradients.length]
  const showImage = product.image_url && !imgFailed

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-neutral-900 rounded-2xl overflow-hidden flex flex-col h-full"
    >
      <div className={`relative aspect-[4/3] bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        {showImage ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <span className="text-6xl drop-shadow-lg">{category?.icon ?? '🛍️'}</span>
        )}
        {category && (
          <span className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full bg-black/50 backdrop-blur">
            {category.name}
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute top-3 right-3 text-xs px-2 py-1 rounded-full bg-red-500">
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold leading-tight line-clamp-1">{product.name}</h3>
        <p className="text-sm text-neutral-400 mt-1 line-clamp-2 min-h-[2.5rem]">
          {product.description}
        </p>
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <span className="text-lg font-bold">{formatPrice(product.price)}</span>
          <button
            onClick={() => add(product)}
            disabled={soldOut}
            className="px-4 py-2 rounded-full bg-amber-400 text-black font-semibold text-sm hover:bg-amber-300 disabled:bg-neutral-700 disabled:text-neutral-400"
          >
            {soldOut ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}