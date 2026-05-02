import { useState, useMemo } from 'react'
import { format, parseISO } from 'date-fns'
import { Plus, Send, CheckCircle, AlertCircle, Clock, Download } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Input, Select, Textarea } from '../../components/ui/Input'
import { Invoice, InvoiceStatus, PaymentMethod } from '../../types'

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'bg-slate-100 text-slate-600',
  sent: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  overdue: 'bg-red-100 text-red-700',
}

function InvoiceForm({
  onSave,
  onClose,
}: {
  onSave: (inv: Invoice) => void
  onClose: () => void
}) {
  const { patients, appointments, services } = useApp()
  const [form, setForm] = useState({
    patientId: '',
    appointmentId: '',
    description: '',
    unitPrice: '',
    discount: '0',
    paymentMethod: '' as PaymentMethod | '',
    dueDate: format(new Date(Date.now() + 14 * 86400000), 'yyyy-MM-dd'),
    notes: '',
    status: 'draft' as InvoiceStatus,
  })

  const selectedApt = appointments.find(a => a.id === form.appointmentId)
  const selectedSvc = services.find(s => s.id === selectedApt?.serviceId)

  const unitPrice = selectedSvc
    ? selectedSvc.price
    : parseFloat(form.unitPrice) || 0
  const discountPct = parseFloat(form.discount) || 0
  const discountAmt = Math.round((unitPrice * discountPct) / 100 * 100) / 100
  const total = unitPrice - discountAmt

  const handleAptChange = (aptId: string) => {
    const apt = appointments.find(a => a.id === aptId)
    const svc = services.find(s => s.id === apt?.serviceId)
    setForm(f => ({
      ...f,
      appointmentId: aptId,
      description: svc?.name ?? f.description,
      unitPrice: svc ? String(svc.price) : f.unitPrice,
    }))
  }

  const patientApts = appointments.filter(a => a.patientId === form.patientId)

  const handleSave = () => {
    if (!form.patientId) return
    const desc = form.description || selectedSvc?.name || 'Therapy Session'
    const inv: Invoice = {
      id: `inv${Date.now()}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      patientId: form.patientId,
      appointmentId: form.appointmentId || undefined,
      items: [{ description: desc, unitPrice, quantity: 1, total: unitPrice }],
      subtotal: unitPrice,
      discountPercent: discountPct,
      discountAmount: discountAmt,
      total,
      status: form.status,
      paymentMethod: form.paymentMethod || undefined,
      dueDate: form.dueDate,
      paidDate: form.status === 'paid' ? format(new Date(), 'yyyy-MM-dd') : undefined,
      notes: form.notes,
      createdAt: new Date().toISOString(),
    }
    onSave(inv)
  }

  return (
    <div className="space-y-4">
      <Select
        label="Patient *"
        value={form.patientId}
        onChange={e => setForm(f => ({ ...f, patientId: e.target.value, appointmentId: '' }))}
        options={[
          { value: '', label: 'Select patient...' },
          ...patients.map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName}` })),
        ]}
      />
      {form.patientId && (
        <Select
          label="Link to Appointment (optional)"
          value={form.appointmentId}
          onChange={e => handleAptChange(e.target.value)}
          options={[
            { value: '', label: 'No appointment linked' },
            ...patientApts.map(a => ({
              value: a.id,
              label: `${a.date} ${a.startTime} — ${services.find(s => s.id === a.serviceId)?.name}`,
            })),
          ]}
        />
      )}
      <Input
        label="Description"
        value={form.description || (selectedSvc?.name ?? '')}
        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
        placeholder="Service description..."
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Amount ($)"
          type="number"
          value={form.appointmentId ? String(unitPrice) : form.unitPrice}
          readOnly={!!form.appointmentId}
          onChange={e => setForm(f => ({ ...f, unitPrice: e.target.value }))}
        />
        <Input
          label="Discount (%)"
          type="number"
          min="0"
          max="100"
          value={form.discount}
          onChange={e => setForm(f => ({ ...f, discount: e.target.value }))}
        />
      </div>

      {discountPct > 0 && (
        <div className="p-3 bg-slate-50 rounded-lg text-sm space-y-1">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span><span>${unitPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-red-600">
            <span>Discount ({discountPct}%)</span><span>-${discountAmt.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-900 pt-1 border-t border-slate-200">
            <span>Total</span><span>${total.toFixed(2)}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Status"
          value={form.status}
          onChange={e => setForm(f => ({ ...f, status: e.target.value as InvoiceStatus }))}
          options={[
            { value: 'draft', label: 'Draft' },
            { value: 'sent', label: 'Sent' },
            { value: 'paid', label: 'Paid' },
            { value: 'overdue', label: 'Overdue' },
          ]}
        />
        <Select
          label="Payment Method"
          value={form.paymentMethod}
          onChange={e => setForm(f => ({ ...f, paymentMethod: e.target.value as PaymentMethod }))}
          options={[
            { value: '', label: 'None' },
            { value: 'cash', label: 'Cash' },
            { value: 'card', label: 'Card' },
            { value: 'insurance', label: 'Insurance' },
            { value: 'bank-transfer', label: 'Bank Transfer' },
          ]}
        />
      </div>
      <Input
        label="Due Date"
        type="date"
        value={form.dueDate}
        onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
      />
      <Textarea
        label="Notes"
        value={form.notes}
        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
        rows={2}
        placeholder="Any billing notes..."
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} disabled={!form.patientId}>
          Create Invoice
        </Button>
      </div>
    </div>
  )
}

export default function Billing() {
  const { invoices, patients, addInvoice, updateInvoice } = useApp()
  const [modal, setModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const getPatient = (id: string) => patients.find(p => p.id === id)

  const filtered = useMemo(() =>
    invoices
      .filter(i => statusFilter === 'all' || i.status === statusFilter)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  [invoices, statusFilter])

  const stats = useMemo(() => {
    const paid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
    const outstanding = invoices.filter(i => i.status !== 'paid').reduce((s, i) => s + i.total, 0)
    const overdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.total, 0)
    return { paid, outstanding, overdue }
  }, [invoices])

  // Outstanding balances per patient
  const patientBalances = useMemo(() => {
    const map: Record<string, number> = {}
    invoices
      .filter(i => i.status !== 'paid')
      .forEach(i => {
        map[i.patientId] = (map[i.patientId] ?? 0) + i.total
      })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .filter(([, v]) => v > 0)
  }, [invoices])

  const markPaid = (inv: Invoice) => {
    updateInvoice({
      ...inv,
      status: 'paid',
      paidDate: format(new Date(), 'yyyy-MM-dd'),
    })
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing & Invoices</h1>
          <p className="text-slate-500 text-sm mt-1">Track payments and outstanding balances</p>
        </div>
        <Button onClick={() => setModal(true)}>
          <Plus size={15} /> New Invoice
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Collected', value: stats.paid, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
          { label: 'Outstanding', value: stats.outstanding, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
          { label: 'Overdue', value: stats.overdue, color: 'text-red-600', bg: 'bg-red-50', icon: AlertCircle },
        ].map(s => (
          <Card key={s.label}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color}`}>${s.value.toLocaleString()}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${s.bg}`}>
                <s.icon size={20} className={s.color} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Invoice table */}
        <Card padding={false} className="xl:col-span-2">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <h3 className="font-semibold text-slate-900 mr-auto">Invoices</h3>
            <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'draft', label: 'Draft' },
                { value: 'sent', label: 'Sent' },
                { value: 'paid', label: 'Paid' },
                { value: 'overdue', label: 'Overdue' },
              ]}
              className="w-36"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Invoice', 'Patient', 'Amount', 'Due Date', 'Status', ''].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(inv => {
                  const pt = getPatient(inv.patientId)
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{inv.invoiceNumber}</p>
                        <p className="text-xs text-slate-400">
                          {format(parseISO(inv.createdAt), 'dd MMM yyyy')}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {pt ? `${pt.firstName} ${pt.lastName}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-slate-900">${inv.total.toFixed(2)}</span>
                        {inv.discountPercent > 0 && (
                          <span className="ml-1 text-xs text-red-500">-{inv.discountPercent}%</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{inv.dueDate}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[inv.status]}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {inv.status !== 'paid' && (
                            <button
                              onClick={() => markPaid(inv)}
                              className="text-xs px-2 py-1 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-md font-medium"
                            >
                              Mark Paid
                            </button>
                          )}
                          {(inv.status === 'sent' || inv.status === 'overdue') && (
                            <button
                              onClick={() => alert(`Reminder sent to ${pt?.email}`)}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                              title="Send reminder"
                            >
                              <Send size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-10 text-slate-400 text-sm">No invoices found</div>
            )}
          </div>
        </Card>

        {/* Outstanding balances */}
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Outstanding Balances</h3>
            <p className="text-xs text-slate-500 mt-0.5">Patients with unpaid invoices</p>
          </div>
          <div className="divide-y divide-slate-50">
            {patientBalances.length === 0 ? (
              <div className="px-5 py-6 text-sm text-slate-400 text-center">
                <CheckCircle size={28} className="mx-auto mb-2 text-emerald-300" />
                All cleared!
              </div>
            ) : (
              patientBalances.map(([patientId, balance]) => {
                const pt = getPatient(patientId)
                return (
                  <div key={patientId} className="px-5 py-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-semibold shrink-0">
                      {pt?.firstName[0]}{pt?.lastName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {pt ? `${pt.firstName} ${pt.lastName}` : '—'}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{pt?.email}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-red-600">${balance.toFixed(2)}</p>
                      <button
                        onClick={() => alert(`Reminder sent to ${pt?.email}`)}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        Send reminder
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>
      </div>

      {modal && (
        <Modal open onClose={() => setModal(false)} title="New Invoice" size="md">
          <InvoiceForm onSave={inv => { addInvoice(inv); setModal(false) }} onClose={() => setModal(false)} />
        </Modal>
      )}
    </div>
  )
}
