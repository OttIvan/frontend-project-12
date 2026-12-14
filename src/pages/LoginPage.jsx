import { Button, PasswordInput, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'

const LoginPage = () => {
  const form = useForm({
    initialValues: {
      username: '',
      password: '',
    },
  })

  const handleSubmit = (values) => {
    console.log(values)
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

        <Button type="submit">
          Войти
        </Button>
      </form>
    </div>
  )
}

export default LoginPage
