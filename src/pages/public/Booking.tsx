import { useState, useMemo } from 'react'
import {
  format, addDays, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameDay, isBefore, parseISO, isWeekend,
} from 'date-fns'
import {
  CheckCircle, ChevronLeft, ChevronRight, Calendar, Clock, User,
  CreditCard, Brain, ArrowLeft,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Practitioner, Service, Patient } from '../../types'

const STEPS = ['Practitioner', 'Service', 'Date & Time', 'Your Details']

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                i < step
                  ? 'bg-indigo-600 text-white'
                  : i === step
                  ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                  : 'bg-slate-100 text-slate-400'
              }`}
            >
              {i < step ? <CheckCircle size={16} /> : i + 1}
            </div>
            <span
              className={`text-xs mt-1 font-medium hidden sm:block ${
                i === step ? 'text-indigo-600' : 'text-slate-400'
              }`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-12 sm:w-20 h-0.5 mb-4 ${
                i < step ? 'bg-indigo-600' : 'bg-slate-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function Step1({
  practitioners,
  selected,
  onSelect,
}: {
  practitioners: Practitioner[]
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Choose your practitioner</h2>
      <p className="text-slate-500 mb-6">Select the therapist you'd like to see</p>
      <div className="grid gap-4">
        {practitioners.map(pr => (
          <button
            key={pr.id}
            onClick={() => onSelect(pr.id)}
            className={`w-full text-left p-5 rounded-2xl border-2 transition-all ${
              selected === pr.id
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-white text-lg font-bold shrink-0"
                style={{ backgroundColor: pr.color }}
              >
                {pr.avatar}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-900">{pr.name}</p>
                <p className="text-sm text-slate-500">{pr.title}</p>
                <p className="text-sm text-indigo-600 font-medium mt-0.5">{pr.specialty}</p>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{pr.bio}</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 shrink-0 mt-1 transition-colors ${
                selected === pr.id ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'
              }`}>
                {selected === pr.id && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function Step2({
  services,
  selected,
  onSelect,
}: {
  services: Service[]
  selected: string
  onSelect: (id: string) => void
}) {
  const categories = [...new Set(services.map(s => s.category))]

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Select a service</h2>
      <p className="text-slate-500 mb-6">Choose the type of appointment you need</p>
      <div className="grid gap-3">
        {services.map(svc => (
          <button
            key={svc.id}
            onClick={() => onSelect(svc.id)}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
              selected === svc.id
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`flex-1`}>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-900">{svc.name}</p>
                  {svc.isVirtual && (
                    <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-medium">
                      Virtual
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 mt-0.5">{svc.description}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock size={12} /> {svc.duration} min
                  </span>
                  <span className="text-sm font-semibold text-indigo-600">${svc.price}</span>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 shrink-0 transition-colors ${
                selected === svc.id ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'
              }`}>
                {selected === svc.id && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

function Step3({
  practitionerId,
  serviceId,
  appointments: existingApts,
  selectedDate,
  selectedTime,
  onSelect,
}: {
  practitionerId: string
  serviceId: string
  appointments: ReturnType<typeof useApp>['appointments']
  selectedDate: string
  selectedTime: string
  onSelect: (date: string, time: string) => void
}) {
  const { practitioners, services } = useApp()
  const [calMonth, setCalMonth] = useState(new Date())

  const practitioner = practitioners.find(p => p.id === practitionerId)
  const service = services.find(s => s.id === serviceId)

  const monthStart = startOfMonth(calMonth)
  const monthEnd = endOfMonth(calMonth)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd })

  const today = new Date()

  const isAvailableDay = (day: Date) => {
    if (isBefore(day, today) && !isSameDay(day, today)) return false
    const dow = day.getDay()
    return practitioner?.availableDays.includes(dow) ?? false
  }

  // Generate time slots for selected date
  const timeSlots = useMemo(() => {
    if (!selectedDate || !practitioner || !service) return []

    const slots: string[] = []
    let h = practitioner.startHour
    let m = 0
    while (h < practitioner.endHour) {
      const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
      // Check no overlap with existing appointments for this practitioner on this date
      const busy = existingApts.some(a => {
        if (a.practitionerId !== practitionerId || a.date !== selectedDate) return false
        if (a.status === 'cancelled') return false
        const start = a.startTime
        return start === time
      })
      if (!busy) slots.push(time)

      m += 50
      if (m >= 60) { h += 1; m = m - 60 }
      else { h += 0 }

      // increment by service duration roughly
      const inc = service.duration + 10
      m = 0
      h += Math.floor(inc / 60)
    }
    return slots
  }, [selectedDate, practitioner, service, existingApts, practitionerId])

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Pick a date & time</h2>
      <p className="text-slate-500 mb-6">
        Choose an available slot with {practitioner?.name.split(' ').slice(-1)[0]}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setCalMonth(m => addDays(startOfMonth(m), -1))}
              className="p-1.5 rounded-lg hover:bg-slate-100"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="font-semibold text-slate-900">{format(calMonth, 'MMMM yyyy')}</span>
            <button
              onClick={() => setCalMonth(m => addDays(endOfMonth(m), 1))}
              className="p-1.5 rounded-lg hover:bg-slate-100"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div key={i} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calDays.map(day => {
              const available = isAvailableDay(day)
              const isSelected = selectedDate === format(day, 'yyyy-MM-dd')
              const isThisMonth = day.getMonth() === calMonth.getMonth()
              const isPast = isBefore(day, today) && !isSameDay(day, today)

              return (
                <button
                  key={day.toISOString()}
                  disabled={!available || !isThisMonth}
                  onClick={() => onSelect(format(day, 'yyyy-MM-dd'), '')}
                  className={`aspect-square rounded-lg text-sm transition-colors flex items-center justify-center
                    ${!isThisMonth ? 'opacity-0 pointer-events-none' : ''}
                    ${isSelected ? 'bg-indigo-600 text-white font-semibold' : ''}
                    ${!isSelected && available && !isPast ? 'hover:bg-indigo-50 text-slate-700 font-medium' : ''}
                    ${!available || isPast ? 'text-slate-200 cursor-not-allowed' : ''}
                  `}
                >
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>
        </div>

        {/* Time slots */}
        <div>
          {!selectedDate ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2 py-8">
              <Calendar size={32} className="text-slate-200" />
              <p className="text-sm">Select a date to see available times</p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-medium text-slate-700 mb-3">
                Available times for {format(parseISO(selectedDate), 'EEEE, MMMM d')}
              </p>
              {timeSlots.length === 0 ? (
                <p className="text-sm text-slate-400">No available slots on this day</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      onClick={() => onSelect(selectedDate, time)}
                      className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-colors ${
                        selectedTime === time
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Step4({
  onSubmit,
}: {
  onSubmit: (data: {
    firstName: string
    lastName: string
    email: string
    phone: string
    dob: string
    isNew: boolean
    notes: string
  }) => void
}) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dob: '',
    isNew: true,
    notes: '',
  })

  const set = (key: string, val: string | boolean) =>
    setForm(f => ({ ...f, [key]: val }))

  const valid = form.firstName && form.lastName && form.email && form.phone

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-1">Your details</h2>
      <p className="text-slate-500 mb-6">Tell us a bit about yourself</p>

      <div className="space-y-4">
        <div className="flex gap-3 mb-2">
          {[
            { value: true, label: "I'm a new patient" },
            { value: false, label: 'I have an existing account' },
          ].map(opt => (
            <button
              key={String(opt.value)}
              onClick={() => set('isNew', opt.value)}
              className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors ${
                form.isNew === opt.value
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
            <input
              value={form.firstName}
              onChange={e => set('firstName', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Jane"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
            <input
              value={form.lastName}
              onChange={e => set('lastName', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Smith"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
          <input
            type="email"
            value={form.email}
            onChange={e => set('email', e.target.value)}
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="jane@example.com"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone *</label>
            <input
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="0400 000 000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
            <input
              type="date"
              value={form.dob}
              onChange={e => set('dob', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Reason for visit (optional)
          </label>
          <textarea
            value={form.notes}
            onChange={e => set('notes', e.target.value)}
            rows={3}
            className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            placeholder="Briefly describe what you'd like help with..."
          />
        </div>

        <div className="flex items-start gap-2 pt-1">
          <input type="checkbox" id="consent" className="mt-0.5 rounded border-slate-300" required />
          <label htmlFor="consent" className="text-xs text-slate-500">
            I consent to my personal information being collected and stored in accordance with the
            Privacy Act 1988, and agree to the practice's terms of service.
          </label>
        </div>

        <button
          onClick={() => valid && onSubmit(form)}
          disabled={!valid}
          className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  )
}

function Confirmation({
  practitioner,
  service,
  date,
  time,
  patientName,
  onBookAgain,
}: {
  practitioner: Practitioner
  service: Service
  date: string
  time: string
  patientName: string
  onBookAgain: () => void
}) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={32} className="text-emerald-600" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
      <p className="text-slate-500 mb-8">
        Thank you {patientName}. Your appointment has been booked.
      </p>

      <div className="bg-slate-50 rounded-2xl p-6 text-left mb-6 border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Appointment Summary</h3>
        <div className="space-y-3">
          {[
            { label: 'Practitioner', value: practitioner.name },
            { label: 'Service', value: service.name },
            { label: 'Date', value: format(parseISO(date), 'EEEE, MMMM d, yyyy') },
            { label: 'Time', value: `${time} (${service.duration} minutes)` },
            { label: 'Type', value: service.isVirtual ? 'Virtual (video call)' : 'In-person' },
            { label: 'Fee', value: `$${service.price}` },
          ].map(item => (
            <div key={item.label} className="flex justify-between text-sm">
              <span className="text-slate-500">{item.label}</span>
              <span className="font-medium text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-800 mb-6 text-left">
        <p className="font-semibold mb-1">What happens next?</p>
        <ul className="space-y-1 text-indigo-700">
          <li>• A confirmation email will be sent to you shortly</li>
          <li>• You'll receive a reminder 24 hours before your appointment</li>
          <li>• Please arrive 5–10 minutes early for your first visit</li>
          {service.isVirtual && <li>• A video call link will be emailed to you</li>}
        </ul>
      </div>

      <button
        onClick={onBookAgain}
        className="text-sm text-indigo-600 hover:underline font-medium"
      >
        Book another appointment
      </button>
    </div>
  )
}

export default function Booking() {
  const { practitioners, services, appointments, patients, addAppointment, addPatient } = useApp()
  const [step, setStep] = useState(0)
  const [practitionerId, setPractitionerId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [patientName, setPatientName] = useState('')

  const practitioner = practitioners.find(p => p.id === practitionerId)
  const service = services.find(s => s.id === serviceId)

  const availableServices = practitioner
    ? services.filter(s => practitioner.services.includes(s.id))
    : services

  const handleConfirm = (data: {
    firstName: string
    lastName: string
    email: string
    phone: string
    dob: string
    isNew: boolean
    notes: string
  }) => {
    // Auto-create patient if new
    const existing = patients.find(
      p => p.email.toLowerCase() === data.email.toLowerCase(),
    )
    let patientId = existing?.id ?? `pt${Date.now()}`

    if (!existing) {
      addPatient({
        id: patientId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        dateOfBirth: data.dob,
        address: '',
        city: '',
        state: '',
        zip: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyContactRelationship: '',
        notes: data.notes,
        referralSource: 'Online Booking',
        createdAt: new Date().toISOString(),
      })
    }

    const endMin =
      parseInt(time.split(':')[0]) * 60 +
      parseInt(time.split(':')[1]) +
      (service?.duration ?? 50)
    const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`

    addAppointment({
      id: `a${Date.now()}`,
      patientId,
      practitionerId,
      serviceId,
      date,
      startTime: time,
      endTime,
      status: 'scheduled',
      isVirtual: service?.isVirtual ?? false,
      notes: data.notes,
      createdAt: new Date().toISOString(),
    })

    setPatientName(`${data.firstName} ${data.lastName}`)
    setConfirmed(true)
  }

  const reset = () => {
    setStep(0)
    setPractitionerId('')
    setServiceId('')
    setDate('')
    setTime('')
    setConfirmed(false)
    setPatientName('')
  }

  const canContinue = [
    !!practitionerId,
    !!serviceId,
    !!(date && time),
    true,
  ][step]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Brain size={16} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm leading-tight">ClearMind</p>
              <p className="text-xs text-slate-400">Practice</p>
            </div>
          </div>
          <a
            href="/admin"
            className="text-xs text-slate-500 hover:text-indigo-600 transition-colors"
          >
            Admin Portal →
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {!confirmed ? (
          <>
            <StepIndicator step={step} />

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              {step === 0 && (
                <Step1
                  practitioners={practitioners}
                  selected={practitionerId}
                  onSelect={id => { setPractitionerId(id); setServiceId('') }}
                />
              )}
              {step === 1 && (
                <Step2
                  services={availableServices}
                  selected={serviceId}
                  onSelect={setServiceId}
                />
              )}
              {step === 2 && (
                <Step3
                  practitionerId={practitionerId}
                  serviceId={serviceId}
                  appointments={appointments}
                  selectedDate={date}
                  selectedTime={time}
                  onSelect={(d, t) => { setDate(d); setTime(t) }}
                />
              )}
              {step === 3 && <Step4 onSubmit={handleConfirm} />}

              {/* Navigation */}
              {step < 3 && (
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
                  <button
                    onClick={() => setStep(s => s - 1)}
                    disabled={step === 0}
                    className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 disabled:opacity-0 transition-colors"
                  >
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button
                    onClick={() => setStep(s => s + 1)}
                    disabled={!canContinue}
                    className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {step === 2 ? 'Enter Details' : 'Continue'}
                  </button>
                </div>
              )}
              {step === 3 && (
                <button
                  onClick={() => setStep(s => s - 1)}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mt-4 transition-colors"
                >
                  <ArrowLeft size={15} /> Back
                </button>
              )}
            </div>

            {/* Summary bar */}
            {(practitionerId || serviceId) && (
              <div className="mt-4 bg-white rounded-xl border border-slate-200 px-4 py-3 flex flex-wrap gap-3 text-sm text-slate-600">
                {practitioner && (
                  <span className="flex items-center gap-1.5">
                    <User size={13} className="text-indigo-500" />
                    <strong className="text-slate-900">{practitioner.name.split(' ').slice(-1)}</strong>
                  </span>
                )}
                {service && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} className="text-indigo-500" />
                    {service.name} · {service.duration}min · ${service.price}
                  </span>
                )}
                {date && time && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-indigo-500" />
                    {format(parseISO(date), 'EEE d MMM')} at {time}
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <Confirmation
              practitioner={practitioner!}
              service={service!}
              date={date}
              time={time}
              patientName={patientName}
              onBookAgain={reset}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 pb-8 text-center text-xs text-slate-400">
        <p>© 2024 ClearMind Practice · All sessions are confidential</p>
        <p className="mt-1">ABN 12 345 678 901 · 1300 CLEARMIND</p>
      </footer>
    </div>
  )
}
