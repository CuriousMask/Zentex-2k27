import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout.jsx'
import { Step1StudentInfo } from '../components/registration/Step1StudentInfo.jsx'
import { Step2CategorySelect } from '../components/registration/Step2CategorySelect.jsx'
import { Step3EventSelect } from '../components/registration/Step3EventSelect.jsx'
import { Step4TeamDetails } from '../components/registration/Step4TeamDetails.jsx'
import { Step5Review } from '../components/registration/Step5Review.jsx'
import { StepTabs } from '../components/registration/StepTabs.jsx'
import { SummaryRail } from '../components/registration/SummaryRail.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { Icon } from '../components/ui/Icon.jsx'
import { EVENTS, getEventBySlug, isStudentEligibleForEvent } from '../data/events.js'
import { SITE_CONFIG } from '../data/siteConfig.js'
import { submitRegistration, RegistrationApiError } from '../services/registrationApi.js'
import {
  validateAllStudentFields,
  validateStudentField,
  validateTeams,
} from '../utils/validation.js'

const STEP_LABELS = {
  1: '1. Tell Us About Yourself',
  2: '2. Choose Your Event Category',
  3: '3. Choose Your Events',
  4: '4. Build Your Team',
  5: '5. Review Your Registration',
}

function createEmptyTeam(event) {
  if (event.customTeamForm === 'campus-clash') {
    return {
      teamName: '',
      memberCount: 4,
      players: Array.from({ length: 4 }, () => ({
        name: '',
        inGameName: '',
        uid: '',
      })),
    }
  }
  return {
    teamName: '',
    memberCount: event.minMembers,
    members: Array.from({ length: event.maxMembers }, () => ({
      name: '',
      regno: '',
      department: '',
      section: '',
      year: '',
      phone: '',
    })),
  }
}

export function RegistrationPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const preselectedEvent = useMemo(() => {
    const slug = searchParams.get('event')
    return slug ? getEventBySlug(slug) : null
  }, [searchParams])

  const initialCategories = useMemo(() => {
    const catParam = searchParams.get('category')
    if (catParam === 'technical' || catParam === 'non-technical') {
      return [catParam]
    }
    if (preselectedEvent) {
      return [preselectedEvent.category]
    }
    return []
  }, [searchParams, preselectedEvent])

  const [currentStep, setCurrentStep] = useState(1)
  const [student, setStudent] = useState({
    name: '',
    regno: '',
    department: '',
    section: '',
    year: '',
    phone: '',
    email: '',
  })
  const [studentErrors, setStudentErrors] = useState({})
  const [step1Banner, setStep1Banner] = useState(false)

  const [categories, setCategories] = useState(initialCategories)
  const [step2Error, setStep2Error] = useState(false)

  const [selectedEventIds, setSelectedEventIds] = useState(() =>
    preselectedEvent ? [preselectedEvent.id] : [],
  )
  const [step3Error, setStep3Error] = useState(false)

  const [teams, setTeams] = useState({})
  const [step4Error, setStep4Error] = useState('')

  const [agreed, setAgreed] = useState(false)
  const [step5Error, setStep5Error] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const activeSelectedEvents = useMemo(
    () =>
      EVENTS.filter(
        (ev) =>
          categories.includes(ev.category) &&
          selectedEventIds.includes(ev.id) &&
          isStudentEligibleForEvent(student, ev),
      ),
    [categories, selectedEventIds, student],
  )

  const teamEvents = useMemo(
    () => activeSelectedEvents.filter((ev) => ev.maxMembers > 1),
    [activeSelectedEvents],
  )

  const ensureTeamsState = (eventsList) => {
    setTeams((prev) => {
      const next = { ...prev }
      for (const ev of eventsList) {
        if (!next[ev.id]) {
          next[ev.id] = createEmptyTeam(ev)
        }
      }
      return next
    })
  }

  const handleStudentChange = (field, value) => {
    const updated = {
      ...student,
      [field]: value,
      ...(field === 'department' && value !== 'B.Com' ? { section: '' } : {}),
    }
    setStudent(updated)
    const msg = validateStudentField(field, updated)
    setStudentErrors((prev) => ({
      ...prev,
      [field]: msg,
      ...(field === 'department' && value !== 'B.Com' ? { section: '' } : {}),
    }))
    if (step1Banner) setStep1Banner(false)

    // Prune any selected events that become ineligible after dept/year change
    if (field === 'department' || field === 'year') {
      setSelectedEventIds((prev) =>
        prev.filter((id) => {
          const ev = EVENTS.find((e) => e.id === id)
          return ev ? isStudentEligibleForEvent(updated, ev) : false
        }),
      )
    }
  }

  const handleToggleCategory = (cat) => {
    setCategories((prev) => {
      const exists = prev.includes(cat)
      const next = exists ? prev.filter((c) => c !== cat) : [...prev, cat]
      setSelectedEventIds((prevEvents) =>
        prevEvents.filter((id) => {
          const ev = EVENTS.find((e) => e.id === id)
          return ev ? next.includes(ev.category) : false
        }),
      )
      if (next.length > 0) setStep2Error(false)
      return next
    })
  }

  const handleToggleEvent = (eventId) => {
    setSelectedEventIds((prev) => {
      const exists = prev.includes(eventId)
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId]
      if (next.length > 0) setStep3Error(false)
      return next
    })
  }

  const handleChangeTeamName = (eventId, value) => {
    setTeams((prev) => ({
      ...prev,
      [eventId]: { ...prev[eventId], teamName: value },
    }))
    if (step4Error) setStep4Error('')
  }

  const handleChangeTeamSize = (eventId, delta) => {
    const ev = EVENTS.find((e) => e.id === eventId)
    if (!ev) return
    setTeams((prev) => {
      const team = prev[eventId]
      if (!team) return prev
      const nextCount = team.memberCount + delta
      if (nextCount < ev.minMembers || nextCount > ev.maxMembers) return prev
      return {
        ...prev,
        [eventId]: { ...team, memberCount: nextCount },
      }
    })
  }

  const handleChangeMemberField = (eventId, memberIdx, field, value) => {
    setTeams((prev) => {
      const team = prev[eventId]
      if (!team) return prev
      const nextMembers = team.members.map((m, idx) =>
        idx === memberIdx ? { ...m, [field]: value } : m,
      )
      return {
        ...prev,
        [eventId]: { ...team, members: nextMembers },
      }
    })
    if (step4Error) setStep4Error('')
  }

  const handleChangePlayerField = (eventId, playerIdx, field, value) => {
    setTeams((prev) => {
      const team = prev[eventId]
      if (!team) return prev
      const nextPlayers = (team.players || []).map((p, idx) =>
        idx === playerIdx ? { ...p, [field]: value } : p,
      )
      return {
        ...prev,
        [eventId]: { ...team, players: nextPlayers },
      }
    })
    if (step4Error) setStep4Error('')
  }

  const validateStep1 = () => {
    const { valid, errors } = validateAllStudentFields(student)
    setStudentErrors(errors)
    setStep1Banner(!valid)
    return valid
  }

  const validateStep2 = () => {
    const valid = categories.length > 0
    setStep2Error(!valid)
    return valid
  }

  const validateStep3 = () => {
    const valid = activeSelectedEvents.length > 0
    setStep3Error(!valid)
    return valid
  }

  const validateStep4 = () => {
    if (teamEvents.length === 0) {
      setStep4Error('')
      return true
    }
    const err = validateTeams(teamEvents, teams, student)
    setStep4Error(err)
    return !err
  }

  const handleJumpToStep = (targetStep) => {
    if (targetStep === currentStep) return
    if (targetStep < currentStep) {
      if (targetStep === 4) ensureTeamsState(teamEvents)
      setCurrentStep(targetStep)
      return
    }
    if (targetStep >= 2 && !validateStep1()) return
    if (targetStep >= 3 && !validateStep2()) return
    if (targetStep >= 4) {
      if (!validateStep3()) return
      ensureTeamsState(teamEvents)
    }
    if (targetStep >= 5 && !validateStep4()) return
    setCurrentStep(targetStep)
  }

  const handleSubmit = async () => {
    if (!agreed) {
      setStep5Error(
        'Please confirm that your information is accurate and agree to the event rules before submitting.',
      )
      return
    }
    if (
      !validateStep1() ||
      !validateStep2() ||
      !validateStep3() ||
      !validateStep4()
    ) {
      setStep5Error(
        'Some required information is incomplete. Please review previous steps.',
      )
      return
    }

    setStep5Error('')
    setSubmitting(true)

    const payload = {
      student,
      events: activeSelectedEvents.map((ev) => ({
        id: ev.id,
        team:
          ev.maxMembers > 1
            ? ev.customTeamForm === 'campus-clash'
              ? {
                  teamName: teams[ev.id].teamName.trim(),
                  players: teams[ev.id].players.map((p) => ({
                    name: p.name.trim(),
                    inGameName: p.inGameName.trim(),
                    uid: p.uid.trim(),
                  })),
                }
              : {
                  teamName: teams[ev.id].teamName.trim(),
                  members: teams[ev.id].members
                    .slice(1, teams[ev.id].memberCount)
                    .map((m) => ({
                      name: m.name,
                      regno: m.regno,
                      department: m.department,
                      year: m.year,
                      phone: m.phone,
                    })),
                }
            : null,
      })),
    }

    try {
      const result = await submitRegistration(payload)
      navigate(SITE_CONFIG.routes.registerSuccess, {
        state: {
          // Embed the event ids BOTH at the state root and inside the
          // registration object so the success page can read either shape.
          registration: {
            ...result,
            eventIds: activeSelectedEvents.map((ev) => ev.id),
          },
          eventIds: activeSelectedEvents.map((ev) => ev.id),
        },
      })
    } catch (err) {
      if (err instanceof RegistrationApiError) {
        if (err.statusCode === 409) {
          setStep5Error(
            'A pending or verified registration already exists for one of the selected events. If your previous registration was rejected, you may resubmit.',
          )
        } else if (err.statusCode === 429) {
          setStep5Error(
            'Too many registration attempts. Please wait a few minutes before trying again.',
          )
        } else if (err.statusCode === 400 && Array.isArray(err.errors)) {
          const messages = err.errors.map((e) => e.message).join(' ')
          setStep5Error(messages || 'Please correct the highlighted fields and resubmit.')
        } else {
          setStep5Error(err.message ?? 'Registration failed. Please try again.')
        }
      } else {
        setStep5Error('Unable to complete registration. Check your connection and try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageLayout navMode="inner" backTo="/#technical-events">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg pb-gutter-lg border-b border-outline-variant">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <Badge variant="status">Registration Portal</Badge>
              <span className="font-mono text-label-sm text-on-surface-variant uppercase">
                {SITE_CONFIG.dateFull}
              </span>
              <Badge variant="primary-pill">
                {SITE_CONFIG.collegeName} Only
              </Badge>
            </div>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              ZENTEX 2K27 –{' '}
              <span className="text-secondary">STUDENT REGISTRATION</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Your Talent. Your Team. Your ZENTEX Journey.
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm p-gutter-md rounded-lg bg-surface-container border border-outline-variant shrink-0">
            <Icon name="verified_user" className="text-secondary text-title-lg" />
            <div className="flex flex-col">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Active Step
              </span>
              <span className="font-headline text-title-md text-on-surface">
                {STEP_LABELS[currentStep]}
              </span>
            </div>
          </div>
        </section>

        <StepTabs currentStep={currentStep} onSelectStep={handleJumpToStep} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {currentStep === 1 && (
              <Step1StudentInfo
                student={student}
                errors={studentErrors}
                showBanner={step1Banner}
                onChange={handleStudentChange}
                onNext={() => {
                  if (validateStep1()) setCurrentStep(2)
                }}
              />
            )}

            {currentStep === 2 && (
              <Step2CategorySelect
                categories={categories}
                showError={step2Error}
                onToggleCategory={handleToggleCategory}
                onPrev={() => setCurrentStep(1)}
                onNext={() => {
                  if (validateStep2()) setCurrentStep(3)
                }}
              />
            )}

            {currentStep === 3 && (
              <Step3EventSelect
                student={student}
                categories={categories}
                selectedEventIds={selectedEventIds}
                hasTeamEvents={teamEvents.length > 0}
                showError={step3Error}
                onToggleEvent={handleToggleEvent}
                onPrev={() => setCurrentStep(2)}
                onNext={() => {
                  if (validateStep3()) {
                    ensureTeamsState(teamEvents)
                    setCurrentStep(4)
                  }
                }}
              />
            )}

            {currentStep === 4 && (
              <Step4TeamDetails
                teamEvents={teamEvents}
                teams={teams}
                leader={student}
                errorMessage={step4Error}
                onChangeTeamName={handleChangeTeamName}
                onChangeTeamSize={handleChangeTeamSize}
                onChangeMemberField={handleChangeMemberField}
                onChangePlayerField={handleChangePlayerField}
                onPrev={() => setCurrentStep(3)}
                onNext={() => {
                  if (validateStep4()) setCurrentStep(5)
                }}
              />
            )}

            {currentStep === 5 && (
              <Step5Review
                student={student}
                selectedEvents={activeSelectedEvents}
                teamEvents={teamEvents}
                teams={teams}
                agreed={agreed}
                submitting={submitting}
                errorMessage={step5Error}
                onToggleAgree={(val) => {
                  setAgreed(val)
                  if (val && step5Error) setStep5Error('')
                }}
                onJumpStep={handleJumpToStep}
                onPrev={() => {
                  ensureTeamsState(teamEvents)
                  setCurrentStep(4)
                }}
                onSubmit={handleSubmit}
              />
            )}
          </div>

          <SummaryRail
            student={student}
            categories={categories}
            selectedEvents={activeSelectedEvents}
          />
        </div>
      </div>
    </PageLayout>
  )
}
