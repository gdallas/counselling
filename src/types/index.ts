export interface Practitioner {
  id: string
  name: string
  title: string
  specialty: string
  bio: string
  avatar: string
  color: string
  services: string[]
  availableDays: number[] // 0=Sun, 1=Mon, ... 6=Sat
  startHour: number
  endHour: number
}

export interface Service {
  id: string
  name: string
  duration: number // minutes
  price: number
  description: string
  isVirtual: boolean
  category: string
}

export interface Patient {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  address: string
  city: string
  state: string
  zip: string
  emergencyContactName: string
  emergencyContactPhone: string
  emergencyContactRelationship: string
  insuranceProvider?: string
  insuranceMemberId?: string
  referralSource?: string
  notes?: string
  createdAt: string
}

export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'arrived'
  | 'completed'
  | 'no-show'
  | 'cancelled'

export interface Appointment {
  id: string
  patientId: string
  practitionerId: string
  serviceId: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  status: AppointmentStatus
  isVirtual: boolean
  notes?: string
  createdAt: string
}

export type NoteTemplate = 'SOAP' | 'Initial Assessment' | 'Follow-up'

export interface SOAPContent {
  subjective: string
  objective: string
  assessment: string
  plan: string
}

export interface InitialAssessmentContent {
  presentingConcerns: string
  historyOfPresentingProblem: string
  pastMedicalHistory: string
  mentalStatusExam: string
  diagnosis: string
  treatmentGoals: string
  treatmentPlan: string
}

export interface FollowUpContent {
  progressSinceLastSession: string
  sessionFocus: string
  interventionsUsed: string
  clientResponse: string
  homeworkAssigned: string
  nextSessionPlan: string
}

export interface ChartNote {
  id: string
  patientId: string
  appointmentId?: string
  practitionerId: string
  template: NoteTemplate
  content: SOAPContent | InitialAssessmentContent | FollowUpContent
  createdAt: string
  updatedAt: string
}

export type PaymentMethod = 'cash' | 'card' | 'insurance' | 'bank-transfer'
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue'

export interface InvoiceItem {
  description: string
  unitPrice: number
  quantity: number
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  patientId: string
  appointmentId?: string
  items: InvoiceItem[]
  subtotal: number
  discountPercent: number
  discountAmount: number
  total: number
  status: InvoiceStatus
  paymentMethod?: PaymentMethod
  dueDate: string
  paidDate?: string
  notes?: string
  createdAt: string
}

export interface TimeSlot {
  time: string
  available: boolean
}
