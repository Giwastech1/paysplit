import { ArrowRight, CheckCircle2, Smartphone } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { BrandMark, Button } from '../ui'
import styles from './AuthLayout.module.css'

/**
 * Landing page backdrop + centered modal outlet for all authentication flows.
 */
export function AuthLayout() {
  return (
    <div className={styles.page}>
      <div className={styles.glowTop} aria-hidden="true" />
      <div className={styles.glowBottom} aria-hidden="true" />

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brandLink} aria-label="PaySplit Home">
            <BrandMark variant="navbar" showWordmark />
            
          </Link>

          <nav className={styles.nav} aria-label="Primary">
            <a href="#about" className={styles.navLink}>
              About PaySplit
            </a>
            <a href="#blog" className={styles.navLink}>
              Blog
            </a>
            <a href="#contact" className={styles.navLink}>
              Contact
            </a>
          </nav>

          <div className={styles.headerActions}>
            <Link to="/login" className={styles.loginLink}>
              <span>Login</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/signup">
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight size={14} aria-hidden="true" />}
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <h1 className={styles.headline}>
              We automate salary partitions that ignite financial clarity.
            </h1>

            <div className={styles.storeBadges} aria-label="Mobile apps">
              <div className={styles.storeBadge}>
                <Smartphone size={18} aria-hidden="true" />
                <div>
                  <span className={styles.storeEyebrow}>Download on the</span>
                  <span className={styles.storeName}>App Store</span>
                </div>
              </div>
              <div className={styles.storeBadge}>
                <Smartphone size={18} aria-hidden="true" />
                <div>
                  <span className={styles.storeEyebrow}>Download on the</span>
                  <span className={styles.storeName}>Google play</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.showcase} aria-hidden="true">
            <div className={styles.laptopFrame}>
              <div className={styles.laptopTopBar}>
                <span className={styles.laptopBrand}>Paysplit</span>
                <div className={styles.laptopPills}>
                  <span className={styles.pillActive}>Dashboard</span>
                  <span className={styles.pill}>Wallets</span>
                  <span className={styles.pill}>Split Rules</span>
                </div>
              </div>

              <div className={styles.laptopBody}>
                <div className={styles.previewGreeting}>
                  <p className={styles.previewTitle}>Salary Partitions</p>
                  <span className={styles.previewBadge}>
                    <CheckCircle2 size={12} /> Auto-split active
                  </span>
                </div>

                <div className={styles.previewStats}>
                  <div className={styles.previewCard}>
                    <span className={styles.previewLabel}>Salary Account</span>
                    <strong className={`${styles.previewValue} tabular-nums`}>
                      ₦850,000
                    </strong>
                  </div>
                  <div className={styles.previewCard}>
                    <span className={styles.previewLabel}>Split Allocated</span>
                    <strong className={`${styles.previewValue} tabular-nums`}>
                      ₦512,500
                    </strong>
                  </div>
                  <div className={styles.previewCard}>
                    <span className={styles.previewLabel}>Wallets Total</span>
                    <strong className={`${styles.previewValue} tabular-nums`}>
                      ₦1,610,000
                    </strong>
                  </div>
                </div>

                <div className={styles.previewBarWrap}>
                  <div className={styles.previewBar}>
                    <span className={styles.barSegmentPrimary} />
                    <span className={styles.barSegmentMid} />
                    <span className={styles.barSegmentLight} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Active auth modal routes (/login, /signup, /verify-email, etc.) render here */}
      <Outlet />
    </div>
  )
}
