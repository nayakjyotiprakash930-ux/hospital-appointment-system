import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Stethoscope,
  CalendarCheck,
  CalendarClock,
  CircleCheck,
  CircleX,
  Plus,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import KPICard from '../components/KPICard'
import StatusBadge from '../components/StatusBadge'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import { getDashboard } from '../services/api'
import { formatTime } from '../utils/helpers'

const STATUS_COLORS = {
  Scheduled: '#339bf4',
  Completed: '#16a34a',
  Cancelled: '#dc2626',
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await getDashboard()
        if (!cancelled) setDashboard(data)
      } catch {
        if (!cancelled) setError('Could not load dashboard data. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <LoadingState label="Loading dashboard..." />

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    )
  }

  const kpis = [
    {
      label: 'Registered Patients',
      value: dashboard.totalPatients,
      icon: <Users size={20} />,
      accent: 'var(--blue-600)',
      bg: 'var(--blue-50)',
    },
    {
      label: 'Doctors',
      value: dashboard.totalDoctors,
      icon: <Stethoscope size={20} />,
      accent: 'var(--teal-600)',
      bg: 'var(--teal-50)',
    },
    {
      label: "Today's Appointments",
      value: dashboard.todaysAppointments,
      icon: <CalendarCheck size={20} />,
      accent: 'var(--blue-700)',
      bg: 'var(--blue-50)',
    },
    {
      label: 'Scheduled',
      value: dashboard.scheduledAppointments,
      icon: <CalendarClock size={20} />,
      accent: 'var(--blue-500)',
      bg: 'var(--blue-50)',
    },
    {
      label: 'Completed',
      value: dashboard.completedAppointments,
      icon: <CircleCheck size={20} />,
      accent: 'var(--success-500)',
      bg: 'var(--success-50)',
    },
    {
      label: 'Cancelled',
      value: dashboard.cancelledAppointments,
      icon: <CircleX size={20} />,
      accent: 'var(--danger-500)',
      bg: 'var(--danger-50)',
    },
  ]

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Overview</h2>
          <p className="page-subtitle">
            Front desk activity for {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/appointments?book=1')}
          >
            <Plus size={16} />
            Book Appointment
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <KPICard
            key={kpi.label}
            icon={kpi.icon}
            label={kpi.label}
            value={kpi.value}
            accentStyle={{ background: kpi.bg, color: kpi.accent }}
          />
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <h3>Appointment Status Distribution</h3>
          </div>
          <div className="chart-body">
            {dashboard.statusDistribution.every((s) => s.value === 0) ? (
              <EmptyState
                title="No appointments yet"
                message="Book an appointment to see the status breakdown here."
              />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={dashboard.statusDistribution}
                    dataKey="value"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {dashboard.statusDistribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#8a99ae'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3>Appointments by Doctor</h3>
          </div>
          <div className="chart-body">
            {dashboard.appointmentsByDoctor.every((d) => d.count === 0) ? (
              <EmptyState
                title="No doctor activity"
                message="Appointments will appear here once they are booked."
              />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={dashboard.appointmentsByDoctor}
                  margin={{ top: 8, right: 8, left: -16, bottom: 8 }}
                >
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#6a7a91' }}
                    interval={0}
                    angle={-18}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6a7a91' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Appointments" fill="#1d7de0" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h3>Today&rsquo;s Appointment Schedule</h3>
        </div>
        {dashboard.todaysSchedule.length === 0 ? (
          <EmptyState
            title="No appointments today"
            message="When today's bookings appear, they will be listed here."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/appointments?book=1')}
              >
                <Plus size={16} />
                Book Appointment
              </button>
            }
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Patient</th>
                  <th scope="col">Doctor</th>
                  <th scope="col">Reason</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.todaysSchedule.map((appt) => (
                  <tr key={appt.id}>
                    <td className="cell-strong">{formatTime(appt.appointmentTime)}</td>
                    <td>{appt.patientName}</td>
                    <td>{appt.doctorName}</td>
                    <td className="cell-muted">{appt.reason}</td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
