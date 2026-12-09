import { Link, useNavigate } from 'react-router-dom'
import { BrandMark, Button, Modal } from '../../../components/ui'
import styles from './AuthPlaceholderPage.module.css'

/**
 * Temporary Stage 1 modal placeholder so Auth routes can be previewed inside
 * AuthLayout before Stage 2 implements the real authentication screens.
 */
export function AuthPlaceholderPage({ title, subtitle }) {
  const navigate = useNavigate()

  return (
    <Modal titleId="auth-shell-title" onClose={() => navigate('/')}>
      <div className={styles.content}>
        <BrandMark variant="modal" />
        <div className={styles.heading}>
          <h2 id="auth-shell-title" className={styles.title}>
            {title}
          </h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <div className={styles.actions}>
          <Link to="/login" className={styles.link}>
            Login shell
          </Link>
          <Link to="/signup" className={styles.link}>
            Sign up shell
          </Link>
          <Link to="/verify-email" className={styles.link}>
            Verify email shell
          </Link>
        </div>

        <Button fullWidth onClick={() => navigate('/')}>
          Back to Landing Page
        </Button>
      </div>
    </Modal>
  )
}
