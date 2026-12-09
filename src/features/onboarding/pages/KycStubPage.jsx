import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../hooks/useAuth'
import styles from '../../dashboard/pages/AuthDestinationStub.module.css'

/**
 * Temporary KYC placeholder inside AppShell while Step 3B builds the 3-step KYC flow.
 */
export function KycStubPage() {
  const { user, onboarding } = useAuth()

  return (
    <section className={styles.stubWrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Complete KYC</h1>
        <p className={styles.subtitle}>
          AppShell is wired for <strong>{user?.email}</strong>. Step 3B will
          render the 3-step KYC flow here.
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
      </div>
    </section>
  )
}
