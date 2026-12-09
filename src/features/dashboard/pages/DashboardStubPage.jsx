import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import styles from './AuthDestinationStub.module.css'

/**
 * Temporary Dashboard placeholder inside AppShell until the Dashboard stage is built.
 */
export function DashboardStubPage() {
  const { user, onboarding } = useAuth()

  return (
    <section className={styles.stubWrap}>
      <div className={styles.card}>
        <span className={styles.badge}>
          <ShieldCheck size={14} aria-hidden="true" /> Authenticated Session
        </span>
        <h1 className={styles.title}>
          Good day, {user?.firstName || 'User'}
        </h1>
        <p className={styles.subtitle}>
          Signed in as <strong>{user?.email}</strong>. Next we&apos;ll complete
          KYC in Stage 3B and then build the full Dashboard from your Figma
          screens.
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
      </div>
    </section>
  )
}
