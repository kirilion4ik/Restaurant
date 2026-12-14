import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

// Shared feedback for admin screens: one status line and one error line.
export function useAdmin() {
  const { t, te } = useI18n()
  const error = ref('')
  const notice = ref('')
  let timer
  function fail(e) {
    const code = e?.data?.error || 'server_error'
    error.value = te(`admin.errors.${code}`) ? t(`admin.errors.${code}`) : t('admin.errors.server_error')
  }
  function ok(message) {
    error.value = ''
    notice.value = message || t('common.saved')
    clearTimeout(timer)
    timer = setTimeout(() => (notice.value = ''), 2500)
  }
  return { error, notice, fail, ok }
}
