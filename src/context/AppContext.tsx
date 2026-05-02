import React, { createContext, useContext, useState, ReactNode } from 'react'
import {
  Appointment,
  Patient,
  ChartNote,
  Invoice,
  AppointmentStatus,
} from '../types'
import {
  appointments as initialAppointments,
  patients as initialPatients,
  chartNotes as initialNotes,
  invoices as initialInvoices,
  practitioners,
  services,
} from '../data/mockData'

interface AppContextType {
  appointments: Appointment[]
  patients: Patient[]
  chartNotes: ChartNote[]
  invoices: Invoice[]
  practitioners: typeof practitioners
  services: typeof services

  // Appointments
  addAppointment: (apt: Appointment) => void
  updateAppointment: (apt: Appointment) => void
  deleteAppointment: (id: string) => void
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void

  // Patients
  addPatient: (patient: Patient) => void
  updatePatient: (patient: Patient) => void
  deletePatient: (id: string) => void

  // Chart Notes
  addChartNote: (note: ChartNote) => void
  updateChartNote: (note: ChartNote) => void
  deleteChartNote: (id: string) => void

  // Invoices
  addInvoice: (invoice: Invoice) => void
  updateInvoice: (invoice: Invoice) => void
  deleteInvoice: (id: string) => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const [patients, setPatients] = useState<Patient[]>(initialPatients)
  const [chartNotes, setChartNotes] = useState<ChartNote[]>(initialNotes)
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)

  const addAppointment = (apt: Appointment) =>
    setAppointments(prev => [...prev, apt])

  const updateAppointment = (apt: Appointment) =>
    setAppointments(prev => prev.map(a => (a.id === apt.id ? apt : a)))

  const deleteAppointment = (id: string) =>
    setAppointments(prev => prev.filter(a => a.id !== id))

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) =>
    setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status } : a)))

  const addPatient = (patient: Patient) =>
    setPatients(prev => [...prev, patient])

  const updatePatient = (patient: Patient) =>
    setPatients(prev => prev.map(p => (p.id === patient.id ? patient : p)))

  const deletePatient = (id: string) =>
    setPatients(prev => prev.filter(p => p.id !== id))

  const addChartNote = (note: ChartNote) =>
    setChartNotes(prev => [...prev, note])

  const updateChartNote = (note: ChartNote) =>
    setChartNotes(prev => prev.map(n => (n.id === note.id ? note : n)))

  const deleteChartNote = (id: string) =>
    setChartNotes(prev => prev.filter(n => n.id !== id))

  const addInvoice = (invoice: Invoice) =>
    setInvoices(prev => [...prev, invoice])

  const updateInvoice = (invoice: Invoice) =>
    setInvoices(prev => prev.map(i => (i.id === invoice.id ? invoice : i)))

  const deleteInvoice = (id: string) =>
    setInvoices(prev => prev.filter(i => i.id !== id))

  return (
    <AppContext.Provider
      value={{
        appointments,
        patients,
        chartNotes,
        invoices,
        practitioners,
        services,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        updateAppointmentStatus,
        addPatient,
        updatePatient,
        deletePatient,
        addChartNote,
        updateChartNote,
        deleteChartNote,
        addInvoice,
        updateInvoice,
        deleteInvoice,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
