import { Apple, ArrowRight, Play } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import dashboardReference from '../../assets/images/macbook-dashboard.png'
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
                className={styles.getStartedButton}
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
                <Apple size={18} aria-hidden="true" />
                <div>
                  <span className={styles.storeEyebrow}>Download on the</span>
                  <span className={styles.storeName}>App Store</span>
                </div>
              </div>
              <div className={styles.storeBadge}>
                <Play size={18} fill="currentColor" aria-hidden="true" />
                <div>
                  <span className={styles.storeEyebrow}>Download on the</span>
                  <span className={styles.storeName}>Google Play</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.showcase}>
            <img
              className={styles.showcaseImage}
              src={dashboardReference}
              alt="PaySplit dashboard showing salary allocation, wallets, and cash flow"
            />
          </div>
        </div>
      </main>

      {/* Active auth modal routes (/login, /signup, /verify-email, etc.) render here */}
      <Outlet />
    </div>
  )
}




