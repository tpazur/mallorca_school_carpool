<script setup>
import { onMounted, ref } from 'vue'
import { get, post } from '../api'
import { dayName, dirIcon, dirLabel } from '../format'
import { t } from '../i18n'

const props = defineProps({ id: String })
const data = ref(null)
const error = ref('')

async function load() {
  error.value = ''
  try { data.value = await get(`/requests/${props.id}/matches`) } catch (e) { error.value = e.message }
}

async function book(slot, match) {
  error.value = ''
  try {
    await post('/bookings', { request_slot_id: slot.request_slot.id, offer_slot_id: match.offer_slot.id })
    await load()
  } catch (e) { error.value = e.message }
}

onMounted(load)
</script>

<template>
  <p v-if="error && !data" class="error">{{ error }}</p>
  <div v-if="data" class="card">
    <div class="row spread">
      <h2>{{ t('matches.title', { name: data.request.child.name }) }}</h2>
      <router-link to="/bookings">{{ t('matches.viewBookings') }}</router-link>
    </div>
    <p class="muted">{{ t('matches.info', { school: data.request.child.school.name, zone: data.request.home_zone.name }) }}</p>
    <p v-if="error" class="error">{{ error }}</p>
  </div>

  <div v-for="s in data?.slots || []" :key="s.request_slot.id" class="card">
    <div class="row spread">
      <h3>{{ dirIcon(s.request_slot.direction) }} {{ dayName(s.request_slot.weekday) }} · {{ dirLabel(s.request_slot.direction) }} · {{ s.request_slot.time }}</h3>
      <span v-if="s.request_slot.booking_status" class="badge" :class="s.request_slot.booking_status">
        {{ s.request_slot.booking_status === 'accepted' ? t('matches.confirmed') : t('matches.waiting') }}
      </span>
    </div>
    <p v-if="!s.matches.length" class="muted">{{ t('matches.none') }}</p>
    <ul class="list">
      <li v-for="m in s.matches" :key="m.offer_slot.id" class="row spread">
        <div>
          <strong>{{ m.driver.name }}</strong>
          <span class="badge" :class="{ 'zone-same': m.same_zone }" style="margin-left: 0.4rem">
            {{ m.same_zone ? t('matches.sameZone') : t('matches.neighbourZone') }}: {{ m.home_zone }}
          </span>
          <div class="muted">
            {{ t('matches.leaves', { time: m.offer_slot.time }) }}
            <template v-if="m.time_diff_min"> {{ t('matches.diff', { n: m.time_diff_min }) }}</template>
            · {{ t('common.seats', { n: m.offer_slot.seats_free }) }}
          </div>
        </div>
        <button :disabled="!!s.request_slot.booking_status" @click="book(s, m)">{{ t('matches.requestSeat') }}</button>
      </li>
    </ul>
  </div>
</template>
