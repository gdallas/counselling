import { useState, useMemo } from 'react'
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { Appointment, AppointmentStatus } from '../../types'

const STATUS_OPTIONS: { value: AppointmentStatus; label: string }[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'completed', label: 'Completed' },
  { value: 'no-show', label: 'No-show' },
  { value: 'cancelled', label: 'Cancelled' },
]

const HOURS = Array.from({ length: 10 }, (_, i) => i + 8) // 8am-5pm

function AppointmentForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: Partial<Appointment>
  onSave: (apt: Appointment) => void
  onClose: () => void
}) {
  const { patients, practitioners, services } = useApp()
  const [form, setForm] = useState({
    patientId: initial?.patientId ?? '',
    practitionerId: initial?.practitionerId ?? '',
    serviceId: initial?.serviceId ?? '',
    date: initial?.date ?? format(new Date(), 'yyyy-MM-dd'),
    startTime: initial?.startTime ?? '09:00',
    status: (initial?.status ?? 'scheduled') as AppointmentStatus,
    isVirtual: initial?.isVirtual ?? false,
    notes: initial?.notes ?? '',
  })

  const selectedService = services.find(s => s.id === form.serviceId)

  const calcEnd = (start: string, duration: number) => {
    const [h, m] = start.split(':').map(Number)
    const total = h * 60 + m + duration
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  }

  const handleSave = () => {
    if (!form.patientId || !form.practitionerId || !form.serviceId || !form.date) return
    const svc = services.find(s => s.id === form.serviceId)
    const endTime = svc ? calcEnd(form.startTime, svc.duration) : form.startTime
    onSave({
      id: initial?.id ?? `a${Date.now()}`,
      ...form,
      endTime,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <div className="space-y-4">
      <Select
        label="Patient"
        value={form.patientId}
        onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))}
        options={[
          { value: '', label: 'Select patient...' },
          ...patients.map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName}` })),
        ]}
      />
      <Select
        label="Practitioner"
        value={form.practitionerId}
        onChange={e => setForm(f => ({ ...f, practitionerId: e.target.value }))}
        options={[
          { value: '', label: 'Select practitioner...' },
          ...practitioners.map(p => ({ value: p.id, label: p.name })),
        ]}
      />
      <Select
        label="Service"
        value={form.serviceId}
        onChange={e =>
          setForm(f => ({
            ...f,
            serviceId: e.target.value,
            isVirtual: services.find(s => s.id === e.target.value)?.isVirtual ?? false,
          }))
        }
        options={[
          { value: '', label: 'Select service...' },
          ...services.map(s => ({ value: s.id, label: `${s.name} (${s.duration}min — $${s.price})` })),
        ]}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Date"
          type="date"
          value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
        />
        <Input
          label="Start Time"
          type="time"
          value={form.startTime}
          onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
        />
      </div>
      {selectedService && (
        <p className="text-xs text-slate-500">
          End time: {calcEnd(form.startTime, selectedService.duration)} · Duration: {selectedService.duration} min
        </p>
      )}
      <Select
        label="Status"
        value={form.status}
        onChange={e => setForm(f => ({ ...f, status: e.target.value as AppointmentStatus }))}
        options={STATUS_OPTIONS}
      />
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="virtual"
          checked={form.isVirtual}
          onChange={e => setForm(f => ({ ...f, isVirtual: e.target.checked }))}
          className="rounded border-slate-300 text-indigo-600"
        />
        <label htmlFor="virtual" className="text-sm text-slate-700">Virtual / Telehealth session</label>
      </div>
      <Textarea
        label="Notes (optional)"
        value={form.notes}
        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        rows={2}
        placeholder="Any additional notes..."
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} disabled={!form.patientId || !form.practitionerId || !form.serviceId}>
          Save Appointment
        </Button>
      </div>
    </div>
  )
}

export default function Schedule() {
  const { appointments, patients, practitioners, services, addAppointment, updateAppointment, deleteAppointment, updateAppointmentStatus } = useApp()
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; apt?: Appointment } | null>(null)
  const [filter, setFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const weekDays = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
  [weekStart])

  const getPatientName = (id: string) => {
    const p = patients.find(p => p.id === id)
    return p ? `${p.firstName} ${p.lastName}` : ''
  }
  const getPractitioner = (id: string) => practitioners.find(p => p.id === id)
  const getService = (id: string) => services.find(s => s.id === id)

  // Calendar: appointments per day
  const aptsForDay = (day: Date) =>
    appointments
      .filter(a => isSameDay(parseISO(a.date), day))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))

  // Table view with filters
  const filteredApts = useMemo(() => {
    return appointments
      .filter(a => {
        const name = getPatientName(a.patientId).toLowerCase()
        const matchSearch = !filter || name.includes(filter.toLowerCase())
        const matchStatus = statusFilter === 'all' || a.status === statusFilter
        return matchSearch && matchStatus
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime))
  }, [appointments, filter, statusFilter])

  const handleSave = (apt: Appointment) => {
    if (modal?.type === 'edit') {
      updateAppointment(apt)
    } else {
      addAppointment(apt)
    }
    setModal(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Schedule</h1>
          <p className="text-slate-500 text-sm mt-1">Manage appointments and calendar</p>
        </div>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={16} /> New Appointment
        </Button>
      </div>

      {/* Weekly Calendar */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-4">
          <button
            onClick={() => setWeekStart(w => addDays(w, -7))}
            className="p-1.5 rounded-lg hover:bg-slate-100"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-medium text-slate-900">
            {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </span>
          <button
            onClick={() => setWeekStart(w => addDays(w, 7))}
            className="p-1.5 rounded-lg hover:bg-slate-100"
          >
            <ChevronRight size={18} />
          </button>
          <button
            onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            className="text-sm text-indigo-600 hover:underline ml-2"
          >
            Today
          </button>
        </div>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-7 min-w-[700px]">
            {weekDays.map(day => {
              const dayApts = aptsForDay(day)
              const isToday = isSameDay(day, new Date())
              return (
                <div
                  key={day.toISOString()}
                  className="border-r border-slate-100 last:border-r-0"
                >
                  <div
                    className={`px-2 py-2 text-center border-b border-slate-100 ${
                      isToday ? 'bg-indigo-50' : ''
                    }`}
                  >
                    <p className="text-xs text-slate-400">{format(day, 'EEE')}</p>
                    <p
                      className={`text-sm font-semibold mt-0.5 ${
                        isToday ? 'text-indigo-600' : 'text-slate-700'
                      }`}
                    >
                      {format(day, 'd')}
                    </p>
                  </div>
                  <div className="p-1.5 min-h-[140px] space-y-1">
                    {dayApts.map(apt => {
                      const pr = getPractitioner(apt.practitionerId)
                      return (
                        <button
                          key={apt.id}
                          className="w-full text-left rounded-md p-1.5 text-xs hover:opacity-80 transition-opacity"
                          style={{ backgroundColor: (pr?.color ?? '#6366f1') + '20', borderLeft: `3px solid ${pr?.color ?? '#6366f1'}` }}
                          onClick={() => setModal({ type: 'edit', apt })}
                        >
                          <p className="font-medium truncate" style={{ color: pr?.color }}>
                            {apt.startTime} {getPatientName(apt.patientId).split(' ')[0]}
                          </p>
                          <p className="text-slate-500 truncate">
                            {getService(apt.serviceId)?.name}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Appointment Table */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
          <h3 className="font-semibold text-slate-900 mr-auto">All Appointments</h3>
          <Input
            placeholder="Search patient..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="w-full sm:w-48"
          />
          <Select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              ...STATUS_OPTIONS,
            ]}
            className="w-full sm:w-40"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Date', 'Time', 'Patient', 'Practitioner', 'Service', 'Status', ''].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredApts.map(apt => (
                <tr key={apt.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-700">{apt.date}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {apt.startTime} – {apt.endTime}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {getPatientName(apt.patientId)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {getPractitioner(apt.practitionerId)?.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {getService(apt.serviceId)?.name}
                    {apt.isVirtual && (
                      <span className="ml-1.5 text-xs text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded">Virtual</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={apt.status}
                      onChange={e => updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)}
                      className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {STATUS_OPTIONS.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setModal({ type: 'edit', apt })}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this appointment?')) deleteAppointment(apt.id)
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredApts.length === 0 && (
            <div className="text-center py-10 text-slate-400 text-sm">No appointments found</div>
          )}
        </div>
      </Card>

      {modal && (
        <Modal
          open
          onClose={() => setModal(null)}
          title={modal.type === 'create' ? 'New Appointment' : 'Edit Appointment'}
          size="md"
        >
          <AppointmentForm
            initial={modal.apt}
            onSave={handleSave}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  )
}
