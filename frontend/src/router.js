import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { session } from './session'
import LandingView from './views/LandingView.vue'
import AboutView from './views/AboutView.vue'
import SignInView from './views/SignInView.vue'
import SchoolAdminView from './views/SchoolAdminView.vue'
import ParentHome from './views/ParentHome.vue'
import OfferForm from './views/OfferForm.vue'
import RequestForm from './views/RequestForm.vue'
import MatchesView from './views/MatchesView.vue'
import BookingsView from './views/BookingsView.vue'

const routes = [
  // Public marketing pages (full-width layout)
  { path: '/', component: LandingView, meta: { public: true, bare: true } },
  { path: '/about', component: AboutView, meta: { public: true, bare: true } },
  { path: '/signin', component: SignInView, meta: { public: true } },
  // App
  { path: '/home', redirect: () => (session.user?.role === 'school_admin' ? '/admin' : '/parent') },
  { path: '/admin', component: SchoolAdminView },
  { path: '/parent', component: ParentHome },
  { path: '/offers/new', component: OfferForm },
  { path: '/offers/:id/edit', component: OfferForm, props: true },
  { path: '/requests/new', component: RequestForm },
  { path: '/requests/:id/edit', component: RequestForm, props: true },
  { path: '/requests/:id/matches', component: MatchesView, props: true },
  { path: '/bookings', component: BookingsView },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  // The standalone demo runs from file://, where only hash URLs work.
  history: import.meta.env.MODE === 'demo' ? createWebHashHistory() : createWebHistory(),
  routes,
  scrollBehavior: (to) => (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
})

router.beforeEach((to) => {
  if (!to.meta.public && !session.user) return '/signin'
})

export default router
