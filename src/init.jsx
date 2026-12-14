import '@mantine/core/styles.css'
import App from './App.jsx'
import './index.css'

const init = async (socket) => {
  return <App socket={socket} />
}

export default init
