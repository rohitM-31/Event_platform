/** Returns a new array with the item at `from` moved to `to`. */
export function moveItem(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export const replaceAt = (list, index, item) => list.map((x, i) => (i === index ? item : x));
export const removeAt = (list, index) => list.filter((_, i) => i !== index);
