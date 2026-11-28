import { reactive } from 'vue'
import { get } from './api'
import { session, setUser } from './session'

export const directory = reactive({ users: [] })

/** Reload the demo user list and refresh the acting user's data (memberships change when admins approve). */
export async function loadUsers() {
  directory.users = await get('/users')
  const current = directory.users.find((u) => u.id === session.userId)
  setUser(current || null)
}
