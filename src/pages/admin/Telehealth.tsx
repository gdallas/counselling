import { useState, useMemo } from 'react'
import { format, parseISO, isToday, isFuture } from 'date-fns'
import {
  Video, VideoOff, Mic, MicOff, Monitor, Phone, Shield, Lock,
  CheckCircle, Clock, Users, Wifi,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'

export default function Telehealth() {
  const { appointments, patients, practitioners, services } = useApp()
  const [activeSession, setActiveSession] = useState<string | null>(null)
  const [camOn, setCamOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [screenShare, setScreenShare] = useState(false)

  const virtualApts = useMemo(() => {
    return appointments
      .filter(a => a.isVirtual && (isToday(parseISO(a.date)) || isFuture(parseISO(a.date))))
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
  }, [appointments])

  const getPatientName = (id: string) => {
    const p = patients.find(p => p.id === id)
    return p ? `${p.firstName} ${p.lastName}` : '—'
  }
  const getPractitioner = (id: string) => practitioners.find(p => p.id === id)
  const getService = (id: string) => services.find(s => s.id === id)

  const sessionApt = appointments.find(a => a.id === activeSession)
  const sessionPatient = sessionApt ? patients.find(p => p.id === sessionApt.patientId) : null
  const sessionPractitioner = sessionApt ? getPractitioner(sessionApt.practitionerId) : null

  if (activeSession && sessionApt) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Live Session</h1>
            <p className="text-slate-500 text-sm">
              {getPatientName(sessionApt.patientId)} · {getService(sessionApt.serviceId)?.name}
            </p>
          </div>
          <Button
            variant="danger"
            onClick={() => setActiveSession(null)}
          >
            <Phone size={16} /> End Session
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Video area */}
          <div className="xl:col-span-2 space-y-4">
            {/* Remote video */}
            <div className="relative bg-slate-900 rounded-2xl aspect-video flex items-center justify-center overflow-hidden">
              <div className="flex flex-col items-center gap-4 text-white">
                <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center text-3xl font-bold">
                  {sessionPatient?.firstName[0]}{sessionPatient?.lastName[0]}
                </div>
                <p className="text-lg font-medium">
                  {getPatientName(sessionApt.patientId)}
                </p>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  Connected
                </div>
              </div>
              {/* Local video pip */}
              <div className="absolute bottom-4 right-4 w-36 h-24 bg-slate-800 rounded-xl border-2 border-slate-700 flex items-center justify-center">
                {camOn ? (
                  <div className="flex flex-col items-center gap-1 text-white text-xs">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-semibold">
                      {sessionPractitioner?.avatar}
                    </div>
                    <span>You</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 text-slate-400">
                    <VideoOff size={20} />
                    <span className="text-xs">Cam off</span>
                  </div>
                )}
              </div>
              {/* Recording badge */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-600 text-white text-xs px-2.5 py-1 rounded-full">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                LIVE
              </div>
              {/* Session timer */}
              <div className="absolute top-4 right-4 bg-black/50 text-white text-sm px-3 py-1 rounded-full">
                {sessionApt.startTime} – {sessionApt.endTime}
              </div>
            </div>

            {/* Controls */}
            <div className="bg-slate-900 rounded-2xl p-4 flex items-center justify-center gap-4">
              <button
                onClick={() => setMicOn(v => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  micOn ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-600 text-white'
                }`}
                title={micOn ? 'Mute' : 'Unmute'}
              >
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button
                onClick={() => setCamOn(v => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  camOn ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-600 text-white'
                }`}
                title={camOn ? 'Stop camera' : 'Start camera'}
              >
                {camOn ? <Video size={20} /> : <VideoOff size={20} />}
              </button>
              <button
                onClick={() => setScreenShare(v => !v)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  screenShare ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
                }`}
                title="Share screen"
              >
                <Monitor size={20} />
              </button>
              <button
                onClick={() => setActiveSession(null)}
                className="w-14 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center"
                title="End call"
              >
                <Phone size={20} className="rotate-[135deg]" />
              </button>
            </div>
          </div>

          {/* Session info */}
          <div className="space-y-4">
            <Card>
              <CardHeader title="Session Details" />
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Patient</p>
                  <p className="font-medium text-slate-900">{getPatientName(sessionApt.patientId)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Practitioner</p>
                  <p className="font-medium text-slate-900">{sessionPractitioner?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Service</p>
                  <p className="font-medium text-slate-900">{getService(sessionApt.serviceId)?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Time</p>
                  <p className="font-medium text-slate-900">{sessionApt.startTime} – {sessionApt.endTime}</p>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Compliance" subtitle="Session security" />
              <div className="space-y-2.5">
                {[
                  { label: 'End-to-end encrypted', icon: Lock, ok: true },
                  { label: 'HIPAA compliant', icon: Shield, ok: true },
                  { label: 'Session recorded', icon: Video, ok: false },
                  { label: 'Waiting room active', icon: Users, ok: true },
                  { label: 'Secure connection', icon: Wifi, ok: true },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      item.ok ? 'bg-emerald-100' : 'bg-slate-100'
                    }`}>
                      <item.icon size={14} className={item.ok ? 'text-emerald-600' : 'text-slate-400'} />
                    </div>
                    <span className="text-sm text-slate-700">{item.label}</span>
                    <div className="ml-auto">
                      {item.ok ? (
                        <CheckCircle size={15} className="text-emerald-500" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Telehealth</h1>
        <p className="text-slate-500 text-sm mt-1">Virtual session management</p>
      </div>

      {/* Compliance badges */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'HIPAA Compliant', icon: Shield, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
          { label: 'End-to-End Encrypted', icon: Lock, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
          { label: 'Secure Video', icon: Video, color: 'text-sky-600 bg-sky-50 border-sky-200' },
          { label: 'Waiting Room', icon: Users, color: 'text-violet-600 bg-violet-50 border-violet-200' },
        ].map(badge => (
          <div
            key={badge.label}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium ${badge.color}`}
          >
            <badge.icon size={16} />
            {badge.label}
          </div>
        ))}
      </div>

      {/* Upcoming virtual sessions */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Upcoming Virtual Sessions</h3>
          <p className="text-xs text-slate-500 mt-0.5">Today and future telehealth appointments</p>
        </div>

        {virtualApts.length === 0 ? (
          <div className="py-16 text-center">
            <Video size={40} className="mx-auto mb-3 text-slate-200" />
            <p className="text-slate-400 text-sm">No upcoming virtual sessions</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {virtualApts.map(apt => {
              const pt = patients.find(p => p.id === apt.patientId)
              const pr = getPractitioner(apt.practitionerId)
              const svc = getService(apt.serviceId)
              const aptToday = isToday(parseISO(apt.date))

              return (
                <div key={apt.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                    <Video size={22} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900">
                        {pt ? `${pt.firstName} ${pt.lastName}` : '—'}
                      </p>
                      {aptToday && (
                        <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                          Today
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500">
                      {svc?.name} · {pr?.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-400">
                      <Clock size={12} />
                      {format(parseISO(apt.date), 'EEE dd MMM')} · {apt.startTime} – {apt.endTime}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        apt.status === 'confirmed'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {apt.status}
                    </span>
                    {aptToday && (
                      <Button
                        size="sm"
                        onClick={() => setActiveSession(apt.id)}
                      >
                        <Video size={13} /> Join
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
