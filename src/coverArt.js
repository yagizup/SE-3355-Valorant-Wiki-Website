const images = import.meta.glob('./collection-art/*.webp', {
  eager: true,
  import: 'default'
})

export function coverArt(name) {
  return images['./collection-art/' + name + '.webp']
}
