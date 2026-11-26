import Taro from '@tarojs/taro'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatMessage } from '../domain/models'
import { chatService, ChatRequestController } from '../services/chat-service'

const SESSION_KEY = 'bu_chat_session_id'
const createId = (prefix: string): string => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
const createSessionId = (): string => createId('mini')

const initialAssistantMessage = (): ChatMessage => ({
  id: createId('assistant'), role: 'assistant', status: 'completed', createdAt: Date.now(),
  content: '你好，我是 BU 小助手。你可以问我支教备课、课程活动、课堂现场处理、复盘、资源共创或儿童安全等问题。'
})

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([initialAssistantMessage()])
  const [streaming, setStreaming] = useState(false)
  const [lastFailedInput, setLastFailedInput] = useState<string | null>(null)
  const sessionId = useRef<string>('')
  const controller = useRef<ChatRequestController | null>(null)

  useEffect(() => {
    sessionId.current = Taro.getStorageSync<string>(SESSION_KEY) || createSessionId()
    Taro.setStorageSync(SESSION_KEY, sessionId.current)
    return () => controller.current?.abort()
  }, [])

  const sendInternal = useCallback((value: string, appendUser: boolean) => {
    if (streaming) return
    const userMessage: ChatMessage = { id: createId('user'), role: 'user', content: value, status: 'completed', createdAt: Date.now() }
    const assistantId = createId('assistant')
    const assistantMessage: ChatMessage = { id: assistantId, role: 'assistant', content: '', status: 'sending', createdAt: Date.now() }
    setMessages((current) => [...current, ...(appendUser ? [userMessage] : []), assistantMessage])
    setStreaming(true)
    setLastFailedInput(null)
    controller.current = chatService.stream({
      session_id: sessionId.current,
      message: value,
      capabilities: { knowledge_retrieval: false, web_search: false, external_contact: false, publish_or_submit: false }
    }, {
      onSession(id) {
        sessionId.current = id
        Taro.setStorageSync(SESSION_KEY, id)
      },
      onDelta(text) {
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, content: message.content + text, status: 'streaming' } : message))
      },
      onReplace(text) {
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, content: text, status: 'streaming' } : message))
      },
      onDone() {
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, status: 'completed' } : message))
        setStreaming(false)
        controller.current = null
      },
      onError(error) {
        setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, content: message.content || error.message, status: 'failed' } : message))
        setLastFailedInput(value)
        setStreaming(false)
        controller.current = null
      }
    })
  }, [streaming])

  const send = useCallback((value: string) => sendInternal(value, true), [sendInternal])
  const retry = useCallback(() => {
    if (!lastFailedInput) return
    setMessages((current) => current.filter((message) => !(message.role === 'assistant' && message.status === 'failed')))
    sendInternal(lastFailedInput, false)
  }, [lastFailedInput, sendInternal])

  const stop = useCallback(() => {
    controller.current?.abort()
    controller.current = null
    setStreaming(false)
    setMessages((current) => current.map((message) => message.status === 'sending' || message.status === 'streaming' ? { ...message, status: 'failed', content: message.content || '已停止生成。' } : message))
  }, [])

  const clear = useCallback(async () => {
    controller.current?.abort()
    const previous = sessionId.current
    sessionId.current = createSessionId()
    Taro.setStorageSync(SESSION_KEY, sessionId.current)
    setMessages([initialAssistantMessage()])
    setStreaming(false)
    setLastFailedInput(null)
    if (previous) await chatService.deleteSession(previous).catch(() => undefined)
  }, [])

  return { messages, streaming, canRetry: Boolean(lastFailedInput) && !streaming, send, retry, stop, clear }
}
