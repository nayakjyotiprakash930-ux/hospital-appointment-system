import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Plus, CircleCheck, CircleX, CalendarDays, Clock } from 'lucide-react'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import FormField from '../components/FormField'
import StatusBadge from '../components/StatusBadge'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import {
  getPatients,
  getDoctors,
  getAppointments,
  createAppointment,
  updateAppointment,
} from '../services/api'
import { validateAppointmentForm, hasErrors } from '../utils/validation'
import { formatDate, formatTime, getTodayKey, isPastDateTime } from '../utils/helpers'

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30',
]

const EMPTY_FORM = {
  patientId: '',
  doctorId: '',
  appointmentDate: '',
  appointmentTime: '',
  reason: '',
}

export default function AppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [doctorFilter, setDoctorFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [actingId, setActingId] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const [appts, pats, docs] = await Promise.all([
          getAppointments(),
          getPatients(),
          getDoctors(),
        ])
        if (cancelled) return
        setAppointments(appts)
        setPatients(pats)
        setDoctors(docs)
      } catch {
        if (!cancelled) setError('Could not load appointments. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (searchParams.get('book') === '1') {
      setForm(EMPTY_FORM)
      setFormErrors({})
      setModalOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const patientsById = useMemo(
    () => Object.fromEntries(patients.map((p) => [p.id, p.fullName])),
    [patients]
  )
  const doctorsById = useMemo(
    () => Object.fromEntries(doctors.map((d) => [d.id, d.fullName])),
    [doctors]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return appointments
      .filter((a) => {
        if (doctorFilter && a.doctorId !== doctorFilter) return false
        if (dateFilter && a.appointmentDate !== dateFilter) return false
        if (statusFilter && a.status !== statusFilter) return false
        if (!term) return true
        const patientName = (patientsById[a.patientId] || '').toLowerCase()
        const doctorName = (doctorsById[a.doctorId] || '').toLowerCase()
        return (
          patientName.includes(term) ||
          doctorName.includes(term) ||
          a.reason.toLowerCase().includes(term)
        )
      })
      .sort((a, b) => {
        const dateCompare = b.appointmentDate.localeCompare(a.appointmentDate)
        if (dateCompare !== 0) return dateCompare
        return b.appointmentTime.localeCompare(a.appointmentTime)
      })
  }, [appointments, search, doctorFilter, dateFilter, statusFilter, patientsById, doctorsById])

  const selectedDoctor = doctors.find((d) => d.id === form.doctorId)

  function openBooking() {
    setForm(EMPTY_FORM)
    setFormErrors({})
    setModalOpen(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errors = validateAppointmentForm(form)
    if (!errors.appointmentDate && !errors.appointmentTime) {
      if (isPastDateTime(form.appointmentDate, form.appointmentTime)) {
        errors.appointmentDate = 'Appointments cannot be booked in the past.'
      }
    }
    if (hasErrors(errors)) {
      setFormErrors(errors)
      return
    }
    setSaving(true)
    try {
      const created = await createAppointment(form)
      setAppointments((prev) => [created, ...prev])
      setModalOpen(false)
    } catch (err) {
      setFormErrors({ form: err.message || 'Could not book the appointment.' })
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(appointment, status) {
    setActingId(appointment.id)
    setError('')
    try {
      const updated = await updateAppointment(appointment.id, { status })
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointment.id ? { ...a, ...updated } : a))
      )
    } catch {
      setError('Could not update the appointment. Please try again.')
    } finally {
      setActingId(null)
    }
  }

  const columns = [
    { key: 'patientName', label: 'Patient' },
    { key: 'doctorName', label: 'Doctor' },
    { key: 'appointmentDate', label: 'Date' },
    { key: 'appointmentTime', label: 'Time' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
  ]

  const hasFilters = search || doctorFilter || dateFilter || statusFilter

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Appointments</h2>
          <p className="page-subtitle">
            {appointments.length} total {appointments.length === 1 ? 'appointment' : 'appointments'}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openBooking}>
            <Plus size={16} />
            Book Appointment
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <section className="card">
        <div className="table-toolbar">
          <div className="search-wrap">
            <Search aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Search by patient, doctor or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search appointments"
            />
          </div>
          <div className="filter-group">
            <select
              value={doctorFilter}
              onChange={(e) => setDoctorFilter(e.target.value)}
              aria-label="Filter by doctor"
            >
              <option value="">All doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by date"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch('')
                  setDoctorFilter('')
                  setDateFilter('')
                  setStatusFilter('')
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading appointments..." />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyState={
              <EmptyState
                title="No appointments found"
                message={
                  hasFilters
                    ? 'Try adjusting the search or filters.'
                    : 'Book the first appointment to get started.'
                }
                action={
                  !hasFilters && (
                    <button type="button" className="btn btn-primary" onClick={openBooking}>
                      <Plus size={16} />
                      Book Appointment
                    </button>
                  )
                }
              />
            }
            renderRow={(appt) => (
              <tr key={appt.id}>
                <td className="cell-strong">{patientsById[appt.patientId] || appt.patientId}</td>
                <td>{doctorsById[appt.doctorId] || appt.doctorId}</td>
                <td>{formatDate(appt.appointmentDate)}</td>
                <td>{formatTime(appt.appointmentTime)}</td>
                <td className="cell-muted">{appt.reason}</td>
                <td>
                  <StatusBadge status={appt.status} />
                </td>
                <td>
                  {appt.status === 'Scheduled' ? (
                    <div className="cell-actions">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={actingId === appt.id}
                        onClick={() => changeStatus(appt, 'Completed')}
                      >
                        <CircleCheck size={14} />
                        Complete
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        disabled={actingId === appt.id}
                        onClick={() => changeStatus(appt, 'Cancelled')}
                      >
                        <CircleX size={14} />
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span className="cell-muted">No actions</span>
                  )}
                </td>
              </tr>
            )}
          />
        )}
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book Appointment"
      >
        {patients.length === 0 || doctors.length === 0 ? (
          <div className="alert alert-danger" role="alert">
            A patient and a doctor must both exist before booking. Add them first.
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {formErrors.form && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
                {formErrors.form}
              </div>
            )}
            <div className="form-grid">
              <FormField
                label="Patient"
                name="patientId"
                type="select"
                value={form.patientId}
                onChange={handleChange}
                error={formErrors.patientId}
                placeholder="Select patient"
                options={patients.map((p) => ({ value: p.id, label: p.fullName }))}
              />
              <FormField
                label="Doctor"
                name="doctorId"
                type="select"
                value={form.doctorId}
                onChange={handleChange}
                error={formErrors.doctorId}
                placeholder="Select doctor"
                options={doctors
                  .filter((d) => d.availabilityStatus === 'Available')
                  .map((d) => ({
                    value: d.id,
                    label: `${d.fullName} - ${d.specialization}`,
                  }))}
              />
              {selectedDoctor && selectedDoctor.availabilityStatus !== 'Available' && (
                <div className="form-field-full">
                  <div className="alert alert-danger" role="alert">
                    {selectedDoctor.fullName} is currently on leave and cannot take
                    new bookings.
                  </div>
                </div>
              )}
              <FormField
                label="Appointment Date"
                name="appointmentDate"
                type="date"
                value={form.appointmentDate}
                onChange={handleChange}
                error={formErrors.appointmentDate}
              >
                <span
                  className="field-error"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <CalendarDays size={13} />
                  Today is {formatDate(getTodayKey())}. Past dates cannot be booked.
                </span>
              </FormField>
              <FormField
                label="Appointment Time"
                name="appointmentTime"
                type="select"
                value={form.appointmentTime}
                onChange={handleChange}
                error={formErrors.appointmentTime}
                placeholder="Select time"
                options={TIME_SLOTS.map((t) => ({ value: t, label: formatTime(t) }))}
              />
              <FormField
                label="Reason for Visit"
                name="reason"
                type="textarea"
                value={form.reason}
                onChange={handleChange}
                error={formErrors.reason}
                placeholder="e.g. Follow-up consultation"
              >
                <span
                  className="field-error"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Clock size={13} />
                  Double-check the slot: the same doctor cannot have two active
                  bookings at the same time.
                </span>
              </FormField>
            </div>
            <div className="page-actions" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
