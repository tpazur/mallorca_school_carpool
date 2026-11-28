<script setup>
import { useRouter } from 'vue-router'
import { session, setUser } from './session'
import { t } from './i18n'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

const router = useRouter()

const isDemo = import.meta.env.MODE === 'demo'

async function resetDemo() {
  if (!confirm(t('demo.confirmReset'))) return
  const mock = await import('./demo/mockBackend')
  mock.resetDemo()
  setUser(null)
  location.hash = '#/'
  location.reload()
}

function signOut() {
  setUser(null)
  router.push('/')
}
</script>

<template>
  <div v-if="isDemo" class="demo-banner">
    {{ t('demo.banner') }} · <button class="link" @click="resetDemo">{{ t('demo.reset') }}</button>
  </div>
  <header class="top">
    <router-link to="/" class="brand">🚸 School Carpool</router-link>
    <nav>
      <router-link to="/about">{{ t('nav.about') }}</router-link>
      <template v-if="session.user?.role === 'school_admin'">
        <router-link to="/admin">{{ t('nav.schoolAdmin') }}</router-link>
      </template>
      <template v-else-if="session.user">
        <router-link to="/parent">{{ t('nav.myFamily') }}</router-link>
        <router-link to="/bookings">{{ t('nav.bookings') }}</router-link>
      </template>
    </nav>
    <div v-if="session.user" class="row signed-in">
      <span>👤 {{ session.user.name }}</span>
      <button class="ghost" @click="signOut">{{ t('nav.signOut') }}</button>
    </div>
    <router-link v-else to="/signin" class="btn light">{{ t('nav.signIn') }}</router-link>
    <LanguageSwitcher />
  </header>

  <!-- key: remount views when switching user -->
  <router-view v-if="$route.meta.bare" :key="`${session.userId}-${$route.fullPath}`" />
  <main v-else>
    <router-view :key="`${session.userId}-${$route.fullPath}`" />
  </main>
</template>
