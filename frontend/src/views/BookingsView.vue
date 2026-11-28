<script setup>
import { onMounted, ref } from 'vue'
import { get, post } from '../api'
import { dayName, dirIcon, dirLabel, statusLabel } from '../format'
import { t } from '../i18n'

const asDriver = ref([])
const asRequester = ref([])
const error = ref('')

async function load() {
  error.value = ''
  try {
    ;[asDriver.value, asRequester.value] = await Promise.all([
      get('/bookings?role=driver'), get('/bookings?role=requester'),
    ])
  } catch (e) { error.value = e.message }
}

async function act(b, action) {
  error.value = ''
  try { await post(`/bookings/${b.id}/${action}`); await load() } catch (e) { error.value = e.message }
}

const when = (b) => `${dirIcon(b.direction)} ${dayName(b.weekday)} · ${dirLabel(b.direction)}`
const active = (b) => b.status === 'pending' || b.status === 'accepted'

onMounted(load)
</script>

<template>
  <p v-if="error" class="error">{{ error }}</p>

  <div class="card">
    <h2>{{ t('bookings.driverTitle') }}</h2>
    <p v-if="!asDriver.length" class="muted">{{ t('bookings.noDriver') }}</p>
    <ul class="list">
      <li v-for="b in asDriver" :key="b.id" class="row spread">
        <div>
          <strong>{{ when(b) }} {{ b.offered_time }}</strong> — {{ b.child.name }}
          <span class="muted">{{ t('bookings.driverDetail', { parent: b.requester.name, zone: b.request_zone, time: b.requested_time }) }}</span>
          <div v-if="b.status === 'accepted'" class="muted">📞 {{ b.requester.phone }}</div>
          <div class="muted">{{ t('bookings.seatsLeft', { n: b.seats_free }) }}</div>
        </div>
        <div class="row">
          <span class="badge" :class="b.status">{{ statusLabel(b.status) }}</span>
          <template v-if="b.status === 'pending'">
            <button @click="act(b, 'accept')" :disabled="b.seats_free <= 0">{{ t('common.accept') }}</button>
            <button class="danger" @click="act(b, 'decline')">{{ t('common.decline') }}</button>
          </template>
          <button v-else-if="b.status === 'accepted'" class="danger" @click="act(b, 'cancel')">{{ t('common.cancelBooking') }}</button>
        </div>
      </li>
    </ul>
  </div>

  <div class="card">
    <h2>{{ t('bookings.myTitle') }}</h2>
    <p v-if="!asRequester.length" class="muted">
      {{ t('bookings.noMine') }} <router-link to="/parent">{{ t('nav.myFamily') }} →</router-link>
    </p>
    <ul class="list">
      <li v-for="b in asRequester" :key="b.id" class="row spread">
        <div>
          <strong>{{ when(b) }} {{ b.offered_time }}</strong> — {{ t('bookings.withDriver', { child: b.child.name, driver: b.driver.name }) }}
          <span class="muted">{{ t('bookings.fromZone', { zone: b.offer_zone }) }}</span>
          <div v-if="b.status === 'accepted'" class="muted">📞 {{ b.driver.phone }}</div>
        </div>
        <div class="row">
          <span class="badge" :class="b.status">{{ statusLabel(b.status) }}</span>
          <button v-if="active(b)" class="danger" @click="act(b, 'cancel')">{{ t('common.cancelBooking') }}</button>
        </div>
      </li>
    </ul>
  </div>
</template>
