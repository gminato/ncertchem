import { buildParentWhatsAppUrl } from '@/lib/payments/referral'
import styles from './ShareWithParentButton.module.css'

export interface ShareWithParentButtonProps {
  sectionTitle?: string
  referralCode?: string | null
  className?: string
}

/**
 * Secondary link-styled action letting a Learner share a concise, reassuring
 * summary of the ₹999 one-time NCERTCHEM Subscription with a parent or guardian
 * on WhatsApp.
 */
export function ShareWithParentButton({
  sectionTitle,
  referralCode,
  className,
}: ShareWithParentButtonProps) {
  const href = buildParentWhatsAppUrl({ sectionTitle, referralCode })

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className ? `${styles.button} ${className}` : styles.button}
      data-testid="share-with-parent-whatsapp"
    >
      <svg
        className={styles.icon}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        <path d="M9.5 9.2c.3-.4.6-.4.9-.3l.8.4c.2.1.3.4.2.6l-.4.8c-.1.2-.1.4.1.6.5.7 1.1 1.3 1.8 1.8.2.2.4.2.6.1l.8-.4c.2-.1.5 0 .6.2l.4.8c.1.3.1.6-.3.9-.5.4-1.2.6-1.9.4-1.6-.4-3.1-1.9-3.5-3.5-.2-.7 0-1.4.4-1.9z" />
      </svg>
      <span>Share with a parent on WhatsApp</span>
    </a>
  )
}
