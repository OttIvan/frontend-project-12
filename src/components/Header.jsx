import { Button, Group, Anchor } from '@mantine/core'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '../store/storeHooks.js'

const Header = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const token = useAuthStore((state) => state.token)
  const logOut = useAuthStore((state) => state.logOut)

  const handleLogout = () => {
    logOut()
    navigate('/login')
  }

  return (
    <Group
      justify="space-between"
      px="md"
      py="sm"
      style={{ borderBottom: '1px solid #dee2e6' }}
    >
      <Anchor
        component={Link}
        to="/"
        fw={700}
        size="lg"
        underline="never"
      >
        {t('header.title')}
      </Anchor>

      {token && (
        <Button onClick={handleLogout}>
          {t('header.logout')}
        </Button>
      )}
    </Group>
  )
}

export default Header