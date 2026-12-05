export function validatePatientForm(values) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = 'Full name must be at least 3 characters.'
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.'
  } else if (new Date(values.dateOfBirth) > new Date()) {
    errors.dateOfBirth = 'Date of birth cannot be in the future.'
  }

  if (!values.gender) {
    errors.gender = 'Gender is required.'
  }

  const phoneDigits = values.phone.replace(/\D/g, '')
  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else if (phoneDigits.length < 10) {
    errors.phone = 'Enter a valid phone number with at least 10 digits.'
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.address.trim()) {
    errors.address = 'Address is required.'
  }

  return errors
}

export function validateDoctorForm(values) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Doctor name is required.'
  } else if (values.fullName.trim().length < 3) {
    errors.fullName = 'Doctor name must be at least 3 characters.'
  }

  if (!values.specialization.trim()) {
    errors.specialization = 'Specialization is required.'
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else if (values.phone.replace(/\D/g, '').length < 10) {
    errors.phone = 'Enter a valid phone number with at least 10 digits.'
  }

  if (!values.availabilityStatus) {
    errors.availabilityStatus = 'Availability status is required.'
  }

  return errors
}

export function validateAppointmentForm(values) {
  const errors = {}

  if (!values.patientId) {
    errors.patientId = 'Select a patient.'
  }

  if (!values.doctorId) {
    errors.doctorId = 'Select a doctor.'
  }

  if (!values.appointmentDate) {
    errors.appointmentDate = 'Appointment date is required.'
  }

  if (!values.appointmentTime) {
    errors.appointmentTime = 'Appointment time is required.'
  }

  if (!values.reason.trim()) {
    errors.reason = 'Reason for visit is required.'
  } else if (values.reason.trim().length < 5) {
    errors.reason = 'Reason must be at least 5 characters.'
  }

  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}
