import * as Sentry from '@sentry/react'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
})

window.testSentry = () => {
  Sentry.captureException(new Error('Sentry production test'))
}
