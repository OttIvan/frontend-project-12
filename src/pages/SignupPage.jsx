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
import * as yup from 'yup'
import { yupResolver } from 'mantine-form-yup-resolver'

import { useAuthStore } from '../store/storeHooks.js'

const SignupPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const logIn = useAuthStore((state) => state.logIn)
  const [error, setError] = useState('')

  const signupSchema = yup.object({
    username: yup
      .string()
      .required(t('signup.errors.usernameRequired'))
      .test(
        'not-blank',
        t('signup.errors.usernameRequired'),
        (value) => Boolean(value?.trim()),
      )
      .min(3, t('signup.errors.usernameLength'))
      .max(20, t('signup.errors.usernameLength')),

    password: yup
      .string()
      .required(t('signup.errors.passwordRequired'))
      .min(6, t('signup.errors.passwordLength')),

    confirmPassword: yup
      .string()
      .required(t('signup.errors.confirmPasswordRequired'))
      .oneOf(
        [yup.ref('password')],
        t('signup.errors.passwordMismatch'),
      ),
  })

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
      confirmPassword: '',
    },
    validate: yupResolver(signupSchema),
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