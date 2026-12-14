const ru = {
  header: {
    title: 'Hexlet Chat',
    logout: 'Выйти',
  },

  login: {
    title: 'Вход в Hexlet Chat',
    username: 'Имя пользователя',
    usernamePlaceholder: 'Введите имя пользователя',
    password: 'Пароль',
    passwordPlaceholder: 'Введите пароль',
    submit: 'Войти',
    error: 'Неверное имя пользователя или пароль',
    signupPrompt: 'Нет аккаунта?',
    signupLink: 'Зарегистрироваться',
  },

  signup: {
    title: 'Регистрация',
    username: 'Имя пользователя',
    usernamePlaceholder: 'От 3 до 20 символов',
    password: 'Пароль',
    passwordPlaceholder: 'Не менее 6 символов',
    confirmPassword: 'Подтвердите пароль',
    confirmPasswordPlaceholder: 'Повторите пароль',
    submit: 'Зарегистрироваться',
    loginPrompt: 'Уже есть аккаунт?',
    loginLink: 'Войти',
    errors: {
      usernameRequired: 'Введите имя пользователя',
      usernameLength: 'От 3 до 20 символов',
      passwordRequired: 'Введите пароль',
      passwordLength: 'Пароль должен содержать не менее 6 символов',
      confirmPasswordRequired: 'Подтвердите пароль',
      passwordMismatch: 'Пароли должны совпадать',
      userExists: 'Пользователь с таким именем уже существует',
      registration: 'Не удалось зарегистрироваться. Попробуйте ещё раз.',
    },
  },

  chat: {
    loading: 'Загружаем данные чата...',
    channelsError: 'Ошибка загрузки каналов: {{message}}',
    messagesError: 'Ошибка загрузки сообщений: {{message}}',
    messagePlaceholder: 'Введите сообщение...',
    messageLabel: 'Новое сообщение',
    sending: 'Отправка...',
    send: 'Отправить',
    sendError: 'Не удалось отправить сообщение. Попробуйте ещё раз.',
  },

  notifications: {
    errors: {
      channelsLoad: {
        title: 'Ошибка загрузки',
        message: 'Не удалось загрузить каналы.',
      },
      messagesLoad: {
        title: 'Ошибка загрузки',
        message: 'Не удалось загрузить сообщения.',
      },
      network: {
        title: 'Нет соединения',
        message: 'Проверьте подключение к интернету.',
      },
    },
    success: {
      channelCreated: {
        title: 'Канал создан',
        message: 'Новый канал успешно создан.',
      },
      channelRenamed: {
        title: 'Канал переименован',
        message: 'Название канала успешно изменено.',
      },
      channelDeleted: {
        title: 'Канал удалён',
        message: 'Канал успешно удалён.',
      },
    },
  },

  channels: {
    title: 'Каналы',
    createAriaLabel: 'Создать канал',
    actionsAriaLabel: 'Действия с каналом {{name}}',
    rename: 'Переименовать',
    delete: 'Удалить',

    validation: {
      minLength: 'Минимум 3 символа',
      maxLength: 'Максимум 20 символов',
      duplicate: 'Канал с таким названием уже существует',
    },

    create: {
      title: 'Создать канал',
      name: 'Название канала',
      placeholder: 'Например, games',
      submit: 'Создать',
      error: 'Не удалось создать канал. Попробуйте ещё раз.',
    },

    renameModal: {
      title: 'Переименовать канал',
      name: 'Новое название',
      submit: 'Сохранить',
      error: 'Не удалось переименовать канал. Попробуйте ещё раз.',
    },

    deleteModal: {
      title: 'Удалить канал?',
      confirmation: 'Вы действительно хотите удалить канал #{{name}}?',
      warning: 'Это действие нельзя отменить.',
      submit: 'Удалить канал',
      error: 'Не удалось удалить канал. Попробуйте ещё раз.',
    },
  },

  notFound: {
    title: '404',
    message: 'Страница не найдена',
  },
}

export default ru