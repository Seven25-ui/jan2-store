const key = process.env.UNSPLASH_ACCESS_KEY
if (!key) {
  console.log('Missing UNSPLASH_ACCESS_KEY')
  process.exit(1)
}

const products = [
  [1, 'Classic White Tee', 'white t-shirt'],
  [2, 'Canvas Tote Bag', 'canvas tote bag'],
  [3, 'Wireless Earbuds', 'wireless earbuds'],
  [4, 'Fast Charger 20W', 'usb-c charger'],
  [5, 'Ceramic Mug Set', 'ceramic mugs'],
  [6, 'Vitamin C Serum', 'serum bottle skincare'],
  [7, 'Dried Mangoes 500g', 'dried mango'],
]

for (const [id, name, query] of products) {
  const r = await fetch(
    `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
    { headers: { Authorization: `Client-ID ${key}` } }
  )
  if (!r.ok) {
    console.log(`-- ${name}: Unsplash error ${r.status}`)
    continue
  }
  const data = await r.json()
  const photo = data.results?.[0]
  if (photo) {
    console.log(`update store_products set image_url = '${photo.urls.regular}' where id = ${id}; -- ${name} | Photo by ${photo.user.name} on Unsplash`)
  } else {
    console.log(`-- no photo found for ${name}`)
  }
}
