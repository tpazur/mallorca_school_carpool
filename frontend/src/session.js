import { reactive } from 'vue'

// POC "login": which demo user we are acting as. Persisted across reloads.
export const session = reactive({
  userId: Number(localStorage.getItem('userId')) || null,
  user: null,
})

export function setUser(user) {
  session.user = user
  session.userId = user ? user.id : null
  if (user) localStorage.setItem('userId', user.id)
  else localStorage.removeItem('userId')
}

export function approvedSchools(user = session.user) {
  return (user?.memberships || []).filter((m) => m.status === 'approved').map((m) => m.school)
}
