import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Info, Loader2, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import { getApiErrorMessage } from '../../../lib/axios'
import { kycApi } from '../api/kycApi'
import { BiometricLivenessStep } from '../components/BiometricLivenessStep'
import { IdentityApprovedModal } from '../components/IdentityApprovedModal'
import { IdentityVerificationStep } from '../components/IdentityVerificationStep'
import { KycStepper } from '../components/KycStepper'
import { ProfileBasicsStep } from '../components/ProfileBasicsStep'
import styles from './KycPage.module.css'

function resolveStepFromStatus(kycStatus) {
  if (!kycStatus) return 1

  const rawStep = String(kycStatus.currentStep || '').toLowerCase()
  if (rawStep === '3' || rawStep.includes('liveness') || rawStep.includes('biometric')) {
    return 3
  }
  if (rawStep === '2' || rawStep.includes('identity')) {
    return 2
  }
  if (rawStep === '1' || rawStep.includes('profile')) {
    return 1
  }

  const profileDone = Boolean(
    kycStatus.steps?.profile?.completed ||
      kycStatus.profileCompleted ||
      kycStatus.profile?.completed,
  )
  const identityDone = Boolean(
    kycStatus.steps?.identity?.completed ||
      kycStatus.identityCompleted ||
      kycStatus.identity?.completed,
  )

  if (profileDone && identityDone) return 3
  if (profileDone) return 2
  return 1
}

/**
 * Complete KYC page matching Figma's 2-column stepper + form card layout.
 */
export function KycPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user, refreshMe } = useAuth()

  const [manualStep, setManualStep] = useState(null)
  const [selectedCountryCode, setSelectedCountryCode] = useState('')
  const [approvedMessage, setApprovedMessage] = useState('')
  const [showApprovedModal, setShowApprovedModal] = useState(false)

  const countriesQuery = useQuery({
    queryKey: ['kyc', 'countries'],
    queryFn: kycApi.getCountries,
    staleTime: 1000 * 60 * 60,
  })

  const statusQuery = useQuery({
    queryKey: ['kyc', 'status'],
    queryFn: kycApi.getStatus,
    retry: 1,
  })

  const countries = Array.isArray(countriesQuery.data)
    ? countriesQuery.data
    : countriesQuery.data?.countries || []

  const kycStatus = statusQuery.data
  const isAlreadyApproved =
    String(kycStatus?.status || kycStatus?.overallStatus || '').toLowerCase() ===
      'approved' || kycStatus?.isApproved === true

  const activeStep = manualStep ?? resolveStepFromStatus(kycStatus)

  const activeCountryCode =
    selectedCountryCode ||
    kycStatus?.profile?.countryCode ||
    kycStatus?.countryCode ||
    user?.countryCode ||
    'NG'

  const matchedCountry = countries.find((c) => c.code === activeCountryCode)
  const defaultRegion = matchedCountry?.region || (activeCountryCode === 'NG' ? 'nigeria' : 'international')

  const completedSteps = {
    1:
      Boolean(kycStatus?.steps?.profile?.completed) ||
      Boolean(kycStatus?.profileCompleted) ||
      activeStep > 1,
    2:
      Boolean(kycStatus?.steps?.identity?.completed) ||
      Boolean(kycStatus?.identityCompleted) ||
      activeStep > 2,
    3: isAlreadyApproved || showApprovedModal,
  }

  const handlePrevious = () => {
    if (activeStep > 1) {
      setManualStep(activeStep - 1)
    } else {
      navigate('/dashboard')
    }
  }

  const handleSkip = () => {
    if (activeStep < 3) {
      setManualStep(activeStep + 1)
    } else {
      navigate('/dashboard')
    }
  }

  const handleProfileSuccess = (_data, variables) => {
    setSelectedCountryCode(variables.countryCode)
    queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] })
    refreshMe()
    setManualStep(2)
  }

  const handleIdentitySuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] })
    refreshMe()
    setManualStep(3)
  }

  const handleLivenessApproved = (data) => {
    queryClient.invalidateQueries({ queryKey: ['kyc', 'status'] })
    refreshMe()
    setApprovedMessage(
      data?.message ||
        'Your identity and liveness check have been authenticated by the provider.',
    )
    setShowApprovedModal(true)
  }

  const attemptsRemaining =
    kycStatus?.identity?.attemptsRemaining ??
    kycStatus?.steps?.identity?.attemptsRemaining ??
    kycStatus?.attemptsRemaining

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Complete KYC</h1>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/dashboard" className={styles.breadcrumbLink}>
            Dashboard
          </Link>
          <span aria-hidden="true">/</span>
          <span>Onboarding</span>
        </nav>
      </div>

      {statusQuery.isLoading ? (
        <div className={styles.stateBox} role="status">
          <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
          <p>Loading your verification progress...</p>
        </div>
      ) : statusQuery.isError ? (
        <div className={styles.stateBox} role="alert">
          <p className={styles.errorText}>
            {getApiErrorMessage(
              statusQuery.error,
              'Could not load your KYC status.',
            )}
          </p>
          <Button variant="secondary" onClick={() => statusQuery.refetch()}>
            Retry
          </Button>
        </div>
      ) : isAlreadyApproved && !showApprovedModal ? (
        <div className={styles.approvedBannerCard}>
          <div className={styles.approvedIcon}>
            <ShieldCheck size={24} aria-hidden="true" />
          </div>
          <div className={styles.approvedText}>
            <h2>Identity Verification Complete</h2>
            <p>
              Your KYC has been approved. Salary account provisioning, wallets,
              and automated split rules are unlocked.
            </p>
          </div>
          <Button onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </div>
      ) : (
        <div className={styles.grid}>
          <KycStepper currentStep={activeStep} completedSteps={completedSteps} />

          <section className={styles.formCard} aria-label="KYC step form">
            <div className={styles.cardTopBar}>
              <button
                type="button"
                className={styles.navAction}
                onClick={handlePrevious}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                className={styles.skipAction}
                onClick={handleSkip}
              >
                <span>Skip step</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>

            {activeStep === 1 && (
              <ProfileBasicsStep
                countries={countries}
                isLoadingCountries={countriesQuery.isLoading}
                initialCountryCode={activeCountryCode}
                initialPhone={
                  kycStatus?.profile?.phoneNumber || user?.phoneNumber || ''
                }
                onSuccess={handleProfileSuccess}
              />
            )}

            {activeStep === 2 && (
              <IdentityVerificationStep
                defaultRegion={defaultRegion}
                attemptsRemaining={attemptsRemaining}
                onSuccess={handleIdentitySuccess}
              />
            )}

            {activeStep === 3 && (
              <BiometricLivenessStep onApproved={handleLivenessApproved} />
            )}

            <div className={styles.restrictionNotice}>
              <Info size={14} aria-hidden="true" />
              <span>
                Salary account issuance, wallets, and automated salary splits
                require completed identity verification.
              </span>
            </div>
          </section>
        </div>
      )}

      {showApprovedModal && (
        <IdentityApprovedModal
          message={approvedMessage}
          onContinue={() =>
            navigate('/dashboard', {
              replace: true,
              state: { openSetupChecklist: true },
            })
          }
        />
      )}
    </div>
  )
}
