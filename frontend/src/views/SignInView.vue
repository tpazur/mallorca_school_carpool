<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { setUser } from '../session'
import { directory, loadUsers } from '../users'
import { t } from '../i18n'
import { statusLabel } from '../format'

const router = useRouter()
const backendDown = ref(false)

const admins = computed(() => directory.users.filter((u) => u.role === 'school_admin'))
const parents = computed(() => directory.users.filter((u) => u.role === 'parent'))

function parentInfo(u) {
  const m = u.memberships[0]
  return m ? { school: m.school.name, status: m.status } : { school: t('signin.noSchool'), status: null }
}

async function signInAs(u) {
  setUser(u)
  await loadUsers()
  router.push('/home')
}

onMounted(() => loadUsers().catch(() => { backendDown.value = true }))
</script>

<template>
  <div class="card">
    <h2>{{ t('signin.title') }}</h2>
    <p class="muted">{{ t('signin.intro') }}</p>
    <p v-if="backendDown" class="error">{{ t('common.backendDown') }}</p>
  </div>

  <div class="card">
    <h3>{{ t('signin.adminsTitle') }}</h3>
    <p class="muted">{{ t('signin.adminsText') }}</p>
    <div class="user-grid">
      <button v-for="u in admins" :key="u.id" class="user-card" @click="signInAs(u)">
        <span class="avatar admin">{{ u.name.split(' ').at(-1)[0] }}</span>
        <span>
          <strong>{{ u.name }}</strong>
          <span class="muted">{{ u.admin_school?.name }}</span>
        </span>
      </button>
    </div>
  </div>

  <div class="card">
    <h3>{{ t('signin.parentsTitle') }}</h3>
    <p class="muted">{{ t('signin.parentsText') }}</p>
    <div class="user-grid">
      <button v-for="u in parents" :key="u.id" class="user-card" @click="signInAs(u)">
        <span class="avatar">{{ u.name[0] }}</span>
        <span>
          <strong>{{ u.name }}</strong>
          <span class="muted">{{ parentInfo(u).school }}</span>
          <span v-if="parentInfo(u).status && parentInfo(u).status !== 'approved'" class="badge" :class="parentInfo(u).status">
            {{ statusLabel(parentInfo(u).status) }}
          </span>
        </span>
      </button>
    </div>
  </div>
</template>
