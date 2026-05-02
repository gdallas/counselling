import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import {
  CalendarDays,
  DollarSign,
  Users,
  TrendingUp,
  Clock,
  Activity,
} from 'lucide-react'
import { format, startOfWeek, addDays, isToday, parseISO } from 'date-fns'

export default function Dashboard() {
  const { appointments, patients, invoices, practitioners, services } = useApp()

  const today = new Date()
  const todayStr = format(today, 'yyyy-MM-dd')

  const todayAppointments = useMemo(
    () => appointments.filter(a => a.date === todayStr),
    [appointments, todayStr],
  )

  const todayRevenue = useMemo(() => {
    return invoices
      .filter(i => i.paidDate === todayStr)
      .reduce((sum, i) => sum + i.total, 0)
  }, [invoices, todayStr])

  const weekRevenue = useMemo(() => {
    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(weekStart, i)
      const ds = format(d, 'yyyy-MM-dd')
      const rev = invoices
        .filter(inv => inv.paidDate === ds)
        .reduce((sum, inv) => sum + inv.total, 0)
      return {
        day: format(d, 'EEE'),
        revenue: rev,
        isToday: isToday(d),
      }
    })
    return days
  }, [invoices])

  const activePatients = patients.length

  const completedThisWeek = useMemo(() => {
    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    return appointments.filter(a => {
      const d = parseISO(a.date)
      return d >= weekStart && d <= today && a.status === 'completed'
    }).length
  }, [appointments])

  // Practitioner load for today
  const practitionerLoad = useMemo(() => {
    return practitioners.map(p => {
      const todayApts = todayAppointments.filter(a => a.practitionerId === p.id)
      const total = todayApts.length
      const maxSlots = 8
      return {
        practitioner: p,
        count: total,
        percent: Math.round((total / maxSlots) * 100),
      }
    })
  }, [practitioners, todayAppointments])

  // Activity feed (recent appointments)
  const recentActivity = useMemo(() => {
    return [...appointments]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8)
  }, [appointments])

  const getPatientName = (id: string) => {
    const pt = patients.find(p => p.id === id)
    return pt ? `${pt.firstName} ${pt.lastName}` : 'Unknown'
  }
  const getPractitionerName = (id: string) =>
    practitioners.find(p => p.id === id)?.name ?? 'Unknown'
  const getServiceName = (id: string) =>
    services.find(s => s.id === id)?.name ?? 'Unknown'

  const statCards = [
    {
      title: "Today's Appointments",
      value: todayAppointments.length,
      icon: CalendarDays,
      color: 'text-indigo-600 bg-indigo-50',
      sub: `${todayAppointments.filter(a => a.status === 'completed').length} completed`,
    },
    {
      title: "Today's Revenue",
      value: `$${todayRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-50',
      sub: 'Collected today',
    },
    {
      title: 'Active Patients',
      value: activePatients,
      icon: Users,
      color: 'text-sky-600 bg-sky-50',
      sub: 'Total registered',
    },
    {
      title: 'Completed This Week',
      value: completedThisWeek,
      icon: TrendingUp,
      color: 'text-violet-600 bg-violet-50',
      sub: 'Sessions completed',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          {format(today, 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(card => (
          <Card key={card.title}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.title}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
              </div>
              <div className={`p-2.5 rounded-lg ${card.color}`}>
                <card.icon size={20} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <Card className="xl:col-span-2">
          <CardHeader title="This Week's Revenue" subtitle="Daily collections" />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekRevenue} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `$${v}`} />
              <Tooltip
                formatter={(value: number) => [`$${value}`, 'Revenue']}
                contentStyle={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
              />
              <Bar
                dataKey="revenue"
                fill="#6366f1"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Practitioner Load */}
        <Card>
          <CardHeader title="Practitioner Load" subtitle="Today's utilisation" />
          <div className="space-y-4">
            {practitionerLoad.map(({ practitioner, count, percent }) => (
              <div key={practitioner.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                      style={{ backgroundColor: practitioner.color }}
                    >
                      {practitioner.avatar}
                    </div>
                    <span className="text-sm font-medium text-slate-700 truncate max-w-[120px]">
                      {practitioner.name.split(' ').slice(-1)[0]}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">{count} / 8</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: practitioner.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Today's Schedule</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              {todayAppointments.length} appointments
            </p>
          </div>
          <div className="divide-y divide-slate-50 max-h-[320px] overflow-y-auto scrollbar-thin">
            {todayAppointments.length === 0 ? (
              <div className="px-5 py-8 text-center text-slate-400 text-sm">
                No appointments today
              </div>
            ) : (
              todayAppointments
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map(apt => {
                  const pr = practitioners.find(p => p.id === apt.practitionerId)
                  return (
                    <div key={apt.id} className="px-5 py-3 flex items-center gap-3">
                      <div className="flex flex-col items-center w-12 shrink-0">
                        <span className="text-xs font-medium text-slate-700">
                          {apt.startTime}
                        </span>
                        <Clock size={10} className="text-slate-300 my-0.5" />
                        <span className="text-xs text-slate-400">{apt.endTime}</span>
                      </div>
                      <div
                        className="w-0.5 h-10 rounded-full shrink-0"
                        style={{ backgroundColor: pr?.color ?? '#94a3b8' }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {getPatientName(apt.patientId)}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {getServiceName(apt.serviceId)} · {pr?.name.split(' ').slice(-1)[0]}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                  )
                })
            )}
          </div>
        </Card>

        {/* Activity Feed */}
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Recent Activity</h3>
            <p className="text-sm text-slate-500 mt-0.5">Latest appointment updates</p>
          </div>
          <div className="divide-y divide-slate-50 max-h-[320px] overflow-y-auto scrollbar-thin">
            {recentActivity.map(apt => (
              <div key={apt.id} className="px-5 py-3 flex items-start gap-3">
                <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-100 flex items-center justify-center">
                  <Activity size={14} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">{getPatientName(apt.patientId)}</span>
                    {' — '}
                    {getServiceName(apt.serviceId)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {apt.date} · {getPractitionerName(apt.practitionerId)}
                  </p>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
