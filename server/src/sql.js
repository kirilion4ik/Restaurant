// SQL fragment that returns {lv, ru, en} from the three language columns of a field.
export const loc = (field, alias = '') => {
  const p = alias ? `${alias}.` : ''
  return `json_build_object('lv', ${p}${field}_lv, 'ru', ${p}${field}_ru, 'en', ${p}${field}_en)`
}

export const DISH_FIELDS = `
  d.id, d.slug, d.sku, d.category_id, ${loc('name', 'd')} AS name, ${loc('description', 'd')} AS description,
  d.price, d.weight_g, d.allergens, d.is_vegetarian, d.is_available, d.is_featured, d.sort_order,
  COALESCE((SELECT json_agg(json_build_object('id', i.id, 'url', '/uploads/' || i.path) ORDER BY i.sort_order, i.id)
              FROM dish_images i WHERE i.dish_id = d.id), '[]'::json) AS images`

export const LOCALES = ['lv', 'ru', 'en']
export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled']
export const RESERVATION_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']
