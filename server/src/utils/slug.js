/** "TechFest 2027!" -> "techfest-2027" */
export function slugify(text) {
  const slug = String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return slug || 'event';
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Adds -2, -3 ... until the slug is not used by another event. */
export async function uniqueSlug(EventModel, base, excludeId = null) {
  let slug = base;
  let counter = 2;
  const filter = (s) => (excludeId ? { slug: s, _id: { $ne: excludeId } } : { slug: s });
  while (await EventModel.exists(filter(slug))) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}
