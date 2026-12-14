import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, PasswordInput, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'

import useAuthStore from '../store/authStore.js'

const LoginPage = () => {
  const navigate = useNavigate()
  const logIn = useAuthStore((state) => state.logIn)
  const [error, setError] = useState('')

  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  const handleSubmit = async ({ username, password }) => {
    setError('')

    try {
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        throw new Error('Ошибка авторизации')
      }

      const data = await response.json()

      logIn(data.token, data.username)
      navigate('/')
    }
    catch {
      setError('Неверное имя пользователя или пароль')
    }
  }

  return (
    <div>
      <h1>Вход в Hexlet Chat</h1>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <TextInput
          label="Имя пользователя"
          placeholder="Введите имя пользователя"
          {...form.getInputProps('username')}
        />

        <PasswordInput
          label="Пароль"
          placeholder="Введите пароль"
          {...form.getInputProps('password')}
        />

        {error && (
          <Alert color="red">
            {error}
          </Alert>
        )}

        <Button type="submit">
          Войти
        </Button>
      </form>

      <div>
        Нет аккаунта? <Link to="/signup">Зарегистрироваться</Link>
      </div>

    </div>
  )
}

export default LoginPage