import { ArrowLeft, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandMark, Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import styles from '../../dashboard/pages/AuthDestinationStub.module.css'

/**
 * Minimal Stage 2 destination shell for /onboarding/kyc before Stage 3 (KYC).
 */
export function KycStubPage() {
  const navigate = useNavigate()
  const { user, onboarding, logout } = useAuth()

  const handleSignOut = async () => {
    await logout()
    toast.success('Signed out of PaySplit.')
    navigate('/login', { replace: true })
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandMark variant="navbar" showWordmark />
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<LogOut size={15} />}
          onClick={handleSignOut}
        >
          Sign out
        </Button>
      </header>

      <main className={styles.main}>
        <section className={styles.card}>
          <h1 className={styles.title}>KYC &amp; Onboarding</h1>
          <p className={styles.subtitle}>
            Ready for Stage 3 (Onboarding &amp; KYC) for{' '}
            <strong>{user?.email}</strong>. Share your KYC Figma screens when
            you&apos;re ready to build this flow next.
          </p>

          {onboarding && (
            <pre className={styles.meta}>
              {JSON.stringify(onboarding, null, 2)}
            </pre>
          )}

          <div className={styles.actions}>
            <Link to="/dashboard">
              <Button variant="secondary" leftIcon={<ArrowLeft size={15} />}>
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
