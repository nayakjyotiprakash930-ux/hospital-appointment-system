const STORAGE_KEYS = {
  patients: 'careconnect.patients',
  doctors: 'careconnect.doctors',
  appointments: 'careconnect.appointments',
}

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage unavailable (private mode / quota) - keep data in memory only
  }
}

function nextId(prefix, existing) {
  const numbers = existing
    .map((item) => Number(String(item.id).replace(prefix, '')))
    .filter((n) => !Number.isNaN(n))
  const max = numbers.length ? Math.max(...numbers) : 0
  return `${prefix}${max + 1}`
}

function delay(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const mockStore = {
  async getPatients() {
    await delay()
    return read(STORAGE_KEYS.patients, null)
  },
  async savePatients(list) {
    write(STORAGE_KEYS.patients, list)
  },
  async getDoctors() {
    await delay()
    return read(STORAGE_KEYS.doctors, null)
  },
  async saveDoctors(list) {
    write(STORAGE_KEYS.doctors, list)
  },
  async getAppointments() {
    await delay()
    return read(STORAGE_KEYS.appointments, null)
  },
  async saveAppointments(list) {
    write(STORAGE_KEYS.appointments, list)
  },
  nextId,
  STORAGE_KEYS,
}
