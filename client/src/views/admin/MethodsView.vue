<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { api } from '../../api.js'
import StateBlock from '../../components/StateBlock.vue'
import LangFields from '../../components/admin/LangFields.vue'
import { useAdmin } from './useAdmin.js'

const { t } = useI18n()
const { error, notice, fail, ok } = useAdmin()
const data = ref(null)
const state = ref('loading')

async function load() {
  state.value = 'loading'
  try {
    data.value = await api('/admin/methods')
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)

async function saveDelivery(m) {
  try {
    await api(`/admin/delivery-methods/${m.id}`, { method: 'PUT', body: m })
    ok()
  } catch (e) {
    fail(e)
  }
}

async function savePayment(m) {
  try {
    await api(`/admin/payment-methods/${m.id}`, { method: 'PUT', body: m })
    ok()
  } catch (e) {
    fail(e)
    load()
  }
}
</script>

<template>
  <div class="a-head"><h1>{{ t('admin.methods.title') }}</h1></div>
  <p class="a-msg" role="status">{{ notice }}</p>
  <p v-if="error" class="a-err" role="alert">{{ error }}</p>
  <StateBlock v-if="state !== 'ready'" :state="state" @retry="load" />
  <div v-else class="layout">
    <section>
      <h2 class="sub">{{ t('admin.methods.delivery') }}</h2>
      <form v-for="m in data.delivery" :key="m.id" class="a-panel a-form" @submit.prevent="saveDelivery(m)">
        <p class="code">{{ m.code }}</p>
        <LangFields v-model="m.name" :label="t('admin.methods.name')" required :max="120" />
        <div class="a-row">
          <label class="field"><span class="field__label">{{ t('admin.methods.price') }}</span><input v-model="m.price" class="input num" inputmode="decimal" required /></label>
          <label class="field"><span class="field__label">{{ t('admin.methods.minOrder') }}</span><input v-model="m.min_order" class="input num" inputmode="decimal" required /></label>
        </div>
        <label class="a-check"><input v-model="m.is_active" type="checkbox" />{{ t('admin.methods.active') }}</label>
        <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
      </form>
    </section>
    <section>
      <h2 class="sub">{{ t('admin.methods.payment') }}</h2>
      <form v-for="m in data.payment" :key="m.id" class="a-panel a-form" @submit.prevent="savePayment(m)">
        <p class="code">{{ m.code }}</p>
        <LangFields v-model="m.name" :label="t('admin.methods.name')" required :max="120" />
        <p v-if="m.requires_integration" class="integration">{{ t('admin.methods.integration') }}</p>
        <label class="a-check"><input v-model="m.is_active" type="checkbox" :disabled="m.requires_integration" />{{ t('admin.methods.active') }}</label>
        <button class="plate plate--ultra plate--small" type="submit">{{ t('common.save') }}</button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s5);
  align-items: start;
}
section {
  display: grid;
  gap: var(--s4);
}
.sub {
  font-size: 1.4rem;
  text-transform: uppercase;
  color: var(--ultra);
}
.code {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ultra);
}
.integration {
  padding: var(--s3);
  border: 1px dashed var(--carmine);
  color: var(--carmine);
  font-size: 0.9rem;
}
.a-form > .plate {
  justify-self: start;
}
@media (max-width: 1100px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
