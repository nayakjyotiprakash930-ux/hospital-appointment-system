import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Pencil } from 'lucide-react'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import FormField from '../components/FormField'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import { getPatients, createPatient, updatePatient } from '../services/api'
import { validatePatientForm, hasErrors } from '../utils/validation'
import { formatDate, calculateAge } from '../utils/helpers'

const EMPTY_FORM = {
  fullName: '',
  dateOfBirth: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
}

export default function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getPatients()
        if (!cancelled) setPatients(data)
      } catch {
        if (!cancelled) setError('Could not load patients. Please try again.')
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
    if (!term) return patients
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(term) ||
        p.phone.toLowerCase().includes(term) ||
        p.email.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term)
    )
  }, [patients, search])

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setModalOpen(true)
  }

  function openEdit(patient) {
    setEditing(patient)
    setForm({
      fullName: patient.fullName,
      dateOfBirth: patient.dateOfBirth || '',
      gender: patient.gender || '',
      phone: patient.phone,
      email: patient.email,
      address: patient.address || '',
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
    const errors = validatePatientForm(form)
    if (hasErrors(errors)) {
      setFormErrors(errors)
      return
    }
    setSaving(true)
    try {
      if (editing) {
        const updated = await updatePatient(editing.id, form)
        setPatients((prev) =>
          prev.map((p) => (p.id === editing.id ? { ...p, ...updated } : p))
        )
      } else {
        const created = await createPatient(form)
        setPatients((prev) => [created, ...prev])
      }
      setModalOpen(false)
    } catch {
      setFormErrors({
        form: 'Could not save the patient. Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: 'id', label: 'Patient ID' },
    { key: 'fullName', label: 'Full Name' },
    { key: 'age', label: 'Age' },
    { key: 'gender', label: 'Gender' },
    { key: 'phone', label: 'Phone' },
    { key: 'registeredDate', label: 'Registered' },
    { key: 'actions', label: '' },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Patients</h2>
          <p className="page-subtitle">
            {patients.length} registered {patients.length === 1 ? 'patient' : 'patients'}
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} />
            Add Patient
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
              placeholder="Search by name, phone, email or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search patients"
            />
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading patients..." />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyState={
              <EmptyState
                title="No patients found"
                message={
                  search
                    ? 'Try a different search term.'
                    : 'Add your first patient to get started.'
                }
                action={
                  !search && (
                    <button type="button" className="btn btn-primary" onClick={openAdd}>
                      <Plus size={16} />
                      Add Patient
                    </button>
                  )
                }
              />
            }
            renderRow={(patient) => (
              <tr key={patient.id}>
                <td className="cell-muted">{patient.id}</td>
                <td className="cell-strong">{patient.fullName}</td>
                <td>{calculateAge(patient.dateOfBirth)}</td>
                <td>{patient.gender}</td>
                <td>{patient.phone}</td>
                <td className="cell-muted">{formatDate(patient.registeredDate)}</td>
                <td>
                  <div className="cell-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openEdit(patient)}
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
        title={editing ? 'Edit Patient' : 'Add Patient'}
      >
        <form onSubmit={handleSubmit} noValidate>
          {formErrors.form && (
            <div className="alert alert-danger" role="alert" style={{ marginBottom: 16 }}>
              {formErrors.form}
            </div>
          )}
          <div className="form-grid">
            <FormField
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              error={formErrors.fullName}
              placeholder="e.g. Amelia Turner"
            />
            <FormField
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange}
              error={formErrors.dateOfBirth}
            />
            <FormField
              label="Gender"
              name="gender"
              type="select"
              value={form.gender}
              onChange={handleChange}
              error={formErrors.gender}
              placeholder="Select gender"
              options={[
                { value: 'Female', label: 'Female' },
                { value: 'Male', label: 'Male' },
                { value: 'Other', label: 'Other' },
              ]}
            />
            <FormField
              label="Phone Number"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              error={formErrors.phone}
              placeholder="555-010-0000"
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={formErrors.email}
              placeholder="name@example.com"
            />
            <FormField
              label="Address"
              name="address"
              type="textarea"
              value={form.address}
              onChange={handleChange}
              error={formErrors.address}
              placeholder="Street, city"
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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Patient'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
