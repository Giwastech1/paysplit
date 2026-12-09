import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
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
  { label: 'My Wallet', to: '/wallets' },
  { label: 'Split Rules', to: '/split-rules' },
]

/**
 * Authenticated application shell matching the Figma top navbar & 1400px panel frame.
 */
export function AppShell() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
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

  const unreadCount = Number(notificationData?.unreadCount || 0)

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
      <div className={styles.shell}>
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
              aria-label="Notifications"
              onClick={() => navigate('/notifications')}
            >
              <Bell size={18} aria-hidden="true" />
              {unreadCount > 0 && (
                <span className={styles.unreadDot} aria-label={`${unreadCount} unread`} />
              )}
            </button>

            <button
              type="button"
              className={styles.iconButton}
              aria-label="Search transactions"
              onClick={() => navigate('/transactions')}
            >
              <Search size={18} aria-hidden="true" />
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
                <div className={styles.dropdown} role="menu">
                  <Link
                    to="/onboarding/kyc"
                    className={styles.dropdownItem}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>Complete KYC</span>
                  </Link>
                  <Link
                    to="/settings"
                    className={styles.dropdownItem}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings size={15} aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                  <button
                    type="button"
                    className={`${styles.dropdownItem} ${styles.dropdownDanger}`}
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      setSignOutOpen(true)
                    }}
                  >
                    <LogOut size={15} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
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

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>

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
