import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { notifications } from '@mantine/notifications'

import { useAuthStore } from '../store/storeHooks.js'
import { useUiStore } from '../store/storeHooks.js'
import { getChannels, getMessages, sendMessage } from '../api/chatApi.js'
import ChannelList from '../components/ChannelList.jsx'
import filterProfanity from '../utils/profanity.js'

const ChatPage = ({ socket }) => {
  const { t } = useTranslation()

  const token = useAuthStore((state) => state.token)
  const username = useAuthStore((state) => state.username)

  const currentChannelId = useUiStore((state) => state.currentChannelId)
  const setCurrentChannelId = useUiStore((state) => state.setCurrentChannelId)

  const [messageText, setMessageText] = useState('')

  const queryClient = useQueryClient()

  const {
    data: channels,
    isLoading: isChannelsLoading,
    isError: isChannelsError,
    error: channelsError,
  } = useQuery({
    queryKey: ['channels'],
    queryFn: () => getChannels(token),
  })

  const {
    data: messages,
    isLoading: isMessagesLoading,
    isError: isMessagesError,
    error: messagesError,
  } = useQuery({
    queryKey: ['messages'],
    queryFn: () => getMessages(token),
  })

  useEffect(() => {
    if (isChannelsError) {
      notifications.show({
        title: t('notifications.errors.channelsLoad.title'),
        message: t('notifications.errors.channelsLoad.message'),
        color: 'red',
      })
    }
  }, [isChannelsError, t])

  useEffect(() => {
    if (isMessagesError) {
      notifications.show({
        title: t('notifications.errors.messagesLoad.title'),
        message: t('notifications.errors.messagesLoad.message'),
        color: 'red',
      })
    }
  }, [isMessagesError, t])

  useEffect(() => {
    const handleOffline = () => {
      notifications.show({
        title: t('notifications.errors.network.title'),
        message: t('notifications.errors.network.message'),
        color: 'red',
      })
    }

    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('offline', handleOffline)
    }
  }, [t])

  const sendMessageMutation = useMutation({
    mutationFn: (message) => {
      const filteredMessage = {
        ...message,
        body: filterProfanity(message.body),
      }

      return sendMessage(token, filteredMessage)
    },
    onSuccess: () => {
      setMessageText('')
    },
  })

  useEffect(() => {
    const handleNewMessage = (newMessage) => {
      queryClient.setQueryData(['messages'], (oldMessages) => {
        if (!oldMessages) {
          return [newMessage]
        }

        const messageExists = oldMessages.some(
          (message) => message.id === newMessage.id,
        )

        if (messageExists) {
          return oldMessages
        }

        return [...oldMessages, newMessage]
      })
    }

    const handleNewChannel = (newChannel) => {
      queryClient.setQueryData(['channels'], (oldChannels) => {
        if (!oldChannels) {
          return [newChannel]
        }

        const channelExists = oldChannels.some(
          (channel) => channel.id === newChannel.id,
        )

        if (channelExists) {
          return oldChannels
        }

        return [...oldChannels, newChannel]
      })
    }

    const handleRenameChannel = (updatedChannel) => {
      queryClient.setQueryData(['channels'], (oldChannels) => {
        if (!oldChannels) {
          return [updatedChannel]
        }

        return oldChannels.map((channel) => (
          channel.id === updatedChannel.id ? updatedChannel : channel
        ))
      })
    }

    const handleRemoveChannel = (removedChannel) => {
      queryClient.setQueryData(['channels'], (oldChannels) => (
        oldChannels?.filter(
          (channel) => channel.id !== removedChannel.id,
        ) ?? []
      ))

      queryClient.setQueryData(['messages'], (oldMessages) => (
        oldMessages?.filter(
          (message) => message.channelId !== removedChannel.id,
        ) ?? []
      ))

      if (currentChannelId === removedChannel.id) {
        const remainingChannels = (
          queryClient.getQueryData(['channels']) ?? []
        )

        const generalChannel = remainingChannels.find(
          (channel) => channel.name.toLowerCase() === 'general',
        )

        setCurrentChannelId(
          generalChannel?.id ?? remainingChannels[0]?.id ?? null,
        )
      }
    }

    socket.on('newMessage', handleNewMessage)
    socket.on('newChannel', handleNewChannel)
    socket.on('renameChannel', handleRenameChannel)
    socket.on('removeChannel', handleRemoveChannel)

    return () => {
      socket.off('newMessage', handleNewMessage)
      socket.off('newChannel', handleNewChannel)
      socket.off('renameChannel', handleRenameChannel)
      socket.off('removeChannel', handleRemoveChannel)
    }
  }, [socket, queryClient, currentChannelId, setCurrentChannelId])

  useEffect(() => {
    if (channels?.length > 0 && currentChannelId === null) {
      const generalChannel = channels.find(
        (channel) => channel.name.toLowerCase() === 'general',
      )

      setCurrentChannelId(generalChannel?.id ?? channels[0].id)
    }
  }, [channels, currentChannelId, setCurrentChannelId])

  const handleSubmit = (event) => {
    event.preventDefault()

    const body = messageText.trim()

    if (!body || !currentChannelId || sendMessageMutation.isPending) {
      return
    }

    sendMessageMutation.mutate({
      body,
      channelId: currentChannelId,
      username,
    })
  }

  if (isChannelsLoading || isMessagesLoading) {
    return <p>{t('chat.loading')}</p>
  }

  if (isChannelsError) {
    return (
      <p>
        {t('chat.channelsError', { message: channelsError.message })}
      </p>
    )
  }

  if (isMessagesError) {
    return (
      <p>
        {t('chat.messagesError', { message: messagesError.message })}
      </p>
    )
  }

  const currentMessages = messages.filter(
    (message) => message.channelId === currentChannelId,
  )

  const currentChannel = channels.find(
    (channel) => channel.id === currentChannelId,
  )

  return (
    <div className="chat-layout">
      <aside className="chat-sidebar">
        <h1 className="chat-logo">{t('header.title')}</h1>

        <ChannelList
          channels={channels}
          currentChannelId={currentChannelId}
          onChannelSelect={setCurrentChannelId}
        />
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <h2>#{currentChannel?.name}</h2>
        </header>

        <section className="messages">
          {currentMessages.map((message) => (
            <article className="message" key={message.id}>
              <strong>{message.username}</strong>
              <p>{message.body}</p>
            </article>
          ))}
        </section>

        <form className="message-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            placeholder={t('chat.messagePlaceholder')}
            aria-label={t('chat.messageLabel')}
            disabled={sendMessageMutation.isPending}
          />

          <button
            type="submit"
            disabled={!messageText.trim() || sendMessageMutation.isPending}
          >
            {sendMessageMutation.isPending
              ? t('chat.sending')
              : t('chat.send')}
          </button>
        </form>

        {sendMessageMutation.isError && (
          <p className="message-error">
            {t('chat.sendError')}
          </p>
        )}
      </main>
    </div>
  )
}

export default ChatPage