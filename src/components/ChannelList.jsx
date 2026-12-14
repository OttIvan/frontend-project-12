import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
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

  const [channelName, setChannelName] = useState('')
  const [editingChannel, setEditingChannel] = useState(null)
  const [deletingChannel, setDeletingChannel] = useState(null)
  const [openMenuChannelId, setOpenMenuChannelId] = useState(null)

  const createChannelMutation = useMutation({
    mutationFn: (name) => createChannel(token, name),
    onSuccess: (newChannel) => {
      queryClient.invalidateQueries({ queryKey: ['channels'] })
      onChannelSelect(newChannel.id)

      setChannelName('')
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

      setEditingChannel(null)
      setChannelName('')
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

        onChannelSelect(remainingChannels[0]?.id ?? null)
      }

      setDeletingChannel(null)
      setIsDeleteModalOpen(false)
    },
  })

  const handleCreateSubmit = (event) => {
    event.preventDefault()

    const name = channelName.trim()

    if (!name) {
      return
    }

    createChannelMutation.mutate(name)
  }

  const handleRenameSubmit = (event) => {
    event.preventDefault()

    const name = channelName.trim()

    if (!name || !editingChannel) {
      return
    }

    renameChannelMutation.mutate({
      id: editingChannel.id,
      name,
    })
  }

  const handleRenameClick = (channel) => {
    setOpenMenuChannelId(null)
    setEditingChannel(channel)
    setChannelName(channel.name)
    setIsRenameModalOpen(true)
  }

  const handleDeleteClick = (channel) => {
    setOpenMenuChannelId(null)
    setDeletingChannel(channel)
    setIsDeleteModalOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (!deletingChannel) {
      return
    }

    removeChannelMutation.mutate(deletingChannel.id)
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
          onClick={() => setIsCreateModalOpen(true)}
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
        onClose={() => setIsCreateModalOpen(false)}
        title="Создать канал"
        centered
      >
        <form onSubmit={handleCreateSubmit}>
          <TextInput
            label="Название канала"
            placeholder="Например, games"
            value={channelName}
            onChange={(event) => setChannelName(event.target.value)}
            autoFocus
            required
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
            disabled={!channelName.trim()}
          >
            Создать
          </Button>
        </form>
      </Modal>

      <Modal
        opened={isRenameModalOpen}
        onClose={() => setIsRenameModalOpen(false)}
        title="Переименовать канал"
        centered
      >
        <form onSubmit={handleRenameSubmit}>
          <TextInput
            label="Новое название"
            value={channelName}
            onChange={(event) => setChannelName(event.target.value)}
            autoFocus
            required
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
              !channelName.trim()
              || channelName.trim() === editingChannel?.name
            }
          >
            Сохранить
          </Button>
        </form>
      </Modal>

      <Modal
        opened={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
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
        >
          Удалить канал
        </Button>
      </Modal>
    </aside>
  )
}

export default ChannelList