import Taro from '@tarojs/taro'
import { ChatMetadata, ChatRequest, ChatStreamError } from '../domain/models'
import { SseParser, Utf8StreamDecoder } from './sse-parser'

const DEFAULT_BASE_URL = 'http://36.103.199.137:8000'
// Deployed BU Agent endpoint; use an approved HTTPS domain for production mini-program releases.
const API_BASE_URL = DEFAULT_BASE_URL

export interface ChatStreamHandlers {
  onSession(sessionId: string): void
  onDelta(text: string): void
  onReplace(text: string): void
  onDone(metadata?: ChatMetadata): void
  onError(error: ChatStreamError): void
}

export interface ChatRequestController { abort(): void }

const parseJson = <T>(value: string): T => JSON.parse(value) as T

export const chatService = {
  stream(request: ChatRequest, handlers: ChatStreamHandlers): ChatRequestController {
    const parser = new SseParser()
    const decoder = new Utf8StreamDecoder()
    let terminalEventReceived = false
    let aborted = false
    const task = Taro.request<ArrayBuffer>({
      url: `${API_BASE_URL}/v1/chat/stream`,
      method: 'POST',
      enableChunked: true,
      responseType: 'arraybuffer',
      header: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      data: request,
      success(response) {
        if (!aborted && (response.statusCode < 200 || response.statusCode >= 300)) {
          terminalEventReceived = true
          handlers.onError({ code: `http_${response.statusCode}`, message: '服务暂时不可用，请稍后重试。' })
        } else if (!aborted && !terminalEventReceived) {
          handlers.onError({ code: 'stream_incomplete', message: '连接提前结束，请重试。' })
        }
      },
      fail() {
        if (!aborted) handlers.onError({ code: 'network_error', message: '无法连接 BU 小助手服务，请稍后重试。' })
      }
    })

    task.onChunkReceived(({ data }) => {
      if (aborted || terminalEventReceived) return
      const text = decoder.decode(data)
      for (const event of parser.push(text)) {
        try {
          if (event.event === 'session') handlers.onSession(parseJson<{ session_id: string }>(event.data).session_id)
          if (event.event === 'delta') handlers.onDelta(parseJson<{ text: string }>(event.data).text)
          if (event.event === 'replace') handlers.onReplace(parseJson<{ text: string }>(event.data).text)
          if (event.event === 'done') {
            terminalEventReceived = true
            handlers.onDone(parseJson<{ metadata?: ChatMetadata }>(event.data).metadata)
          }
          if (event.event === 'error') {
            terminalEventReceived = true
            handlers.onError(parseJson<ChatStreamError>(event.data))
          }
        } catch {
          terminalEventReceived = true
          handlers.onError({ code: 'invalid_stream', message: '服务返回格式异常，请重试。' })
        }
      }
    })

    return { abort() { aborted = true; task.abort() } }
  },

  async deleteSession(sessionId: string): Promise<void> {
    await Taro.request({ url: `${API_BASE_URL}/v1/sessions/${encodeURIComponent(sessionId)}`, method: 'DELETE' })
  }
}
