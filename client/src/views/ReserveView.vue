<script setup>
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../api.js'
import { dateTime } from '../i18n.js'
import { auth } from '../store/auth.js'
import PageHead from '../components/PageHead.vue'
import AppIcon from '../components/AppIcon.vue'

const { locale, t, te } = useI18n()

const rigaToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga' }).format(new Date())
const plusDays = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
const minDate = rigaToday()
const maxDate = plusDays(minDate, 59)
const times = []
for (let h = 12; h <= 21; h++) times.push(`${String(h).padStart(2, '0')}:00`, `${String(h).padStart(2, '0')}:30`)

const form = reactive({
  name: [auth.user?.first_name, auth.user?.last_name].filter(Boolean).join(' '),
  phone: auth.user?.phone || '',
  email: auth.user?.email || '',
  guests: 2,
  date: plusDays(minDate, 1),
  time: '19:00',
  comment: ''
})
const errors = reactive({})
const sending = ref(false)
const formError = ref('')
const done = ref(null)

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!form.name.trim()) errors.name = 'required'
  if (!/^[+\d][\d\s()-]{4,31}$/.test(form.phone.trim())) errors.phone = form.phone.trim() ? 'phone' : 'required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = form.email.trim() ? 'email' : 'required'
  if (!form.date || form.date < minDate || form.date > maxDate) errors.date = 'invalid'
  return !Object.keys(errors).length
}

async function submit() {
  formError.value = ''
  if (!validate()) {
    formError.value = 'invalid_field'
    return
  }
  sending.value = true
  try {
    done.value = await api('/reservations', {
      method: 'POST',
      body: { name: form.name, phone: form.phone, email: form.email, guests: Number(form.guests), comment: form.comment, reserved_at: `${form.date}T${form.time}` }
    })
    window.scrollTo({ top: 0 })
  } catch (e) {
    const code = e.data?.error || 'server_error'
    formError.value = te(`reserve.errors.${code}`) ? code : 'server_error'
  } finally {
    sending.value = false
  }
}

const doneText = computed(() => done.value && t('reserve.successText', { guests: done.value.guests, when: dateTime(done.value.reserved_at, locale.value) }))
const err = (k) => errors[k] && t(`fields.${errors[k]}`)
</script>

<template>
  <PageHead :title="t('reserve.title')" :lead="t('reserve.intro')" />
  <div class="page wrap">
    <div v-if="done" class="paper card done" role="status">
      <div class="stripes" aria-hidden="true" />
      <div class="card__body">
        <h2><AppIcon name="check" :size="28" />{{ t('reserve.success') }}</h2>
        <p>{{ doneText }}</p>
        <button class="plate plate--outline" type="button" @click="done = null">{{ t('reserve.again') }}</button>
      </div>
    </div>

    <form v-else class="paper card" novalidate @submit.prevent="submit">
      <div class="stripes" aria-hidden="true" />
      <div class="card__body">
        <div class="when">
          <label class="field">
            <span class="field__label">{{ t('reserve.date') }}</span>
            <input v-model="form.date" class="input" type="date" :min="minDate" :max="maxDate" required :aria-invalid="!!errors.date" />
            <span v-if="errors.date" class="field__error">{{ err('date') }}</span>
          </label>
          <label class="field">
            <span class="field__label">{{ t('reserve.time') }}</span>
            <select v-model="form.time" class="input">
              <option v-for="tm in times" :key="tm" :value="tm">{{ tm }}</option>
            </select>
          </label>
          <label class="field">
            <span class="field__label">{{ t('reserve.guests') }}</span>
            <select v-model.number="form.guests" class="input">
              <option v-for="n in 20" :key="n" :value="n">{{ n }}</option>
            </select>
          </label>
        </div>
        <p class="note">{{ t('reserve.hoursNote') }}</p>

        <div class="who">
          <label class="field">
            <span class="field__label">{{ t('reserve.name') }}</span>
            <input v-model="form.name" class="input" autocomplete="name" maxlength="120" :aria-invalid="!!errors.name" />
            <span v-if="errors.name" class="field__error">{{ err('name') }}</span>
          </label>
          <label class="field">
            <span class="field__label">{{ t('reserve.phone') }}</span>
            <input v-model="form.phone" class="input" type="tel" autocomplete="tel" maxlength="32" :aria-invalid="!!errors.phone" />
            <span v-if="errors.phone" class="field__error">{{ err('phone') }}</span>
          </label>
          <label class="field">
            <span class="field__label">{{ t('reserve.email') }}</span>
            <input v-model="form.email" class="input" type="email" autocomplete="email" maxlength="200" :aria-invalid="!!errors.email" />
            <span v-if="errors.email" class="field__error">{{ err('email') }}</span>
          </label>
        </div>

        <label class="field">
          <span class="field__label">{{ t('reserve.comment') }} <small>({{ t('common.optional') }})</small></span>
          <textarea v-model="form.comment" class="input" maxlength="1000" :placeholder="t('reserve.commentPlaceholder')" />
        </label>

        <p v-if="formError" class="notice notice--error" role="alert">{{ t(`reserve.errors.${formError}`) }}</p>
        <button class="plate" type="submit" :disabled="sending">{{ sending ? t('reserve.sending') : t('reserve.submit') }}</button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.wrap {
  max-width: 820px;
}
.card {
  box-shadow: var(--shadow-lift);
}
.card__body {
  display: grid;
  gap: var(--s5);
  padding: clamp(1.5rem, 4vw, 2.75rem);
  justify-items: stretch;
}
.card__body > .plate {
  justify-self: start;
}
.when {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: var(--s4);
}
.who {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s4);
}
.note {
  margin-top: calc(var(--s3) * -1);
  font-size: 0.9rem;
  color: var(--ultra);
}
.done h2 {
  display: flex;
  align-items: center;
  gap: var(--s3);
  font-size: 2rem;
  text-transform: uppercase;
  color: var(--ultra);
}
.done .plate {
  justify-self: start;
}
@media (max-width: 720px) {
  .when,
  .who {
    grid-template-columns: 1fr;
  }
}
</style>
