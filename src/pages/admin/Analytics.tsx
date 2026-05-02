import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { TrendingUp, Users, DollarSign, CalendarCheck } from 'lucide-react'
import { format, parseISO, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns'

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function Analytics() {
  const { appointments, invoices, patients, services } = useApp()

  // Monthly revenue (last 6 months)
  const monthlyRevenue = useMemo(() => {
    const now = new Date()
    const months = eachMonthOfInterval({
      start: subMonths(now, 5),
      end: now,
    })
    return months.map(m => {
      const start = startOfMonth(m)
      const end = endOfMonth(m)
      const rev = invoices
        .filter(i => {
          if (!i.paidDate) return false
          const d = parseISO(i.paidDate)
          return d >= start && d <= end
        })
        .reduce((sum, i) => sum + i.total, 0)
      return {
        month: format(m, 'MMM'),
        revenue: rev,
      }
    })
  }, [invoices])

  // Appointment status breakdown
  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    appointments.forEach(a => {
      counts[a.status] = (counts[a.status] ?? 0) + 1
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [appointments])

  // Service performance
  const servicePerformance = useMemo(() => {
    return services.map(svc => {
      const apts = appointments.filter(a => a.serviceId === svc.id)
      const completed = apts.filter(a => a.status === 'completed').length
      const revenue = invoices
        .filter(i => apts.some(a => a.id === i.appointmentId) && i.status === 'paid')
        .reduce((sum, i) => sum + i.total, 0)
      const noShowRate = apts.length > 0
        ? Math.round((apts.filter(a => a.status === 'no-show').length / apts.length) * 100)
        : 0
      return {
        name: svc.name,
        total: apts.length,
        completed,
        revenue,
        noShowRate,
      }
    }).sort((a, b) => b.total - a.total)
  }, [services, appointments, invoices])

  // KPIs
  const kpis = useMemo(() => {
    const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0)
    const completed = appointments.filter(a => a.status === 'completed').length
    const noShows = appointments.filter(a => a.status === 'no-show').length
    const noShowRate = appointments.length > 0
      ? Math.round((noShows / appointments.length) * 100)
      : 0
    const avgRevenue = completed > 0 ? Math.round(totalRevenue / completed) : 0
    return { totalRevenue, completed, noShowRate, avgRevenue }
  }, [appointments, invoices])

  const statusColors: Record<string, string> = {
    scheduled: '#94a3b8',
    confirmed: '#0ea5e9',
    arrived: '#f59e0b',
    completed: '#10b981',
    'no-show': '#ef4444',
    cancelled: '#f87171',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">Practice performance and insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Revenue',
            value: `$${kpis.totalRevenue.toLocaleString()}`,
            icon: DollarSign,
            color: 'text-emerald-600 bg-emerald-50',
            sub: 'All time collected',
          },
          {
            label: 'Completed Sessions',
            value: kpis.completed,
            icon: CalendarCheck,
            color: 'text-indigo-600 bg-indigo-50',
            sub: 'Total sessions done',
          },
          {
            label: 'No-show Rate',
            value: `${kpis.noShowRate}%`,
            icon: TrendingUp,
            color: 'text-amber-600 bg-amber-50',
            sub: 'Vs all appointments',
          },
          {
            label: 'Avg Revenue / Session',
            value: `$${kpis.avgRevenue}`,
            icon: Users,
            color: 'text-violet-600 bg-violet-50',
            sub: 'Per completed session',
          },
        ].map(k => (
          <Card key={k.label}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{k.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{k.value}</p>
                <p className="text-xs text-slate-400 mt-1">{k.sub}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${k.color}`}>
                <k.icon size={20} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Monthly Revenue */}
        <Card className="xl:col-span-2">
          <CardHeader title="Monthly Revenue" subtitle="Last 6 months" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyRevenue} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `$${v}`} />
              <Tooltip
                formatter={(v: number) => [`$${v}`, 'Revenue']}
                contentStyle={{ border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px' }}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Status Pie */}
        <Card>
          <CardHeader title="Appointment Status" subtitle="All time breakdown" />
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={statusBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {statusBreakdown.map((entry, i) => (
                  <Cell
                    key={entry.name}
                    fill={statusColors[entry.name] ?? COLORS[i % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '13px' }}
              />
              <Legend
                formatter={(value) => <span className="text-xs text-slate-600 capitalize">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Service Performance Table */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Service Performance</h3>
          <p className="text-xs text-slate-500 mt-0.5">Breakdown by service type</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Service', 'Total Booked', 'Completed', 'Revenue', 'No-show Rate'].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {servicePerformance.map(row => (
                <tr key={row.name} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{row.name}</td>
                  <td className="px-4 py-3 text-slate-600">{row.total}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-700">{row.completed}</span>
                      {row.total > 0 && (
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5 max-w-16">
                          <div
                            className="h-1.5 rounded-full bg-emerald-500"
                            style={{ width: `${(row.completed / row.total) * 100}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">${row.revenue.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        row.noShowRate > 15
                          ? 'bg-red-100 text-red-700'
                          : row.noShowRate > 5
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {row.noShowRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
