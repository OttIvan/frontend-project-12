const getAuthHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
})

export const getChannels = async (token) => {
  const response = await fetch('/api/v1/channels', {
    headers: getAuthHeaders(token),
  })

  if (!response.ok) {
    throw new Error('Не удалось загрузить каналы')
  }

  return response.json()
}

export const getMessages = async (token) => {
  const response = await fetch('/api/v1/messages', {
    headers: getAuthHeaders(token),
  })

  if (!response.ok) {
    throw new Error('Не удалось загрузить сообщения')
  }

  return response.json()
}

export const sendMessage = async (token, message) => {
  const response = await fetch('/api/v1/messages', {
    method: 'POST',
    headers: {
      ...getAuthHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  })

  if (!response.ok) {
    throw new Error('Не удалось отправить сообщение')
  }

  return response.json()
}

export const createChannel = async (token, name) => {
  const response = await fetch('/api/v1/channels', {
    method: 'POST',
    headers: {
      ...getAuthHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name }),
  })

  if (!response.ok) {
    throw new Error('Не удалось создать канал')
  }

  return response.json()
}

export const renameChannel = async (token, id, name) => {
  const response = await fetch(`/api/v1/channels/${id}`, {
    method: 'PATCH',
    headers: {
      ...getAuthHeaders(token),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name }),
  })

  if (!response.ok) {
    throw new Error('Не удалось переименовать канал')
  }

  return response.json()
}

export const removeChannel = async (token, id) => {
  const response = await fetch(`/api/v1/channels/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(token),
  })

  if (!response.ok) {
    throw new Error('Не удалось удалить канал')
  }

  return response.json()
}