import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Pencil } from 'lucide-react'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import FormField from '../components/FormField'
import StatusBadge from '../components/StatusBadge'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import { getDoctors, createDoctor, updateDoctor } from '../services/api'
import { validateDoctorForm, hasErrors } from '../utils/validation'

const EMPTY_FORM = {
  fullName: '',
  specialization: '',
  email: '',
  phone: '',
  availabilityStatus: '',
}

const AVAILABILITY_OPTIONS = [
  { value: 'Available', label: 'Available' },
  { value: 'On Leave', label: 'On Leave' },
]

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getDoctors()
        if (!cancelled) setDoctors(data)
      } catch {
        if (!cancelled) setError('Could not load doctors. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return doctors
    return doctors.filter(
      (d) =>
        d.fullName.toLowerCase().includes(term) ||
        d.specialization.toLowerCase().includes(term) ||
        d.id.toLowerCase().includes(term)
    )
  }, [doctors, search])

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setModalOpen(true)
  }

  function openEdit(doctor) {
    setEditing(doctor)
    setForm({
      fullName: doctor.fullName,
      specialization: doctor.specialization,
      email: doctor.email,
      phone: doctor.phone,
      availabilityStatus: doctor.availabilityStatus,
    })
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
    const errors = validateDoctorForm(form)
    if (hasErrors(errors)) {
      setFormErrors(errors)
      return
    }
    setSaving(true)
    try {
      if (editing) {
        const updated = await updateDoctor(editing.id, form)
        setDoctors((prev) =>
          prev.map((d) => (d.id === editing.id ? { ...d, ...updated } : d))
        )
      } else {
        const created = await createDoctor(form)
        setDoctors((prev) => [created, ...prev])
      }
      setModalOpen(false)
    } catch {
      setFormErrors({ form: 'Could not save the doctor. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(doctor) {
    const nextStatus =
      doctor.availabilityStatus === 'Available' ? 'On Leave' : 'Available'
    setUpdatingStatusId(doctor.id)
    try {
      const updated = await updateDoctor(doctor.id, {
        availabilityStatus: nextStatus,
      })
      setDoctors((prev) =>
        prev.map((d) => (d.id === doctor.id ? { ...d, ...updated } : d))
      )
    } catch {
      setError('Could not update availability. Please try again.')
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const columns = [
    { key: 'id', label: 'Doctor ID' },
    { key: 'fullName', label: 'Doctor Name' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'availabilityStatus', label: 'Availability' },
    { key: 'actions', label: 'Actions' },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Doctors</h2>
          <p className="page-subtitle">
            {doctors.length} {doctors.length === 1 ? 'doctor' : 'doctors'} on staff
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            Add Doctor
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
              placeholder="Search by name, specialization or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search doctors"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading doctors..." />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyState={
              <EmptyState
                title="No doctors found"
                message={
                  search
                    ? 'Try a different search term.'
                    : 'Add your first doctor to get started.'
                }
                action={
                  !search && (
                    <button type="button" className="btn btn-primary" onClick={openAdd}>
                      <Plus size={16} />
                      Add Doctor
                    </button>
                  )
                }
              />
            }
            renderRow={(doctor) => (
              <tr key={doctor.id}>
                <td className="cell-muted">{doctor.id}</td>
                <td className="cell-strong">{doctor.fullName}</td>
                <td>{doctor.specialization}</td>
                <td>
                  <StatusBadge status={doctor.availabilityStatus} />
                </td>
                <td>
                  <div className="cell-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={updatingStatusId === doctor.id}
                      onClick={() => toggleStatus(doctor)}
                      title={
                        doctor.availabilityStatus === 'Available'
                          ? 'Mark as On Leave'
                          : 'Mark as Available'
                      }
                    >
                      {updatingStatusId === doctor.id
                        ? 'Updating...'
                        : doctor.availabilityStatus === 'Available'
                          ? 'Set On Leave'
                          : 'Set Available'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEdit(doctor)}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Doctor' : 'Add Doctor'}
      >
        <form onSubmit={handleSubmit} noValidate>
          {formErrors.form && (
            <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
              {formErrors.form}
            </div>
          )}
          <div className="form-grid">
            <FormField
              label="Doctor Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              error={formErrors.fullName}
              placeholder="e.g. Dr. Hannah Cole"
            />
            <FormField
              label="Specialization"
              name="specialization"
              value={form.specialization}
              onChange={handleChange}
              error={formErrors.specialization}
              placeholder="e.g. Cardiology"
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={formErrors.email}
              placeholder="doctor@hospital.example"
            />
            <FormField
              label="Phone Number"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              error={formErrors.phone}
              placeholder="555-100-0000"
            />
            <FormField
              label="Availability Status"
              name="availabilityStatus"
              type="select"
              value={form.availabilityStatus}
              onChange={handleChange}
              error={formErrors.availabilityStatus}
              placeholder="Select status"
              options={AVAILABILITY_OPTIONS}
            />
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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
