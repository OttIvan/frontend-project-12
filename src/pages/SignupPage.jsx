import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  PasswordInput,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'

import useAuthStore from '../store/authStore.js'

const SignupPage = () => {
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
          return 'Введите имя пользователя'
        }

        if (value.length < 3 || value.length > 20) {
          return 'От 3 до 20 символов'
        }

        return null
      },

      password: (value) => {
        if (!value) {
          return 'Введите пароль'
        }

        if (value.length < 6) {
          return 'Пароль должен содержать не менее 6 символов'
        }

        return null
      },

      confirmPassword: (value, values) => {
        if (!value) {
          return 'Подтвердите пароль'
        }

        if (value !== values.password) {
          return 'Пароли должны совпадать'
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
        setError('Пользователь с таким именем уже существует')
        return
      }

      if (!response.ok) {
        throw new Error('Ошибка регистрации')
      }

      const data = await response.json()

      logIn(data.token, data.username)
      navigate('/')
    }
    catch {
      setError('Не удалось зарегистрироваться. Попробуйте ещё раз.')
    }
  }

  return (
    <div>
      <h1>Регистрация</h1>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label="Имя пользователя"
          placeholder="От 3 до 20 символов"
          {...form.getInputProps('username')}
        />

        <PasswordInput
          label="Пароль"
          placeholder="Не менее 6 символов"
          {...form.getInputProps('password')}
        />

        <PasswordInput
          label="Подтвердите пароль"
          placeholder="Повторите пароль"
          {...form.getInputProps('confirmPassword')}
        />

        {error && (
          <Alert color="red">
            {error}
          </Alert>
        )}

        <Button type="submit">
          Зарегистрироваться
        </Button>
      </form>

      <div>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </div>
    </div>
  )
}

export default SignupPage