import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, PasswordInput, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '../store/storeHooks.js'

const LoginPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logIn = useAuthStore((state) => state.logIn)
  const [error, setError] = useState(false)

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  const handleSubmit = async ({ username, password }) => {
    if (!username.trim() || !password) {
      return
    }

    setError(false)

    try {
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        throw new Error('Authentication failed')
      }

      const data = await response.json()

      logIn(data.token, data.username)
      navigate('/')
    }
    catch {
      setError(true)
    }
  }

  const isFormEmpty = !form.values.username.trim() || !form.values.password

  return (
    <div>
      <h1>{t('login.title')}</h1>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label={t('login.username')}
          placeholder={t('login.usernamePlaceholder')}
          required
          {...form.getInputProps('username')}
        />

        <PasswordInput
          label={t('login.password')}
          placeholder={t('login.passwordPlaceholder')}
          required
          {...form.getInputProps('password')}
        />

        {error && (
          <Alert color="red">
            {t('login.error')}
          </Alert>
        )}

        <Button type="submit" disabled={isFormEmpty}>
          {t('login.submit')}
        </Button>
      </form>

      <div>
        {t('login.signupPrompt')}{' '}
        <Link to="/signup">{t('login.signupLink')}</Link>
      </div>
    </div>
  )
}

export default LoginPage