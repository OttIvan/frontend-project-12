import './instrument.js'

import ReactDOM from 'react-dom/client'
import * as Sentry from '@sentry/react'
import { io } from 'socket.io-client'

import init from './init.jsx'

const app = async () => {
  const root = ReactDOM.createRoot(
    document.querySelector('#root'),
    {
      onUncaughtError: Sentry.reactErrorHandler(),
      onCaughtError: Sentry.reactErrorHandler(),
      onRecoverableError: Sentry.reactErrorHandler(),
    },
  )

  const socket = io()

  root.render(await init(socket))
}

app()