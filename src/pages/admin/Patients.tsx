import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Pencil, Trash2, User, Phone, Mail, Calendar } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select } from '../../components/ui/Input'
import { Patient } from '../../types'
import { differenceInYears, parseISO } from 'date-fns'

function PatientForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: Partial<Patient>
  onSave: (p: Patient) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<Partial<Patient>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    insuranceProvider: '',
    insuranceMemberId: '',
    referralSource: '',
    notes: '',
    ...initial,
  })

  const set = (key: keyof Patient, val: string) =>
    setForm(f => ({ ...f, [key]: val }))

  const handleSave = () => {
    if (!form.firstName || !form.lastName || !form.email) return
    onSave({
      ...form,
      id: initial?.id ?? `pt${Date.now()}`,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    } as Patient)
  }

  const stateOptions = [
    { value: '', label: 'Select state...' },
    ...['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map(s => ({ value: s, label: s })),
  ]

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Personal Details</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="First Name *" value={form.firstName ?? ''} onChange={e => set('firstName', e.target.value)} />
          <Input label="Last Name *" value={form.lastName ?? ''} onChange={e => set('lastName', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <Input label="Email *" type="email" value={form.email ?? ''} onChange={e => set('email', e.target.value)} />
          <Input label="Phone" value={form.phone ?? ''} onChange={e => set('phone', e.target.value)} />
        </div>
        <div className="mt-3">
          <Input label="Date of Birth" type="date" value={form.dateOfBirth ?? ''} onChange={e => set('dateOfBirth', e.target.value)} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Address</p>
        <Input label="Street Address" value={form.address ?? ''} onChange={e => set('address', e.target.value)} />
        <div className="grid grid-cols-3 gap-3 mt-3">
          <Input label="City" value={form.city ?? ''} onChange={e => set('city', e.target.value)} />
          <Select label="State" value={form.state ?? ''} onChange={e => set('state', e.target.value)} options={stateOptions} />
          <Input label="Postcode" value={form.zip ?? ''} onChange={e => set('zip', e.target.value)} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Emergency Contact</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Name" value={form.emergencyContactName ?? ''} onChange={e => set('emergencyContactName', e.target.value)} />
          <Input label="Phone" value={form.emergencyContactPhone ?? ''} onChange={e => set('emergencyContactPhone', e.target.value)} />
        </div>
        <div className="mt-3">
          <Input label="Relationship" value={form.emergencyContactRelationship ?? ''} onChange={e => set('emergencyContactRelationship', e.target.value)} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Insurance & Referral</p>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Insurance Provider" value={form.insuranceProvider ?? ''} onChange={e => set('insuranceProvider', e.target.value)} />
          <Input label="Member ID" value={form.insuranceMemberId ?? ''} onChange={e => set('insuranceMemberId', e.target.value)} />
        </div>
        <div className="mt-3">
          <Input label="Referral Source" value={form.referralSource ?? ''} onChange={e => set('referralSource', e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} disabled={!form.firstName || !form.lastName || !form.email}>
          Save Patient
        </Button>
      </div>
    </div>
  )
}

export default function Patients() {
  const { patients, appointments, addPatient, updatePatient, deletePatient } = useApp()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; patient?: Patient } | null>(null)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return patients.filter(
      p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.phone.includes(q),
    )
  }, [patients, search])

  const getAge = (dob: string) => {
    try {
      return differenceInYears(new Date(), parseISO(dob))
    } catch {
      return '—'
    }
  }

  const getLastVisit = (patientId: string) => {
    const past = appointments
      .filter(a => a.patientId === patientId && a.status === 'completed')
      .sort((a, b) => b.date.localeCompare(a.date))
    return past[0]?.date ?? null
  }

  const handleSave = (p: Patient) => {
    if (modal?.type === 'edit') {
      updatePatient(p)
    } else {
      addPatient(p)
    }
    setModal(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="text-slate-500 text-sm mt-1">{patients.length} registered patients</p>
        </div>
        <Button onClick={() => setModal({ type: 'create' })}>
          <Plus size={16} /> Add Patient
        </Button>
      </div>

      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Patient', 'Age', 'Contact', 'Insurance', 'Last Visit', 'Visits', ''].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(patient => {
                const totalVisits = appointments.filter(
                  a => a.patientId === patient.id && a.status === 'completed',
                ).length
                const lastVisit = getLastVisit(patient.id)
                return (
                  <tr
                    key={patient.id}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/admin/patients/${patient.id}`)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-sm shrink-0">
                          {patient.firstName[0]}{patient.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">
                            {patient.firstName} {patient.lastName}
                          </p>
                          <p className="text-xs text-slate-400">ID: {patient.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{getAge(patient.dateOfBirth)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1 text-slate-600">
                          <Mail size={11} className="text-slate-400" /> {patient.email}
                        </span>
                        <span className="flex items-center gap-1 text-slate-500 text-xs">
                          <Phone size={11} className="text-slate-400" /> {patient.phone}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {patient.insuranceProvider ?? <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lastVisit ? (
                        <span className="flex items-center gap-1">
                          <Calendar size={12} className="text-slate-400" /> {lastVisit}
                        </span>
                      ) : (
                        <span className="text-slate-300">No visits</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{totalVisits}</td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setModal({ type: 'edit', patient })}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${patient.firstName} ${patient.lastName}?`)) {
                              deletePatient(patient.id)
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-slate-400 text-sm flex flex-col items-center gap-2">
              <User size={32} className="text-slate-200" />
              No patients found
            </div>
          )}
        </div>
      </Card>

      {modal && (
        <Modal
          open
          onClose={() => setModal(null)}
          title={modal.type === 'create' ? 'Add New Patient' : 'Edit Patient'}
          size="lg"
        >
          <PatientForm
            initial={modal.patient}
            onSave={handleSave}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  )
}
