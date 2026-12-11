import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Camera,
  Copy,
  Headphones,
  LockKeyhole,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../../../hooks/useAuth'
import { dashboardApi } from '../../dashboard/api/dashboardApi'
import { setupApi } from '../../onboarding/api/setupApi'
import styles from './ProfileSettingsPage.module.css'

const NOTIFICATION_TABS = ['Push Notifications', 'SMS Alerts', 'Email Notifications']
const NOTIFICATION_LABELS = [
  'Salary allocation and split activity',
  'Wallet balance updates',
  'Beneficiary transfer status',
  'Product news and updates',
]

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '') || ''
}

function initials(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'PS'
}

function formatAmount(value) {
  const amount = Number(value || 0) / 100
  return `₦${new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 }).format(amount)}`
}

function formatMemberDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date)
}

function dataList(value, keys) {
  if (Array.isArray(value)) return value
  for (const key of keys) if (Array.isArray(value?.[key])) return value[key]
  if (Array.isArray(value?.data)) return value.data
  return []
}

function ReadOnlyField({ label, value, placeholder = '' }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input readOnly value={value} placeholder={placeholder} />
    </label>
  )
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.toggle} ${checked ? styles.toggleOn : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  )
}

export function ProfileSettingsPage() {
  const { user } = useAuth()
  const [notificationTab, setNotificationTab] = useState(NOTIFICATION_TABS[0])
  const [preferences, setPreferences] = useState([true, true, true, false])
  const [photoUrl, setPhotoUrl] = useState('')

  const incomeQuery = useQuery({ queryKey: ['setup', 'income'], queryFn: setupApi.getIncome })
  const walletsQuery = useQuery({ queryKey: ['wallets'], queryFn: setupApi.getWallets })
  const salaryQuery = useQuery({ queryKey: ['salary-account'], queryFn: dashboardApi.getSalaryAccount })

  const firstName = firstValue(user?.firstName, user?.first_name)
  const lastName = firstValue(user?.lastName, user?.last_name)
  const fullName = firstValue(user?.fullName, user?.name, `${firstName} ${lastName}`.trim(), 'PaySplit Member')
  const email = firstValue(user?.email, user?.emailAddress)
  const phone = firstValue(user?.phoneNumber, user?.phone, user?.mobileNumber)
  const avatar = photoUrl || firstValue(user?.avatarUrl, user?.profilePhotoUrl, user?.photoUrl)
  const income = incomeQuery.data?.income || incomeQuery.data || {}
  const salaryAccount = salaryQuery.data?.accounts?.[0] || salaryQuery.data?.fundingAccounts?.[0] || salaryQuery.data || {}
  const wallets = dataList(walletsQuery.data, ['wallets', 'items'])
  const accountNumber = firstValue(salaryAccount?.accountNumber, salaryAccount?.accountNo)

  const updatePreference = (index, value) => {
    setPreferences((current) => current.map((enabled, itemIndex) => itemIndex === index ? value : enabled))
  }

  const handlePhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file for your profile photo.')
      return
    }
    setPhotoUrl(URL.createObjectURL(file))
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>Profile &amp; Setting</h1>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link to="/dashboard">Dashboard</Link><span>/</span><span>Profile &amp; Setting</span>
        </nav>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <section className={`${styles.card} ${styles.profileCard}`}>
            <div className={styles.profileTop}>
              <div className={styles.avatar}>
                {avatar ? <img src={avatar} alt="Profile" /> : <span>{initials(firstName, lastName)}</span>}
              </div>
              <div><h2>{fullName}</h2><p>Tier {user?.tier || user?.accountTier || '1'}</p></div>
            </div>
            <div className={styles.profileMeta}><span>Account ID:</span><strong>{firstValue(user?.accountId, user?.id, '—')}</strong></div>
            <div className={styles.profileMeta}><span>Member since:</span><strong>{formatMemberDate(firstValue(user?.createdAt, user?.created_at))}</strong></div>
            <label className={styles.photoButton}>
              <Camera size={14} aria-hidden="true" /> Change profile photo
              <input type="file" accept="image/*" onChange={handlePhoto} />
            </label>
          </section>

          <section className={`${styles.card} ${styles.accountCard}`}>
            <h2>Account Details</h2>
            <span className={styles.accountLabel}>Account Number</span>
            <div className={styles.accountNumber}>
              <strong>{accountNumber || 'Not issued yet'}</strong>
              {accountNumber && <button type="button" aria-label="Copy account number" onClick={() => { navigator.clipboard?.writeText(accountNumber); toast.success('Account number copied.') }}><Copy size={14} /></button>}
            </div>
            <span className={styles.accountLabel}>Account Name</span>
            <strong className={styles.accountValue}>{firstValue(salaryAccount?.accountName, fullName, '—')}</strong>
            <span className={styles.accountLabel}>Bank Name</span>
            <strong className={styles.accountValue}>{firstValue(salaryAccount?.bankName, 'PaySplit Salary Account')}</strong>
          </section>

          <section className={`${styles.card} ${styles.walletCard}`}>
            <h2>Wallets</h2>
            {wallets.length ? wallets.slice(0, 4).map((wallet, index) => (
              <Link key={wallet.id || wallet.name} to={wallet.id ? `/wallets/${wallet.id}` : '/wallets'} className={styles.walletRow}>
                <span className={`${styles.walletIcon} ${styles[`walletTone${index % 4}`]}`}><Wallet size={15} /></span>
                <span className={styles.walletName}><strong>{wallet.name}</strong><small>{wallet.categoryName || wallet.category?.name || 'Savings'}</small></span>
                <strong className={styles.walletBalance}>{formatAmount(wallet.balance)}</strong>
                <ArrowRight size={13} />
              </Link>
            )) : <p className={styles.emptyWallets}>Your wallets will appear here.</p>}
          </section>

          <section className={`${styles.card} ${styles.helpCard}`}>
            <h2><Headphones size={14} /> Here to help</h2>
            <p>Questions about your account? Our support team is available around the clock.</p>
            <a href="mailto:support@paysplit.com">Contact support <ArrowRight size={13} /></a>
          </section>
        </aside>

        <div className={styles.mainColumn}>
          <section className={`${styles.card} ${styles.settingsSection}`}>
            <h2>Personal details</h2>
            <div className={styles.fieldsGrid}>
              <ReadOnlyField label="First name" value={firstName} placeholder="First name" />
              <ReadOnlyField label="Last name" value={lastName} placeholder="Last name" />
              <ReadOnlyField label="Email address" value={email} placeholder="Email address" />
              <ReadOnlyField label="Phone Number" value={phone} placeholder="Phone number" />
            </div>
          </section>

          <section className={`${styles.card} ${styles.settingsSection}`}>
            <h2>Salary Income Source</h2>
            <div className={styles.fieldsGrid}>
              <ReadOnlyField label="Employer" value={firstValue(income.employerName, income.employer, '')} placeholder="Employer" />
              <div className={styles.fieldsGrid}>
                <ReadOnlyField label="Monthly Salary Amount" value={income.monthlyAmount ? formatAmount(income.monthlyAmount) : ''} placeholder="Monthly salary" />
                <ReadOnlyField label="Expected Payday Day of Month" value={income.paydayDay ? `${income.paydayDay}${[11, 12, 13].includes(Number(income.paydayDay)) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[income.paydayDay] || 'th')}` : ''} placeholder="Payday" />
              </div>
            </div>
          </section>

          <section className={`${styles.card} ${styles.settingsSection} ${styles.notificationSection}`}>
            <h2>Notifications</h2>
            <div className={styles.notificationTabs} role="tablist" aria-label="Notification type">
              {NOTIFICATION_TABS.map((tab) => <button key={tab} type="button" role="tab" aria-selected={notificationTab === tab} className={notificationTab === tab ? styles.notificationTabActive : ''} onClick={() => setNotificationTab(tab)}>{tab}</button>)}
            </div>
            <div className={styles.preferenceList}>
              {NOTIFICATION_LABELS.map((label, index) => <div className={styles.preferenceRow} key={label}><span>{label}</span><Toggle checked={preferences[index]} onChange={(value) => updatePreference(index, value)} label={`${notificationTab}: ${label}`} /></div>)}
            </div>
          </section>

          <section className={`${styles.card} ${styles.securitySection}`}>
            <div><h2>Security</h2><div className={styles.passwordRow}><span className={styles.securityIcon}><LockKeyhole size={15} /></span><span><strong>Password</strong><small>Last updated {user?.passwordUpdatedAt ? formatMemberDate(user.passwordUpdatedAt) : '—'}</small></span></div></div>
            <button type="button" className={styles.changePassword} onClick={() => toast.info('Contact support to update your password.')}>Change password</button>
          </section>
        </div>
      </div>
    </main>
  )
}
