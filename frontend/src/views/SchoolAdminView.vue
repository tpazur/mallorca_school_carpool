<script setup>
import { computed, onMounted, ref } from 'vue'
import { get, post } from '../api'
import { session } from '../session'
import { scheduleSummary, statusLabel } from '../format'
import { t } from '../i18n'

const school = computed(() => session.user.admin_school)
const memberships = ref([])
const overview = ref(null)
const error = ref('')

const pending = computed(() => memberships.value.filter((m) => m.status === 'pending'))
const decided = computed(() => memberships.value.filter((m) => m.status !== 'pending'))

async function load() {
  error.value = ''
  try {
    memberships.value = await get(`/schools/${school.value.id}/memberships`)
    overview.value = await get(`/schools/${school.value.id}/overview`)
  } catch (e) { error.value = e.message }
}

async function decide(m, action) {
  try { await post(`/memberships/${m.id}/${action}`); await load() } catch (e) { error.value = e.message }
}

onMounted(load)
</script>

<template>
  <div class="card">
    <h2>{{ school.name }}</h2>
    <p class="muted">{{ t('admin.zone', { zone: school.zone.name }) }} · {{ t('admin.intro') }}</p>
    <p v-if="error" class="error">{{ error }}</p>
    <div v-if="overview" class="stats">
      <div><strong>{{ overview.offers.length }}</strong>{{ t('admin.statOffers') }}</div>
      <div><strong>{{ overview.requests.length }}</strong>{{ t('admin.statRequests') }}</div>
      <div><strong>{{ overview.stats.seat_trips_filled }} / {{ overview.stats.seat_trips_offered }}</strong>{{ t('admin.statSeats') }}</div>
    </div>
  </div>

  <div class="card">
    <h2>{{ t('admin.pendingTitle', { n: pending.length }) }}</h2>
    <p v-if="!pending.length" class="muted">{{ t('admin.nobody') }}</p>
    <ul class="list">
      <li v-for="m in pending" :key="m.id" class="row spread">
        <div>
          <strong>{{ m.parent.name }}</strong> · {{ m.parent.email }} · {{ m.parent.phone }}
          <div class="muted">{{ t('admin.children', { list: m.parent.children.join(', ') || '—' }) }}</div>
        </div>
        <div class="row">
          <button @click="decide(m, 'approve')">{{ t('common.approve') }}</button>
          <button class="danger" @click="decide(m, 'reject')">{{ t('common.reject') }}</button>
        </div>
      </li>
    </ul>
  </div>

  <div class="card">
    <h2>{{ t('admin.parentsTitle') }}</h2>
    <ul class="list">
      <li v-for="m in decided" :key="m.id" class="row spread">
        <span>{{ m.parent.name }} <span class="muted">· {{ m.parent.children.join(', ') }}</span></span>
        <div class="row">
          <span class="badge" :class="m.status">{{ statusLabel(m.status) }}</span>
          <button v-if="m.status === 'approved'" class="danger" @click="decide(m, 'reject')">{{ t('common.revoke') }}</button>
          <button v-else class="secondary" @click="decide(m, 'approve')">{{ t('common.approve') }}</button>
        </div>
      </li>
    </ul>
  </div>

  <div v-if="overview" class="card">
    <h2>{{ t('admin.offersTitle') }}</h2>
    <ul class="list">
      <li v-for="o in overview.offers" :key="o.id">
        <strong>{{ o.parent.name }}</strong> · {{ o.home_zone.name }} · {{ t('admin.seatsN', { n: o.seats }) }}
        <div v-for="line in scheduleSummary(o.slots)" :key="line" class="muted">{{ line }}</div>
      </li>
    </ul>
    <h2 style="margin-top: 1rem">{{ t('admin.requestsTitle') }}</h2>
    <ul class="list">
      <li v-for="r in overview.requests" :key="r.id">
        <strong>{{ r.child.name }}</strong> · {{ r.home_zone.name }}
        <div v-for="line in scheduleSummary(r.slots)" :key="line" class="muted">{{ line }}</div>
      </li>
    </ul>
  </div>
</template>
