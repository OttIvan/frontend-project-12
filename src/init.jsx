import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import './i18n.js'

import App from './App.jsx'
import './index.css'

const init = async (socket) => {
  return <App socket={socket} />
}

export default init