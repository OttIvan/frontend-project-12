import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@mantine/form'
import { Alert, Button, Modal, TextInput } from '@mantine/core'

import useAuthStore from '../store/authStore.js'
import {
  createChannel,
  renameChannel,
  removeChannel,
} from '../api/chatApi.js'

const ChannelList = ({
  channels,
  currentChannelId,
  onChannelSelect,
}) => {
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const [editingChannel, setEditingChannel] = useState(null)
  const [deletingChannel, setDeletingChannel] = useState(null)
  const [openMenuChannelId, setOpenMenuChannelId] = useState(null)

  const createForm = useForm({
    initialValues: {
      name: '',
    },
    validate: {
      name: (value) => {
        const name = value.trim()

        if (name.length < 3) {
          return 'Минимум 3 символа'
        }

        if (name.length > 20) {
          return 'Максимум 20 символов'
        }

        const isDuplicate = channels.some(
          (channel) => channel.name.toLowerCase() === name.toLowerCase(),
        )

        if (isDuplicate) {
          return 'Канал с таким названием уже существует'
        }

        return null
      },
    },
  })

  const renameForm = useForm({
    initialValues: {
      name: '',
    },
    validate: {
      name: (value) => {
        const name = value.trim()

        if (name.length < 3) {
          return 'Минимум 3 символа'
        }

        if (name.length > 20) {
          return 'Максимум 20 символов'
        }

        const isDuplicate = channels.some(
          (channel) => (
            channel.id !== editingChannel?.id
            && channel.name.toLowerCase() === name.toLowerCase()
          ),
        )

        if (isDuplicate) {
          return 'Канал с таким названием уже существует'
        }

        return null
      },
    },
  })

  const createChannelMutation = useMutation({
    mutationFn: (name) => createChannel(token, name),
    onSuccess: (newChannel) => {
      queryClient.invalidateQueries({ queryKey: ['channels'] })
      onChannelSelect(newChannel.id)

      createForm.reset()
      setIsCreateModalOpen(false)
    },
  })

  const renameChannelMutation = useMutation({
    mutationFn: ({ id, name }) => renameChannel(token, id, name),
    onSuccess: (updatedChannel) => {
      queryClient.setQueryData(['channels'], (oldChannels) => {
        if (!oldChannels) {
          return [updatedChannel]
        }

        return oldChannels.map((channel) => (
          channel.id === updatedChannel.id ? updatedChannel : channel
        ))
      })

      renameForm.reset()
      setEditingChannel(null)
      setIsRenameModalOpen(false)
    },
  })

  const removeChannelMutation = useMutation({
    mutationFn: (id) => removeChannel(token, id),
    onSuccess: (removedChannel) => {
      queryClient.setQueryData(['channels'], (oldChannels) => (
        oldChannels?.filter((channel) => channel.id !== removedChannel.id) ?? []
      ))

      if (currentChannelId === removedChannel.id) {
        const remainingChannels = channels.filter(
          (channel) => channel.id !== removedChannel.id,
        )

        const defaultChannel = remainingChannels.find(
          (channel) => channel.name.toLowerCase() === 'general',
        )

        onChannelSelect(defaultChannel?.id ?? remainingChannels[0]?.id ?? null)
      }

      setDeletingChannel(null)
      setIsDeleteModalOpen(false)
    },
  })

  const handleCreateSubmit = createForm.onSubmit(({ name }) => {
    if (createChannelMutation.isPending) {
      return
    }

    createChannelMutation.mutate(name.trim())
  })

  const handleRenameSubmit = renameForm.onSubmit(({ name }) => {
    if (!editingChannel || renameChannelMutation.isPending) {
      return
    }

    renameChannelMutation.mutate({
      id: editingChannel.id,
      name: name.trim(),
    })
  })

  const handleCreateModalOpen = () => {
    createForm.reset()
    createChannelMutation.reset()
    setIsCreateModalOpen(true)
  }

  const handleCreateModalClose = () => {
    if (createChannelMutation.isPending) {
      return
    }

    setIsCreateModalOpen(false)
    createForm.reset()
  }

  const handleRenameClick = (channel) => {
    setOpenMenuChannelId(null)
    setEditingChannel(channel)
    renameForm.setValues({ name: channel.name })
    renameForm.clearErrors()
    renameChannelMutation.reset()
    setIsRenameModalOpen(true)
  }

  const handleRenameModalClose = () => {
    if (renameChannelMutation.isPending) {
      return
    }

    setIsRenameModalOpen(false)
    setEditingChannel(null)
    renameForm.reset()
  }

  const handleDeleteClick = (channel) => {
    setOpenMenuChannelId(null)
    setDeletingChannel(channel)
    removeChannelMutation.reset()
    setIsDeleteModalOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!deletingChannel || removeChannelMutation.isPending) {
      return
    }

    removeChannelMutation.mutate(deletingChannel.id)
  }

  const handleDeleteModalClose = () => {
    if (removeChannelMutation.isPending) {
      return
    }

    setIsDeleteModalOpen(false)
    setDeletingChannel(null)
  }

  const handleMenuToggle = (channelId) => {
    setOpenMenuChannelId((currentId) => (
      currentId === channelId ? null : channelId
    ))
  }

  return (
    <aside className="channels">
      <div className="channels-heading">
        <h2 className="channels-title">Каналы</h2>

        <button
          type="button"
          className="channel-add-button"
          onClick={handleCreateModalOpen}
          aria-label="Создать канал"
        >
          +
        </button>
      </div>

      <ul className="channels-list">
        {channels.map((channel) => (
          <li key={channel.id} className="channels-item">
            <button
              type="button"
              className={`channel-button ${
                channel.id === currentChannelId ? 'active' : ''
              }`}
              onClick={() => onChannelSelect(channel.id)}
              aria-pressed={channel.id === currentChannelId}
            >
              <span className="channel-hash">#</span>
              {' '}
              {channel.name}
            </button>

            {channel.removable && (
              <div className="channel-actions">
                <button
                  type="button"
                  className="channel-menu-toggle"
                  onClick={() => handleMenuToggle(channel.id)}
                  aria-label={`Действия с каналом ${channel.name}`}
                  aria-expanded={openMenuChannelId === channel.id}
                >
                  ⋮
                </button>

                {openMenuChannelId === channel.id && (
                  <div className="channel-menu">
                    <button
                      type="button"
                      className="channel-menu-item"
                      onClick={() => handleRenameClick(channel)}
                    >
                      Переименовать
                    </button>

                    <button
                      type="button"
                      className="channel-menu-item channel-menu-item-danger"
                      onClick={() => handleDeleteClick(channel)}
                    >
                      Удалить
                    </button>
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <Modal
        opened={isCreateModalOpen}
        onClose={handleCreateModalClose}
        title="Создать канал"
        centered
      >
        <form onSubmit={handleCreateSubmit}>
          <TextInput
            label="Название канала"
            placeholder="Например, games"
            autoFocus
            {...createForm.getInputProps('name')}
          />

          {createChannelMutation.isError && (
            <Alert color="red" mt="md">
              Не удалось создать канал. Попробуйте ещё раз.
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            mt="md"
            loading={createChannelMutation.isPending}
            disabled={
              !createForm.values.name.trim()
              || createChannelMutation.isPending
            }
          >
            Создать
          </Button>
        </form>
      </Modal>

      <Modal
        opened={isRenameModalOpen}
        onClose={handleRenameModalClose}
        title="Переименовать канал"
        centered
      >
        <form onSubmit={handleRenameSubmit}>
          <TextInput
            label="Новое название"
            autoFocus
            {...renameForm.getInputProps('name')}
          />

          {renameChannelMutation.isError && (
            <Alert color="red" mt="md">
              Не удалось переименовать канал. Попробуйте ещё раз.
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            mt="md"
            loading={renameChannelMutation.isPending}
            disabled={
              !renameForm.values.name.trim()
              || renameForm.values.name.trim() === editingChannel?.name
              || renameChannelMutation.isPending
            }
          >
            Сохранить
          </Button>
        </form>
      </Modal>

      <Modal
        opened={isDeleteModalOpen}
        onClose={handleDeleteModalClose}
        title="Удалить канал?"
        centered
      >
        <p>
          Вы действительно хотите удалить канал
          {' '}
          <strong>#{deletingChannel?.name}</strong>?
        </p>

        <p>Это действие нельзя отменить.</p>

        {removeChannelMutation.isError && (
          <Alert color="red" mt="md">
            Не удалось удалить канал. Попробуйте ещё раз.
          </Alert>
        )}

        <Button
          color="red"
          fullWidth
          mt="md"
          onClick={handleDeleteConfirm}
          loading={removeChannelMutation.isPending}
          disabled={removeChannelMutation.isPending}
        >
          Удалить канал
        </Button>
      </Modal>
    </aside>
  )
}

export default ChannelList