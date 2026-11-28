import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { loadUsers } from './users'
import './style.css'

// Load the acting user before the router resolves "/" (redirect depends on the role).
loadUsers()
  .catch((e) => console.error('Backend not reachable:', e))
  .finally(() => createApp(App).use(router).mount('#app'))
