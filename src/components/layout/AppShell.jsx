import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  Check,
  ChevronDown,
  Copy,
  Menu,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../hooks/useAuth'
import { apiClient } from '../../lib/axios'
import { BrandMark, Button, Modal } from '../ui'
import styles from './AppShell.module.css'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Transactions', to: '/transactions' },
  { label: 'Destination', to: '/wallets' },
  { label: 'Split Rules', to: '/split-rules' },
]

/**
 * Authenticated application shell matching the Figma top navbar & 1400px panel frame.
 */
export function AppShell() {
  const navigate = useNavigate()
  const { user, onboarding, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [copiedAccount, setCopiedAccount] = useState(false)
  const menuRef = useRef(null)

  const { data: notificationData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/v1/notifications', {
        params: { unreadOnly: true, limit: 1 },
      })
      return data
    },
    staleTime: 60 * 1000,
    retry: false,
  })

  const { data: salaryAccount } = useQuery({
    queryKey: ['salary-account'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/v1/salary-account')
      return data
    },
    staleTime: 60 * 1000,
    retry: false,
  })

  const unreadCount = Number(notificationData?.unreadCount || 0)
  const primaryAccount =
    salaryAccount?.accounts?.[0] ||
    salaryAccount?.fundingAccounts?.[0] ||
    salaryAccount
  const accountNumber = primaryAccount?.accountNumber || ''
  const bankName = primaryAccount?.bankName || 'PaySplit Salary Account'
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'PaySplit User'
  const tierLabel = user?.tier || onboarding?.tier || 'Tier 1'

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('mousedown', handleOutsideClick)
    return () => window.removeEventListener('mousedown', handleOutsideClick)
  }, [menuOpen])

  const handleConfirmSignOut = async () => {
    setIsSigningOut(true)
    try {
      await logout()
      toast.success('Signed out of PaySplit.')
      navigate('/login', { replace: true })
    } finally {
      setIsSigningOut(false)
      setSignOutOpen(false)
    }
  }

  const firstName = user?.firstName || 'User'
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'PS'

  return (
    <div className={styles.wrapper}>
      <div className={styles.navbarWrap}>
        <header className={styles.navbar}>
          <div className={styles.navLeft}>
            <Link to="/dashboard" className={styles.brandLink} aria-label="PaySplit Dashboard">
              <BrandMark variant="navbar" showWordmark />
            </Link>
          </div>

          <nav className={styles.navLinks} aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.navRight}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Search transactions"
              onClick={() => navigate('/transactions')}
            >
              <Search size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              className={styles.iconButton}
              aria-label="Notifications"
              onClick={() => navigate('/notifications')}
            >
              <Bell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className={styles.unreadDot} aria-label={`${unreadCount} unread`} />
              )}
            </button>

            <div className={styles.userMenuWrap} ref={menuRef}>
              <button
                type="button"
                className={styles.userTrigger}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                {user?.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt={firstName}
                    className={styles.avatarImage}
                  />
                ) : (
                  <span className={styles.avatarFallback} aria-hidden="true">
                    {initials}
                  </span>
                )}
                <span className={styles.userName}>{firstName}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div className={styles.dropdown} role="dialog" aria-label="Account summary">
                  <div className={styles.popoverHeader}>
                    <div className={styles.popoverUser}>
                      {user?.profileImageUrl ? (
                        <img
                          src={user.profileImageUrl}
                          alt={fullName}
                          className={styles.avatarImage}
                        />
                      ) : (
                        <span className={styles.avatarFallback} aria-hidden="true">
                          {initials}
                        </span>
                      )}
                      <div>
                        <p className={styles.popoverName}>{fullName}</p>
                        <p className={styles.popoverTier}>{tierLabel}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.popoverClose}
                      aria-label="Close account menu"
                      onClick={() => setMenuOpen(false)}
                    >
                      <X size={15} />
                    </button>
                  </div>

                  {accountNumber ? (
                    <div className={styles.popoverAccount}>
                      <div>
                        <span className={styles.popoverLabel}>Account Number</span>
                        <div className={styles.popoverNumRow}>
                          <strong className={`${styles.popoverNum} tabular-nums`}>
                            {accountNumber}
                          </strong>
                          <button
                            type="button"
                            className={styles.copyIconBtn}
                            aria-label="Copy account number"
                            onClick={async () => {
                              await navigator.clipboard.writeText(accountNumber)
                              setCopiedAccount(true)
                              toast.success('Account number copied!')
                              window.setTimeout(() => setCopiedAccount(false), 1800)
                            }}
                          >
                            {copiedAccount ? <Check size={15} /> : <Copy size={15} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <span className={styles.popoverLabel}>Account Name</span>
                        <p className={styles.popoverVal}>
                          {primaryAccount?.accountName || fullName}
                        </p>
                      </div>
                      <div>
                        <span className={styles.popoverLabel}>Bank Name</span>
                        <p className={styles.popoverVal}>{bankName}</p>
                      </div>
                    </div>
                  ) : (
                    <Link
                      to="/onboarding/kyc"
                      className={styles.kycShortcut}
                      onClick={() => setMenuOpen(false)}
                    >
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>Complete KYC to get account number</span>
                    </Link>
                  )}

                  <div className={styles.popoverActions}>
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        setMenuOpen(false)
                        setSignOutOpen(true)
                      }}
                    >
                      Log Out
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => {
                        setMenuOpen(false)
                        navigate('/settings')
                      }}
                    >
                      View Profile
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className={styles.mobileMenuBtn}
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>

        {mobileNavOpen && (
          <nav className={styles.mobileNav} aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `${styles.mobileNavLink} ${isActive ? styles.mobileNavLinkActive : ''}`.trim()
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>

      <main className={styles.content}>
        <Outlet />
      </main>

      {signOutOpen && (
        <Modal
          titleId="signout-modal-title"
          maxWidth="420px"
          onClose={() => setSignOutOpen(false)}
        >
          <div className={styles.signOutBody}>
            <h2 id="signout-modal-title" className={styles.signOutTitle}>
              Sign out of Paysplit?
            </h2>
            <p className={styles.signOutDesc}>
              This will end your current active session on your devices.
            </p>
            <div className={styles.signOutActions}>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setSignOutOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                isLoading={isSigningOut}
                onClick={handleConfirmSignOut}
              >
                Sign out
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
