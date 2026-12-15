import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  PasswordInput,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useTranslation } from 'react-i18next'

import { useAuthStore } from '../store/storeHooks.js'

const SignupPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logIn = useAuthStore((state) => state.logIn)
  const [error, setError] = useState('')

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },

    validate: {
      username: (value) => {
        if (!value.trim()) {
          return t('signup.errors.usernameRequired')
        }

        if (value.length < 3 || value.length > 20) {
          return t('signup.errors.usernameLength')
        }

        return null
      },

      password: (value) => {
        if (!value) {
          return t('signup.errors.passwordRequired')
        }

        if (value.length < 6) {
          return t('signup.errors.passwordLength')
        }

        return null
      },

      confirmPassword: (value, values) => {
        if (!value) {
          return t('signup.errors.confirmPasswordRequired')
        }

        if (value !== values.password) {
          return t('signup.errors.passwordMismatch')
        }

        return null
      },
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setError('')

    try {
      const response = await fetch('/api/v1/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      if (response.status === 409) {
        setError(t('signup.errors.userExists'))
        return
      }

      if (!response.ok) {
        throw new Error('Registration failed')
      }

      const data = await response.json()

      logIn(data.token, data.username)
      navigate('/')
    }
    catch {
      setError(t('signup.errors.registration'))
    }
  }

  return (
    <div>
      <h1>{t('signup.title')}</h1>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label={t('signup.username')}
          placeholder={t('signup.usernamePlaceholder')}
          {...form.getInputProps('username')}
        />

        <PasswordInput
          label={t('signup.password')}
          placeholder={t('signup.passwordPlaceholder')}
          {...form.getInputProps('password')}
        />

        <PasswordInput
          label={t('signup.confirmPassword')}
          placeholder={t('signup.confirmPasswordPlaceholder')}
          {...form.getInputProps('confirmPassword')}
        />

        {error && (
          <Alert color="red">
            {error}
          </Alert>
        )}

        <Button type="submit">
          {t('signup.submit')}
        </Button>
      </form>

      <div>
        {t('signup.loginPrompt')}{' '}
        <Link to="/login">{t('signup.loginLink')}</Link>
      </div>
    </div>
  )
}

export default SignupPage