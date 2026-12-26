import { del, get, set } from 'idb-keyval'

const PROFILE_KEY = 'baucher:last-profile'

export async function loadLastProfile() {
  return (await get(PROFILE_KEY)) || null
}

export async function saveLastProfile(profile) {
  const { exams, ...withoutExams } = profile || {}
  await set(PROFILE_KEY, withoutExams)
}

export async function clearLastProfile() {
  await del(PROFILE_KEY)
}
