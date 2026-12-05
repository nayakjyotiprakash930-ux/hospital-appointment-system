import { seedPatients, seedDoctors, seedAppointments } from '../data/seedData'
import { mockStore } from '../data/mockStore'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

/**
 * Centralized Fetch API layer.
 * When VITE_USE_MOCKS is true (default), requests are served from a
 * localStorage-backed mock store shaped like the real REST endpoints:
 *   GET    /api/health
 *   GET    /api/dashboard
 *   GET    /api/patients        POST /api/patients
 *   PATCH  /api/patients/{id}
 *   GET    /api/doctors         POST /api/doctors
 *   PATCH  /api/doctors/{id}
 *   GET    /api/appointments    POST /api/appointments
 *   PATCH  /api/appointments/{id}
 */

async function request(path, options = {}) {
  const { method = 'GET', body } = options
  const config = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body !== undefined) {
    config.body = JSON.stringify(body)
  }
  const response = await fetch(`${API_BASE_URL}${path}`, config)
  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`)
    error.status = response.status
    throw error
  }
  if (response.status === 204) return null
  return response.json()
}

async function withMockError(isHealthy) {
  if (!isHealthy) {
    throw new Error('Unable to reach the health endpoint.')
  }
}

/* ---------- Health ---------- */

export async function getHealth() {
  if (USE_MOCKS) {
    return { status: 'ok', mode: 'mock' }
  }
  return request('/health')
}

/* ---------- Dashboard ---------- */

export async function getDashboard() {
  if (USE_MOCKS) {
    const [patients, doctors, appointments] = await Promise.all([
      getPatients(),
      getDoctors(),
      getAppointments(),
    ])
    const today = new Date().toISOString().slice(0, 10)
    const byStatus = { Scheduled: 0, Completed: 0, Cancelled: 0 }
    appointments.forEach((a) => {
      if (byStatus[a.status] !== undefined) byStatus[a.status] += 1
    })
    const byDoctorMap = {}
    doctors.forEach((doc) => {
      byDoctorMap[doc.id] = { name: doc.fullName, count: 0 }
    })
    appointments.forEach((a) => {
      if (byDoctorMap[a.doctorId]) byDoctorMap[a.doctorId].count += 1
    })
    return {
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      todaysAppointments: appointments.filter((a) => a.appointmentDate === today)
        .length,
      scheduledAppointments: byStatus.Scheduled,
      completedAppointments: byStatus.Completed,
      cancelledAppointments: byStatus.Cancelled,
      statusDistribution: [
        { status: 'Scheduled', value: byStatus.Scheduled },
        { status: 'Completed', value: byStatus.Completed },
        { status: 'Cancelled', value: byStatus.Cancelled },
      ],
      appointmentsByDoctor: Object.values(byDoctorMap),
      todaysSchedule: appointments
        .filter((a) => a.appointmentDate === today)
        .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime))
        .map((a) => ({
          ...a,
          patientName:
            patients.find((p) => p.id === a.patientId)?.fullName || a.patientId,
          doctorName:
            doctors.find((d) => d.id === a.doctorId)?.fullName || a.doctorId,
        })),
    }
  }
  return request('/dashboard')
}

/* ---------- Patients ---------- */

export async function getPatients() {
  if (USE_MOCKS) {
    const stored = await mockStore.getPatients()
    if (!stored) {
      await mockStore.savePatients(seedPatients)
      return [...seedPatients]
    }
    return [...stored]
  }
  const data = await request('/patients')
  return Array.isArray(data) ? data : data.items
}

export async function createPatient(payload) {
  if (USE_MOCKS) {
    const list = await getPatients()
    const patient = {
      ...payload,
      id: mockStore.nextId('p', list),
      registeredDate: new Date().toISOString().slice(0, 10),
    }
    await mockStore.savePatients([patient, ...list])
    return patient
  }
  return request('/patients', { method: 'POST', body: payload })
}

export async function updatePatient(id, payload) {
  if (USE_MOCKS) {
    const list = await getPatients()
    const index = list.findIndex((p) => p.id === id)
    if (index === -1) throw new Error('Patient not found.')
    const updated = { ...list[index], ...payload }
    const next = [...list]
    next[index] = updated
    await mockStore.savePatients(next)
    return updated
  }
  return request(`/patients/${id}`, { method: 'PATCH', body: payload })
}

/* ---------- Doctors ---------- */

export async function getDoctors() {
  if (USE_MOCKS) {
    const stored = await mockStore.getDoctors()
    if (!stored) {
      await mockStore.saveDoctors(seedDoctors)
      return [...seedDoctors]
    }
    return [...stored]
  }
  const data = await request('/doctors')
  return Array.isArray(data) ? data : data.items
}

export async function createDoctor(payload) {
  if (USE_MOCKS) {
    const list = await getDoctors()
    const doctor = {
      ...payload,
      id: mockStore.nextId('d', list),
    }
    await mockStore.saveDoctors([doctor, ...list])
    return doctor
  }
  return request('/doctors', { method: 'POST', body: payload })
}

export async function updateDoctor(id, payload) {
  if (USE_MOCKS) {
    const list = await getDoctors()
    const index = list.findIndex((d) => d.id === id)
    if (index === -1) throw new Error('Doctor not found.')
    const updated = { ...list[index], ...payload }
    const next = [...list]
    next[index] = updated
    await mockStore.saveDoctors(next)
    return updated
  }
  return request(`/doctors/${id}`, { method: 'PATCH', body: payload })
}

/* ---------- Appointments ---------- */

export async function getAppointments() {
  if (USE_MOCKS) {
    const stored = await mockStore.getAppointments()
    if (!stored) {
      await mockStore.saveAppointments(seedAppointments)
      return [...seedAppointments]
    }
    return [...stored]
  }
  const data = await request('/appointments')
  return Array.isArray(data) ? data : data.items
}

export async function createAppointment(payload) {
  if (USE_MOCKS) {
    const [patients, doctors, appointments] = await Promise.all([
      getPatients(),
      getDoctors(),
      getAppointments(),
    ])

    const patient = patients.find((p) => p.id === payload.patientId)
    if (!patient) {
      throw new Error('The selected patient no longer exists.')
    }

    const doctor = doctors.find((d) => d.id === payload.doctorId)
    if (!doctor) {
      throw new Error('The selected doctor no longer exists.')
    }
    if (doctor.availabilityStatus !== 'Available') {
      throw new Error(
        `${doctor.fullName} is currently ${doctor.availabilityStatus.toLowerCase()} and cannot take new bookings.`
      )
    }

    const combined = `${payload.appointmentDate}T${payload.appointmentTime}`
    if (new Date(combined).getTime() < Date.now()) {
      throw new Error('Appointments cannot be booked in the past.')
    }

    const conflict = appointments.some(
      (a) =>
        a.doctorId === payload.doctorId &&
        a.appointmentDate === payload.appointmentDate &&
        a.appointmentTime === payload.appointmentTime &&
        a.status === 'Scheduled'
    )
    if (conflict) {
      throw new Error(
        'This doctor already has a scheduled appointment at that date and time.'
      )
    }

    const appointment = {
      ...payload,
      id: mockStore.nextId('a', appointments),
      status: 'Scheduled',
    }
    await mockStore.saveAppointments([appointment, ...appointments])
    return appointment
  }
  return request('/appointments', { method: 'POST', body: payload })
}

export async function updateAppointment(id, payload) {
  if (USE_MOCKS) {
    const list = await getAppointments()
    const index = list.findIndex((a) => a.id === id)
    if (index === -1) throw new Error('Appointment not found.')
    const updated = { ...list[index], ...payload }
    const next = [...list]
    next[index] = updated
    await mockStore.saveAppointments(next)
    return updated
  }
  return request(`/appointments/${id}`, { method: 'PATCH', body: payload })
}

export { withMockError }
