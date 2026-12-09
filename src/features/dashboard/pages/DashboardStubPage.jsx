import { LogOut, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandMark, Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import styles from './AuthDestinationStub.module.css'

/**
 * Minimal Stage 2 destination shell showing real /auth/me session data
 * until the full Dashboard stage is designed and built.
 */
export function DashboardStubPage() {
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
          <span className={styles.badge}>
            <ShieldCheck size={14} aria-hidden="true" /> Authenticated Session
          </span>
          <h1 className={styles.title}>
            Good day, {user?.firstName || 'User'}
          </h1>
          <p className={styles.subtitle}>
            Signed in as <strong>{user?.email}</strong>. This temporary shell
            confirms your Stage 2 authentication session works; the full
            Dashboard &amp; KYC stages come next.
          </p>

          {onboarding && (
            <pre className={styles.meta}>
              {JSON.stringify(onboarding, null, 2)}
            </pre>
          )}

          <div className={styles.actions}>
            <Link to="/onboarding/kyc">
              <Button variant="primary">Continue to KYC</Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
