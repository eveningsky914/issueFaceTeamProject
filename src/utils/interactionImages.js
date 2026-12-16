// Only bundle files actually present in this checkout.
const pictures = require.context('../assets/interactions', true, /\.png$/);
const available = new Set(pictures.keys());

export function getInteractionImage(pair, type) {
  const file = './' + String(pair).toLowerCase() + '/' + type + '.png';
  if (!available.has(file)) return null;
  const image = pictures(file);
  return image.default || image;
}
