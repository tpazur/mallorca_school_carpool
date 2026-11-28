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
const allChildren = ref([])
const error = ref('')
const form = ref({ child_id: '', home_zone_id: '', active: true, slots: [] })
const children = computed(() => {
  const ok = new Set(approvedSchools().map((s) => s.id))
  return allChildren.value.filter((c) => ok.has(c.school.id))
})

onMounted(async () => {
  ;[zones.value, allChildren.value] = await Promise.all([get('/zones'), get('/children')])
  if (children.value.length === 1) form.value.child_id = children.value[0].id
  if (props.id) {
    const r = await get(`/requests/${props.id}`)
    form.value = { child_id: r.child.id, home_zone_id: r.home_zone.id, active: r.active,
                   slots: r.slots.map(({ weekday, direction, time }) => ({ weekday, direction, time })) }
  }
})

async function save() {
  error.value = ''
  try {
    const r = props.id ? await put(`/requests/${props.id}`, form.value) : await post('/requests', form.value)
    router.push(`/requests/${r.id}/matches`)
  } catch (e) { error.value = e.message }
}
</script>

<template>
  <div class="card">
    <h2>{{ id ? t('requestForm.titleEdit') : t('requestForm.titleNew') }}</h2>
    <p class="muted">{{ t('requestForm.intro') }}</p>
    <form class="grid" @submit.prevent="save">
      <label>{{ t('requestForm.child') }}
        <select v-model="form.child_id" required>
          <option value="" disabled>{{ t('common.choose') }}</option>
          <option v-for="c in children" :key="c.id" :value="c.id">{{ c.name }} ({{ c.school.name }})</option>
        </select>
      </label>
      <label>{{ t('requestForm.homeZone') }}
        <select v-model="form.home_zone_id" required>
          <option value="" disabled>{{ t('common.choose') }}</option>
          <option v-for="z in zones" :key="z.id" :value="z.id">{{ z.name }}</option>
        </select>
      </label>
      <div>
        <div style="font-size: 0.9rem; margin-bottom: 0.25rem">{{ t('requestForm.schedule') }}</div>
        <WeeklySchedule v-model="form.slots" />
      </div>
      <label class="row"><input type="checkbox" v-model="form.active" /> {{ t('requestForm.active') }}</label>
      <p v-if="error" class="error">{{ error }}</p>
      <div class="row">
        <button>{{ t('requestForm.save') }}</button>
        <router-link class="btn secondary" to="/parent">{{ t('common.cancel') }}</router-link>
      </div>
    </form>
  </div>
</template>
