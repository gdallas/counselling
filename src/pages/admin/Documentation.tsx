import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { Plus, Mic, MicOff, Trash2, FileText, ChevronDown, ChevronRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Input'
import { Textarea, Input } from '../../components/ui/Input'
import { ChartNote, NoteTemplate, SOAPContent, InitialAssessmentContent, FollowUpContent } from '../../types'

const TEMPLATES: NoteTemplate[] = ['SOAP', 'Initial Assessment', 'Follow-up']

function SOAPForm({
  content,
  onChange,
}: {
  content: SOAPContent
  onChange: (c: SOAPContent) => void
}) {
  const fields: { key: keyof SOAPContent; label: string; placeholder: string }[] = [
    { key: 'subjective', label: 'Subjective', placeholder: 'What the client reports: symptoms, feelings, concerns...' },
    { key: 'objective', label: 'Objective', placeholder: 'Observable findings: behaviour, affect, mental status...' },
    { key: 'assessment', label: 'Assessment', placeholder: 'Clinical impression, diagnosis, progress...' },
    { key: 'plan', label: 'Plan', placeholder: 'Treatment plan, interventions, homework, next steps...' },
  ]
  return (
    <div className="space-y-4">
      {fields.map(f => (
        <Textarea
          key={f.key}
          label={f.label}
          value={content[f.key]}
          onChange={e => onChange({ ...content, [f.key]: e.target.value })}
          placeholder={f.placeholder}
          rows={4}
        />
      ))}
    </div>
  )
}

function InitialForm({
  content,
  onChange,
}: {
  content: InitialAssessmentContent
  onChange: (c: InitialAssessmentContent) => void
}) {
  const fields: { key: keyof InitialAssessmentContent; label: string; placeholder: string }[] = [
    { key: 'presentingConcerns', label: 'Presenting Concerns', placeholder: 'Reason for referral, main complaints...' },
    { key: 'historyOfPresentingProblem', label: 'History of Presenting Problem', placeholder: 'Onset, duration, precipitating factors...' },
    { key: 'pastMedicalHistory', label: 'Past Medical / Psychiatric History', placeholder: 'Previous diagnoses, hospitalisations, medications...' },
    { key: 'mentalStatusExam', label: 'Mental Status Exam', placeholder: 'Appearance, mood, affect, thought content, cognition...' },
    { key: 'diagnosis', label: 'Diagnosis / Formulation', placeholder: 'DSM-5 or ICD-10 diagnosis, provisional or confirmed...' },
    { key: 'treatmentGoals', label: 'Treatment Goals', placeholder: 'Specific, measurable goals agreed with client...' },
    { key: 'treatmentPlan', label: 'Treatment Plan', placeholder: 'Modality, frequency, duration, referrals...' },
  ]
  return (
    <div className="space-y-4">
      {fields.map(f => (
        <Textarea
          key={f.key}
          label={f.label}
          value={content[f.key]}
          onChange={e => onChange({ ...content, [f.key]: e.target.value })}
          placeholder={f.placeholder}
          rows={3}
        />
      ))}
    </div>
  )
}

function FollowUpForm({
  content,
  onChange,
}: {
  content: FollowUpContent
  onChange: (c: FollowUpContent) => void
}) {
  const fields: { key: keyof FollowUpContent; label: string; placeholder: string }[] = [
    { key: 'progressSinceLastSession', label: 'Progress Since Last Session', placeholder: 'Changes noted, homework completion, significant events...' },
    { key: 'sessionFocus', label: 'Session Focus', placeholder: 'Main topics or themes addressed today...' },
    { key: 'interventionsUsed', label: 'Interventions Used', placeholder: 'Techniques, exercises, therapeutic approaches...' },
    { key: 'clientResponse', label: 'Client Response', placeholder: 'How the client engaged with today\'s work...' },
    { key: 'homeworkAssigned', label: 'Homework Assigned', placeholder: 'Tasks or practices for between sessions...' },
    { key: 'nextSessionPlan', label: 'Next Session Plan', placeholder: 'Focus areas, topics to continue or introduce...' },
  ]
  return (
    <div className="space-y-4">
      {fields.map(f => (
        <Textarea
          key={f.key}
          label={f.label}
          value={content[f.key]}
          onChange={e => onChange({ ...content, [f.key]: e.target.value })}
          placeholder={f.placeholder}
          rows={3}
        />
      ))}
    </div>
  )
}

function emptyContent(template: NoteTemplate): ChartNote['content'] {
  if (template === 'SOAP') {
    return { subjective: '', objective: '', assessment: '', plan: '' }
  }
  if (template === 'Initial Assessment') {
    return {
      presentingConcerns: '',
      historyOfPresentingProblem: '',
      pastMedicalHistory: '',
      mentalStatusExam: '',
      diagnosis: '',
      treatmentGoals: '',
      treatmentPlan: '',
    }
  }
  return {
    progressSinceLastSession: '',
    sessionFocus: '',
    interventionsUsed: '',
    clientResponse: '',
    homeworkAssigned: '',
    nextSessionPlan: '',
  }
}

export default function Documentation() {
  const { patients, chartNotes, practitioners, appointments, addChartNote, updateChartNote, deleteChartNote } = useApp()

  const [activeNoteId, setActiveNoteId] = useState<string | null>(chartNotes[0]?.id ?? null)
  const [isNewNote, setIsNewNote] = useState(false)
  const [aiScribe, setAiScribe] = useState(false)
  const [scribeActive, setScribeActive] = useState(false)

  const [newNote, setNewNote] = useState<Partial<ChartNote>>({
    template: 'SOAP',
    patientId: '',
    practitionerId: 'p1',
    content: emptyContent('SOAP'),
  })

  const activeNote = chartNotes.find(n => n.id === activeNoteId)

  const handleTemplateChange = (template: NoteTemplate) => {
    setNewNote(n => ({ ...n, template, content: emptyContent(template) }))
  }

  const handleSaveNew = () => {
    if (!newNote.patientId || !newNote.practitionerId) return
    const note: ChartNote = {
      id: `n${Date.now()}`,
      patientId: newNote.patientId!,
      practitionerId: newNote.practitionerId!,
      template: newNote.template as NoteTemplate,
      content: newNote.content!,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    addChartNote(note)
    setActiveNoteId(note.id)
    setIsNewNote(false)
  }

  const handleUpdateActive = (content: ChartNote['content']) => {
    if (!activeNote) return
    updateChartNote({ ...activeNote, content, updatedAt: new Date().toISOString() })
  }

  const getPatientName = (id: string) => {
    const p = patients.find(p => p.id === id)
    return p ? `${p.firstName} ${p.lastName}` : '—'
  }

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Documentation</h1>
          <p className="text-slate-500 text-sm mt-1">Chart notes with clinical templates</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setAiScribe(v => !v)
              setScribeActive(false)
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
              aiScribe
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <FileText size={15} />
            AI Scribe {aiScribe ? 'On' : 'Off'}
          </button>
          <Button onClick={() => { setIsNewNote(true); setActiveNoteId(null) }}>
            <Plus size={15} /> New Note
          </Button>
        </div>
      </div>

      <div className="flex gap-6 h-[calc(100vh-200px)]">
        {/* Notes list */}
        <div className="w-72 shrink-0 overflow-y-auto space-y-1 scrollbar-thin">
          {chartNotes
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map(note => (
              <button
                key={note.id}
                onClick={() => { setActiveNoteId(note.id); setIsNewNote(false) }}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  activeNoteId === note.id
                    ? 'bg-indigo-50 border-indigo-200'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-medium text-slate-900 truncate">
                  {getPatientName(note.patientId)}
                </p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-medium">
                    {note.template}
                  </span>
                  <span className="text-xs text-slate-400">
                    {format(parseISO(note.createdAt), 'dd MMM')}
                  </span>
                </div>
              </button>
            ))}
        </div>

        {/* Note editor */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {isNewNote ? (
            <Card>
              <CardHeader title="New Chart Note" />
              <div className="space-y-4">
                <Select
                  label="Patient"
                  value={newNote.patientId ?? ''}
                  onChange={e => setNewNote(n => ({ ...n, patientId: e.target.value }))}
                  options={[
                    { value: '', label: 'Select patient...' },
                    ...patients.map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName}` })),
                  ]}
                />
                <Select
                  label="Practitioner"
                  value={newNote.practitionerId ?? ''}
                  onChange={e => setNewNote(n => ({ ...n, practitionerId: e.target.value }))}
                  options={practitioners.map(p => ({ value: p.id, label: p.name }))}
                />
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Template</p>
                  <div className="flex gap-2">
                    {TEMPLATES.map(t => (
                      <button
                        key={t}
                        onClick={() => handleTemplateChange(t)}
                        className={`px-3 py-1.5 rounded-lg text-sm border font-medium transition-colors ${
                          newNote.template === t
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {aiScribe && (
                  <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center gap-3">
                    <button
                      onClick={() => setScribeActive(v => !v)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                        scribeActive ? 'bg-red-500 text-white animate-pulse' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {scribeActive ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                    <div>
                      <p className="text-sm font-medium text-indigo-900">
                        AI Scribe {scribeActive ? '— Recording...' : '— Ready'}
                      </p>
                      <p className="text-xs text-indigo-700">
                        {scribeActive ? 'Speak clearly. Transcript will fill the note.' : 'Click mic to start dictation'}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  {newNote.template === 'SOAP' && (
                    <SOAPForm
                      content={newNote.content as SOAPContent}
                      onChange={c => setNewNote(n => ({ ...n, content: c }))}
                    />
                  )}
                  {newNote.template === 'Initial Assessment' && (
                    <InitialForm
                      content={newNote.content as InitialAssessmentContent}
                      onChange={c => setNewNote(n => ({ ...n, content: c }))}
                    />
                  )}
                  {newNote.template === 'Follow-up' && (
                    <FollowUpForm
                      content={newNote.content as FollowUpContent}
                      onChange={c => setNewNote(n => ({ ...n, content: c }))}
                    />
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button variant="secondary" onClick={() => setIsNewNote(false)}>Cancel</Button>
                  <Button onClick={handleSaveNew} disabled={!newNote.patientId}>
                    Save Note
                  </Button>
                </div>
              </div>
            </Card>
          ) : activeNote ? (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {getPatientName(activeNote.patientId)}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-medium">
                      {activeNote.template}
                    </span>
                    <span className="text-xs text-slate-400">
                      {format(parseISO(activeNote.createdAt), 'dd MMM yyyy, HH:mm')}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm('Delete this note?')) {
                      deleteChartNote(activeNote.id)
                      setActiveNoteId(chartNotes.find(n => n.id !== activeNote.id)?.id ?? null)
                    }
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {aiScribe && (
                <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center gap-3">
                  <button
                    onClick={() => setScribeActive(v => !v)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      scribeActive ? 'bg-red-500 text-white animate-pulse' : 'bg-indigo-600 text-white'
                    }`}
                  >
                    {scribeActive ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>
                  <div>
                    <p className="text-sm font-medium text-indigo-900">
                      AI Scribe {scribeActive ? '— Recording...' : '— Ready'}
                    </p>
                    <p className="text-xs text-indigo-700">
                      {scribeActive ? 'Speak clearly. Transcript will fill the note.' : 'Click mic to start dictation'}
                    </p>
                  </div>
                </div>
              )}

              {activeNote.template === 'SOAP' && (
                <SOAPForm
                  content={activeNote.content as SOAPContent}
                  onChange={handleUpdateActive}
                />
              )}
              {activeNote.template === 'Initial Assessment' && (
                <InitialForm
                  content={activeNote.content as InitialAssessmentContent}
                  onChange={handleUpdateActive}
                />
              )}
              {activeNote.template === 'Follow-up' && (
                <FollowUpForm
                  content={activeNote.content as FollowUpContent}
                  onChange={handleUpdateActive}
                />
              )}
              <p className="text-xs text-slate-400 mt-4 text-right">
                Auto-saved · Last updated {format(parseISO(activeNote.updatedAt), 'HH:mm')}
              </p>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <FileText size={48} className="mb-4 text-slate-200" />
              <p className="text-sm">Select a note or create a new one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
