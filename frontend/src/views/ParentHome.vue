<script setup>
import { computed, onMounted, ref } from 'vue'
import { del, get, post } from '../api'
import { approvedSchools, session, setUser } from '../session'
import { scheduleSummary, statusLabel } from '../format'
import { t } from '../i18n'

const schools = ref([])
const children = ref([])
const offers = ref([])
const requests = ref([])
const error = ref('')
const joinSchoolId = ref('')
const newChild = ref({ name: '', school_id: '' })

const memberships = computed(() => session.user.memberships)
const approved = computed(() => approvedSchools())
const joinable = computed(() => schools.value.filter((s) => !memberships.value.some((m) => m.school.id === s.id)))

async function load() {
  error.value = ''
  try {
    setUser(await get('/me'))
    ;[schools.value, children.value, offers.value, requests.value] = await Promise.all([
      get('/schools'), get('/children'), get('/offers'), get('/requests'),
    ])
  } catch (e) { error.value = e.message }
}

async function run(fn) {
  error.value = ''
  try { await fn(); await load() } catch (e) { error.value = e.message }
}

const join = () => run(async () => { await post(`/schools/${joinSchoolId.value}/join`); joinSchoolId.value = '' })
const addChild = () => run(async () => { await post('/children', newChild.value); newChild.value = { name: '', school_id: '' } })
const deleteOffer = (o) => confirm(t('parent.confirmDeleteOffer')) && run(() => del(`/offers/${o.id}`))
const deleteRequest = (r) => confirm(t('parent.confirmDeleteRequest')) && run(() => del(`/requests/${r.id}`))

function bookingCounts(r) {
  const c = { accepted: 0, pending: 0, open: 0 }
  for (const s of r.slots) c[s.booking_status || 'open']++
  return c
}

onMounted(load)
</script>

<template>
  <p v-if="error" class="error">{{ error }}</p>

  <div class="card">
    <h2>{{ t('parent.hi', { name: session.user.name }) }}</h2>
    <div class="row">
      <span v-for="m in memberships" :key="m.id">
        {{ m.school.name }} <span class="badge" :class="m.status">{{ statusLabel(m.status) }}</span>
      </span>
    </div>
    <p v-if="!approved.length" class="notice" style="margin-top: 0.75rem">
      {{ t('parent.notApproved') }}
      <span class="muted">{{ t('parent.notApprovedDemo') }}</span>
    </p>
    <form v-if="joinable.length" class="row" style="margin-top: 0.75rem" @submit.prevent="join">
      <select v-model="joinSchoolId" required>
        <option value="" disabled>{{ t('parent.joinPlaceholder') }}</option>
        <option v-for="s in joinable" :key="s.id" :value="s.id">{{ s.name }}</option>
      </select>
      <button class="secondary">{{ t('parent.requestMembership') }}</button>
    </form>
  </div>

  <div class="card">
    <h2>{{ t('parent.childrenTitle') }}</h2>
    <ul class="list">
      <li v-for="c in children" :key="c.id">{{ c.name }} <span class="muted">· {{ c.school.name }}</span></li>
    </ul>
    <form class="row" style="margin-top: 0.75rem" @submit.prevent="addChild">
      <input v-model="newChild.name" :placeholder="t('parent.childName')" required />
      <select v-model="newChild.school_id" required>
        <option value="" disabled>{{ t('parent.schoolPlaceholder') }}</option>
        <option v-for="m in memberships" :key="m.school.id" :value="m.school.id">{{ m.school.name }}</option>
      </select>
      <button class="secondary">{{ t('parent.addChild') }}</button>
    </form>
  </div>

  <div class="card">
    <div class="row spread">
      <h2>{{ t('parent.offersTitle') }}</h2>
      <router-link v-if="approved.length" class="btn" to="/offers/new">{{ t('parent.offerRide') }}</router-link>
    </div>
    <p v-if="!offers.length" class="muted">{{ t('parent.noOffers') }}</p>
    <ul class="list">
      <li v-for="o in offers" :key="o.id" class="row spread">
        <div>
          <strong>{{ o.school.name }}</strong> · {{ t('parent.offerLine', { zone: o.home_zone.name, n: o.seats }) }}
          <span v-if="!o.active" class="badge">{{ statusLabel('paused') }}</span>
          <div v-for="line in scheduleSummary(o.slots)" :key="line" class="muted">{{ line }}</div>
        </div>
        <div class="row">
          <router-link class="btn secondary" :to="`/offers/${o.id}/edit`">{{ t('common.edit') }}</router-link>
          <button class="danger" @click="deleteOffer(o)">{{ t('common.delete') }}</button>
        </div>
      </li>
    </ul>
  </div>

  <div class="card">
    <div class="row spread">
      <h2>{{ t('parent.needsTitle') }}</h2>
      <router-link v-if="approved.length && children.length" class="btn" to="/requests/new">{{ t('parent.requestRide') }}</router-link>
    </div>
    <p v-if="!requests.length" class="muted">{{ t('parent.noRequests') }}</p>
    <ul class="list">
      <li v-for="r in requests" :key="r.id" class="row spread">
        <div>
          <strong>{{ r.child.name }}</strong> · {{ r.child.school.name }} · {{ t('parent.homeZone', { zone: r.home_zone.name }) }}
          <div v-for="line in scheduleSummary(r.slots)" :key="line" class="muted">{{ line }}</div>
          <div class="row" style="margin-top: 0.3rem">
            <span class="badge accepted">{{ t('parent.confirmed', { n: bookingCounts(r).accepted }) }}</span>
            <span class="badge pending">{{ t('parent.waiting', { n: bookingCounts(r).pending }) }}</span>
            <span class="badge">{{ t('parent.open', { n: bookingCounts(r).open }) }}</span>
          </div>
        </div>
        <div class="row">
          <router-link class="btn" :to="`/requests/${r.id}/matches`">{{ t('parent.findRides') }}</router-link>
          <router-link class="btn secondary" :to="`/requests/${r.id}/edit`">{{ t('common.edit') }}</router-link>
          <button class="danger" @click="deleteRequest(r)">{{ t('common.delete') }}</button>
        </div>
      </li>
    </ul>
  </div>
</template>
