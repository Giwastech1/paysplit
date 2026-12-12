import { Bell, ChevronRight, Download, Play, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../../components/ui'
import styles from './DashboardHero.module.css'

function formatTodayDate() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

/**
 * Full-bleed dark "Overview" header matching Figma (1440px, padding 36px/20px, #000 -> #121212 + #33A7F5 glows).
 */
export function DashboardHero({
  firstName = 'there',
  latestNotification = null,
  hasActiveRules = false,
  isExporting = false,
  isRunningSplit = false,
  onExport,
  onRunNow,
  onCreateWallet,
}) {
  return (
    <section className={styles.heroWrap} aria-label="Dashboard overview">
      <div className={styles.glowLeft} aria-hidden="true" />
      <div className={styles.glowCenter} aria-hidden="true" />

      <div className={styles.heroInner}>
        <div className={styles.notificationCard}>
          <div className={styles.notifTop}>
            <span className={styles.notifLabel}>
              <Bell size={12} aria-hidden="true" />
              Notification
            </span>
            <Link to="/notifications" className={styles.notifLink}>
              <span>View</span>
              <ChevronRight size={13} aria-hidden="true" />
            </Link>
          </div>
          <p className={styles.notifText}>
            {latestNotification?.message ||
              latestNotification?.body ||
              latestNotification?.title ||
              'Welcome to PaySplit! Complete your onboarding and configure your salary partitions.'}
          </p>
          <div className={styles.notificationDots} aria-hidden="true">
            <span className={styles.notificationDotActive} />
            <span />
            <span />
          </div>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.left}>
            <h1 className={styles.greeting}>
              {getGreeting()}, {firstName}!
            </h1>
            <p className={styles.date}>{formatTodayDate()}</p>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.exportBtn}
              onClick={onExport}
              disabled={isExporting}
            >
              <span>{isExporting ? 'Exporting...' : 'Export'}</span>
              <Download size={14} aria-hidden="true" />
            </button>

            {hasActiveRules ? (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Play size={14} aria-hidden="true" />}
                isLoading={isRunningSplit}
                onClick={onRunNow}
              >
                Run Now
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus size={14} aria-hidden="true" />}
                className={styles.createWalletButton}
                onClick={onCreateWallet}
              >
                Create Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
