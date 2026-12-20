import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from '@mantine/form'
import { Alert, Button, Modal, TextInput } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useTranslation } from 'react-i18next'
import * as yup from 'yup'
import { yupResolver } from 'mantine-form-yup-resolver'

import filterProfanity from '../utils/profanity.js'
import { useAuthStore } from '../store/storeHooks.js'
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
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const queryClient = useQueryClient()

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const [editingChannel, setEditingChannel] = useState(null)
  const [deletingChannel, setDeletingChannel] = useState(null)
  const [openMenuChannelId, setOpenMenuChannelId] = useState(null)

  const createSchema = yup.object({
    name: yup
      .string()
      .test(
        'min-length',
        t('channels.validation.minLength'),
        (value) => (value?.trim().length ?? 0) >= 3,
      )
      .test(
        'max-length',
        t('channels.validation.maxLength'),
        (value) => (value?.trim().length ?? 0) <= 20,
      )
      .test(
        'unique',
        t('channels.validation.duplicate'),
        (value) => {
          const name = value?.trim().toLowerCase()

          return !channels.some(
            (channel) => channel.name.toLowerCase() === name,
          )
        },
      ),
  })

  const renameSchema = yup.object({
    name: yup
      .string()
      .test(
        'min-length',
        t('channels.validation.minLength'),
        (value) => (value?.trim().length ?? 0) >= 3,
      )
      .test(
        'max-length',
        t('channels.validation.maxLength'),
        (value) => (value?.trim().length ?? 0) <= 20,
      )
      .test(
        'unique',
        t('channels.validation.duplicate'),
        (value) => {
          const name = value?.trim().toLowerCase()

          return !channels.some(
            (channel) => (
              channel.id !== editingChannel?.id
              && channel.name.toLowerCase() === name
            ),
          )
        },
      ),
  })

  const createForm = useForm({
    initialValues: {
      name: '',
    },
    validate: yupResolver(createSchema),
  })

  const renameForm = useForm({
    initialValues: {
      name: '',
    },
    validate: yupResolver(renameSchema),
  })

  const createChannelMutation = useMutation({
    mutationFn: (name) => createChannel(token, filterProfanity(name)),
    onSuccess: (newChannel) => {
      queryClient.invalidateQueries({ queryKey: ['channels'] })
      onChannelSelect(newChannel.id)

      notifications.show({
        title: t('notifications.success.channelCreated.title'),
        message: t('notifications.success.channelCreated.message'),
        color: 'green',
      })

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

      notifications.show({
        title: t('notifications.success.channelRenamed.title'),
        message: t('notifications.success.channelRenamed.message'),
        color: 'green',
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

      notifications.show({
        title: t('notifications.success.channelDeleted.title'),
        message: t('notifications.success.channelDeleted.message'),
        color: 'green',
      })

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
        <h2 className="channels-title">
          {t('channels.title')}
        </h2>

        <button
          type="button"
          className="channel-add-button"
          onClick={handleCreateModalOpen}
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
                  aria-label={t('channels.actionsAriaLabel', {
                    name: channel.name,
                  })}
                  aria-expanded={openMenuChannelId === channel.id}
                >
                  ⋮
                </button>

                {openMenuChannelId === channel.id && (
                  <div className="channel-menu" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className="channel-menu-item"
                      onClick={() => handleRenameClick(channel)}
                    >
                      {t('channels.rename')}
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="channel-menu-item channel-menu-item-danger"
                      onClick={() => handleDeleteClick(channel)}
                    >
                      {t('channels.delete')}
                    </button>
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      {isCreateModalOpen && (
        <Modal
          opened={isCreateModalOpen}
          onClose={handleCreateModalClose}
          title={t('channels.create.title')}
          centered
        >
          <form onSubmit={handleCreateSubmit}>
            <TextInput
              label={t('channels.create.name')}
              placeholder={t('channels.create.placeholder')}
              autoFocus
              {...createForm.getInputProps('name')}
            />

            {createChannelMutation.isError && (
              <Alert color="red" mt="md">
                {t('channels.create.error')}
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
              {t('channels.create.submit')}
            </Button>
          </form>
        </Modal>
      )}

      <Modal
        opened={isRenameModalOpen}
        onClose={handleRenameModalClose}
        title={t('channels.renameModal.title')}
        centered
      >
        <form onSubmit={handleRenameSubmit}>
          <TextInput
            label={t('channels.renameModal.name')}
            autoFocus
            {...renameForm.getInputProps('name')}
          />

          {renameChannelMutation.isError && (
            <Alert color="red" mt="md">
              {t('channels.renameModal.error')}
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
            {t('channels.renameModal.submit')}
          </Button>
        </form>
      </Modal>

      <Modal
        opened={isDeleteModalOpen}
        onClose={handleDeleteModalClose}
        title={t('channels.deleteModal.title')}
        centered
      >
        <p>
          {t('channels.deleteModal.confirmation', {
            name: deletingChannel?.name ?? '',
          })}
        </p>

        <p>{t('channels.deleteModal.warning')}</p>

        {removeChannelMutation.isError && (
          <Alert color="red" mt="md">
            {t('channels.deleteModal.error')}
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
          {t('channels.deleteModal.submit')}
        </Button>
      </Modal>
    </aside>
  )
}

export default ChannelList