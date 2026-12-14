<script setup>
import { ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { auth, login, register } from '../store/auth.js'
import { mergeServerCart } from '../store/cart.js'
import PageHead from '../components/PageHead.vue'

const props = defineProps({ mode: { type: String, required: true } })
const { locale, t, te } = useI18n()
const route = useRoute()
const router = useRouter()
const form = reactive({ email: '', password: '', first_name: '', last_name: '', phone: '' })
const errors = reactive({})
const formError = ref('')
const sending = ref(false)

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'email'
  if (props.mode === 'register') {
    if (form.password.length < 8) errors.password = 'password'
    if (!form.first_name.trim()) errors.first_name = 'required'
    if (form.phone.trim() && !/^[+\d][\d\s()-]{4,31}$/.test(form.phone.trim())) errors.phone = 'phone'
  } else if (!form.password) errors.password = 'required'
  return !Object.keys(errors).length
}

async function submit() {
  formError.value = ''
  if (!validate()) return (formError.value = 'invalid_field')
  sending.value = true
  try {
    if (props.mode === 'login') await login(form.email.trim(), form.password)
    else await register({ ...form, email: form.email.trim() })
    await mergeServerCart().catch(() => {})
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') && !route.query.next.startsWith('//') ? route.query.next : null
    router.replace(next || { name: auth.user.role === 'admin' ? 'admin' : 'account', params: { locale: locale.value } })
  } catch (e) {
    const code = e.data?.error || 'server_error'
    if (code === 'invalid_field' && e.data.field) errors[e.data.field] = 'invalid'
    formError.value = te(`auth.errors.${code}`) ? code : 'server_error'
  } finally {
    sending.value = false
  }
}
const err = (k) => errors[k] && t(`fields.${errors[k]}`)
</script>

<template>
  <PageHead :title="mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')" :lead="t('auth.why')" />
  <div class="page wrap">
    <form class="paper card" novalidate @submit.prevent="submit">
      <div class="stripes" aria-hidden="true" />
      <div class="card__body">
        <template v-if="mode === 'register'">
          <div class="row">
            <label class="field">
              <span class="field__label">{{ t('auth.firstName') }}</span>
              <input v-model="form.first_name" class="input" autocomplete="given-name" maxlength="80" :aria-invalid="!!errors.first_name" />
              <span v-if="errors.first_name" class="field__error">{{ err('first_name') }}</span>
            </label>
            <label class="field">
              <span class="field__label">{{ t('auth.lastName') }} <small>({{ t('common.optional') }})</small></span>
              <input v-model="form.last_name" class="input" autocomplete="family-name" maxlength="80" />
            </label>
          </div>
          <label class="field">
            <span class="field__label">{{ t('auth.phone') }} <small>({{ t('common.optional') }})</small></span>
            <input v-model="form.phone" class="input" type="tel" autocomplete="tel" maxlength="32" :aria-invalid="!!errors.phone" />
            <span v-if="errors.phone" class="field__error">{{ err('phone') }}</span>
          </label>
        </template>
        <label class="field">
          <span class="field__label">{{ t('auth.email') }}</span>
          <input v-model="form.email" class="input" type="email" autocomplete="email" maxlength="200" :aria-invalid="!!errors.email" />
          <span v-if="errors.email" class="field__error">{{ err('email') }}</span>
        </label>
        <label class="field">
          <span class="field__label">{{ t('auth.password') }}</span>
          <input
            v-model="form.password"
            class="input"
            type="password"
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
            maxlength="200"
            :aria-invalid="!!errors.password"
            :placeholder="mode === 'register' ? t('auth.passwordHint') : undefined"
          />
          <span v-if="errors.password" class="field__error">{{ err('password') }}</span>
        </label>
        <p v-if="formError" class="notice notice--error" role="alert">{{ t(`auth.errors.${formError}`) }}</p>
        <button class="plate" type="submit" :disabled="sending">{{ mode === 'login' ? t('auth.submitLogin') : t('auth.submitRegister') }}</button>
        <p class="switch">
          {{ mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount') }}
          <RouterLink :to="{ name: mode === 'login' ? 'register' : 'login', params: { locale }, query: route.query }">
            {{ mode === 'login' ? t('auth.submitRegister') : t('auth.submitLogin') }}
          </RouterLink>
        </p>
      </div>
    </form>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 560px;
}
.card {
  box-shadow: var(--shadow-lift);
}
.card__body {
  display: grid;
  gap: var(--s4);
  padding: clamp(1.5rem, 4vw, 2.5rem);
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s4);
}
.switch a {
  font-weight: 600;
  color: var(--ultra);
}
@media (max-width: 480px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>
