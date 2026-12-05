const todayKey = new Date().toISOString().slice(0, 10)

export function formatDate(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatTime(hhmm) {
  if (!hhmm) return ''
  const [h, min] = hhmm.split(':').map(Number)
  if (Number.isNaN(h)) return hhmm
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(min).padStart(2, '0')} ${period}`
}

export function getTodayKey() {
  return todayKey
}

export function isPastDateTime(date, time) {
  const now = new Date()
  const [y, m, d] = date.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  const target = new Date(y, m - 1, d, h, min)
  return target.getTime() < now.getTime()
}

export function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return ''
  const [y, m, d] = dateOfBirth.split('-').map(Number)
  if (!y || !m || !d) return ''
  const today = new Date()
  let age = today.getFullYear() - y
  const beforeBirthday =
    today.getMonth() + 1 < m ||
    (today.getMonth() + 1 === m && today.getDate() < d)
  if (beforeBirthday) age -= 1
  return age
}

export function initials(fullName) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}
