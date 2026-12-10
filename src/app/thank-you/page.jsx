import Link from 'next/link'

export const metadata = {
  title: 'Thank You',
  robots: { index: false, follow: false },
}

export default function ThankYouPage() {
  return (
    <div className="section">
      <div className="container">
        <div className="page-head">
          <p className="kicker">Almost done</p>
          <h1 className="page-head__title">Thank you for registering</h1>
          <p className="page-head__deck">
            Your details have been received. Check your inbox for a confirmation email, then
            log in and fund your account when you&apos;re ready.
          </p>
        </div>

        <div className="form-card form-card--done" style={{ maxWidth: 560, margin: '0 auto' }}>
          <h2 className="form-card__title">You&apos;re almost there</h2>
          <p className="form-card__sub">
            Thank you. A specialist will call you, usually within one working day.
          </p>
          <p className="form-card__sub">
            New to the platform? Start with the demo account - it works before you deposit
            anything.
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link href="/#reviews" className="btn btn--green">
            Back to the reviews
          </Link>
        </div>
      </div>
    </div>
  )
}
