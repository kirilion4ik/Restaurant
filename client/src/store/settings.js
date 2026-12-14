import { reactive } from 'vue'
import { api } from '../api.js'

export const site = reactive({ contacts: null, home: null, categories: [], error: false })

export async function loadSite() {
  try {
    const [settings, categories] = await Promise.all([api('/settings'), api('/categories')])
    Object.assign(site, settings, { categories, error: false })
  } catch {
    site.error = true
  }
}
