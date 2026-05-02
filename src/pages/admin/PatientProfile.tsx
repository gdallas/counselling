import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Phone, Mail, MapPin, Shield, Calendar, FileText, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { differenceInYears, parseISO, format } from 'date-fns'

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { patients, appointments, chartNotes, invoices, practitioners, services } = useApp()

  const patient = patients.find(p => p.id === id)
  if (!patient) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Patient not found.</p>
        <Button variant="ghost" onClick={() => navigate('/admin/patients')} className="mt-4">
          <ArrowLeft size={16} /> Back to Patients
        </Button>
      </div>
    )
  }

  const patientApts = appointments
    .filter(a => a.patientId === id)
    .sort((a, b) => b.date.localeCompare(a.date))

  const patientNotes = chartNotes
    .filter(n => n.patientId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const patientInvoices = invoices
    .filter(i => i.patientId === id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const age = patient.dateOfBirth
    ? differenceInYears(new Date(), parseISO(patient.dateOfBirth))
    : null

  const getServiceName = (id: string) => services.find(s => s.id === id)?.name ?? '—'
  const getPractitionerName = (id: string) => practitioners.find(p => p.id === id)?.name ?? '—'

  const outstanding = patientInvoices
    .filter(i => i.status !== 'paid')
    .reduce((sum, i) => sum + i.total, 0)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/patients')}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {patient.firstName} {patient.lastName}
          </h1>
          <p className="text-slate-500 text-sm">Patient profile</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Link to="/admin/documentation">
            <Button variant="secondary">
              <FileText size={15} /> Add Note
            </Button>
          </Link>
          <Link to="/admin/schedule">
            <Button>
              <Plus size={15} /> Book Appointment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Profile card */}
        <Card>
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold mb-3">
              {patient.firstName[0]}{patient.lastName[0]}
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {patient.firstName} {patient.lastName}
            </h2>
            {age !== null && (
              <p className="text-slate-500 text-sm">
                Age {age} · DOB {format(parseISO(patient.dateOfBirth), 'dd MMM yyyy')}
              </p>
            )}
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5 text-slate-600">
              <Mail size={15} className="text-slate-400 mt-0.5 shrink-0" />
              <span className="break-all">{patient.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Phone size={15} className="text-slate-400 shrink-0" />
              {patient.phone}
            </div>
            <div className="flex items-start gap-2.5 text-slate-600">
              <MapPin size={15} className="text-slate-400 mt-0.5 shrink-0" />
              <span>
                {patient.address}, {patient.city} {patient.state} {patient.zip}
              </span>
            </div>
            {patient.insuranceProvider && (
              <div className="flex items-center gap-2.5 text-slate-600">
                <Shield size={15} className="text-slate-400 shrink-0" />
                {patient.insuranceProvider} · {patient.insuranceMemberId}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 mb-2">Emergency Contact</p>
            <p className="text-sm text-slate-700">{patient.emergencyContactName}</p>
            <p className="text-xs text-slate-500">{patient.emergencyContactRelationship} · {patient.emergencyContactPhone}</p>
          </div>

          {outstanding > 0 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm font-medium text-amber-800">Outstanding Balance</p>
              <p className="text-lg font-bold text-amber-900">${outstanding}</p>
            </div>
          )}
        </Card>

        {/* Appointments + Notes + Invoices */}
        <div className="xl:col-span-2 space-y-6">
          {/* Appointment History */}
          <Card padding={false}>
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Appointment History</h3>
              <p className="text-xs text-slate-500 mt-0.5">{patientApts.length} total</p>
            </div>
            <div className="divide-y divide-slate-50 max-h-60 overflow-y-auto scrollbar-thin">
              {patientApts.length === 0 ? (
                <div className="px-5 py-6 text-sm text-slate-400 text-center">No appointments yet</div>
              ) : (
                patientApts.map(apt => (
                  <div key={apt.id} className="px-5 py-3 flex items-center gap-3">
                    <Calendar size={15} className="text-slate-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">
                        {getServiceName(apt.serviceId)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {apt.date} · {apt.startTime} · {getPractitionerName(apt.practitionerId)}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Chart Notes */}
          <Card padding={false}>
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Chart Notes</h3>
              <p className="text-xs text-slate-500 mt-0.5">{patientNotes.length} notes</p>
            </div>
            <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto scrollbar-thin">
              {patientNotes.length === 0 ? (
                <div className="px-5 py-6 text-sm text-slate-400 text-center">No chart notes yet</div>
              ) : (
                patientNotes.map(note => (
                  <div key={note.id} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-800">{note.template}</span>
                      <span className="text-xs text-slate-400">
                        {format(parseISO(note.createdAt), 'dd MMM yyyy')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {Object.values(note.content).find(v => v) as string}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Invoices */}
          <Card padding={false}>
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">Invoices</h3>
            </div>
            <div className="divide-y divide-slate-50 max-h-48 overflow-y-auto scrollbar-thin">
              {patientInvoices.length === 0 ? (
                <div className="px-5 py-6 text-sm text-slate-400 text-center">No invoices</div>
              ) : (
                patientInvoices.map(inv => (
                  <div key={inv.id} className="px-5 py-3 flex items-center gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{inv.invoiceNumber}</p>
                      <p className="text-xs text-slate-400">Due: {inv.dueDate}</p>
                    </div>
                    <span className="font-semibold text-slate-900">${inv.total}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        inv.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : inv.status === 'overdue'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
