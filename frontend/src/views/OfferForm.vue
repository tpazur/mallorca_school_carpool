<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { get, post, put } from '../api'
import { approvedSchools } from '../session'
import { t } from '../i18n'
import WeeklySchedule from '../components/WeeklySchedule.vue'

const props = defineProps({ id: String })
const router = useRouter()
const zones = ref([])
const error = ref('')
const form = ref({ school_id: '', home_zone_id: '', seats: 3, active: true, slots: [] })
const schools = computed(() => approvedSchools())

onMounted(async () => {
  zones.value = await get('/zones')
  if (schools.value.length === 1) form.value.school_id = schools.value[0].id
  if (props.id) {
    const o = await get(`/offers/${props.id}`)
    form.value = { school_id: o.school.id, home_zone_id: o.home_zone.id, seats: o.seats, active: o.active,
                   slots: o.slots.map(({ weekday, direction, time }) => ({ weekday, direction, time })) }
  }
})

async function save() {
  error.value = ''
  try {
    if (props.id) await put(`/offers/${props.id}`, form.value)
    else await post('/offers', form.value)
    router.push('/parent')
  } catch (e) { error.value = e.message }
}
</script>

<template>
  <div class="card">
    <h2>{{ id ? t('offerForm.titleEdit') : t('offerForm.titleNew') }}</h2>
    <p class="muted">{{ t('offerForm.intro') }}</p>
    <form class="grid" @submit.prevent="save">
      <label>{{ t('offerForm.school') }}
        <select v-model="form.school_id" required>
          <option value="" disabled>{{ t('common.choose') }}</option>
          <option v-for="s in schools" :key="s.id" :value="s.id">{{ s.name }}</option>
        </select>
      </label>
      <label>{{ t('offerForm.homeZone') }}
        <select v-model="form.home_zone_id" required>
          <option value="" disabled>{{ t('common.choose') }}</option>
          <option v-for="z in zones" :key="z.id" :value="z.id">{{ z.name }}</option>
        </select>
      </label>
      <label>{{ t('offerForm.seats') }}
        <input type="number" min="1" max="8" v-model.number="form.seats" required style="width: 5rem" />
      </label>
      <div>
        <div style="font-size: 0.9rem; margin-bottom: 0.25rem">{{ t('offerForm.schedule') }}</div>
        <WeeklySchedule v-model="form.slots" />
      </div>
      <label class="row"><input type="checkbox" v-model="form.active" /> {{ t('offerForm.active') }}</label>
      <p v-if="error" class="error">{{ error }}</p>
      <div class="row">
        <button>{{ t('common.save') }}</button>
        <router-link class="btn secondary" to="/parent">{{ t('common.cancel') }}</router-link>
      </div>
    </form>
  </div>
</template>
