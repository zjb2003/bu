import { ScrollView, Text, Textarea, View } from '@tarojs/components'
import { useState } from 'react'
import { useChat } from '../../hooks/use-chat'
import MarkdownMessage from '../../components/markdown-message'
import './index.scss'

export default function AgentPage() {
  const [draft, setDraft] = useState('')
  const { messages, streaming, canRetry, send, retry, stop, clear } = useChat()
  const submit = () => {
    const value = draft.trim()
    if (!value || streaming) return
    setDraft('')
    send(value)
  }

  return <View className='agent-page'>
    <View className='agent-page__header'>
      <View><Text className='agent-page__title'>BU 小助手</Text><Text className='agent-page__subtitle'>支教、课程、活动与资源支持</Text></View>
      <Text className='agent-page__new' onClick={() => void clear()}>新对话</Text>
    </View>
    <ScrollView className='agent-page__messages' scrollY scrollIntoView={`message-${messages[messages.length - 1]?.id}`}>
      <Text className='agent-page__notice'>请勿发送儿童真实姓名、学校、电话、照片或其他可识别信息。</Text>
      {messages.map((message) => <View id={`message-${message.id}`} key={message.id} className={`agent-page__row agent-page__row--${message.role}`}>
        <View className={`agent-page__bubble agent-page__bubble--${message.role}`}>
          {message.content ? message.role === 'assistant' ? <MarkdownMessage content={message.content} /> : <Text>{message.content}</Text> : <Text className='agent-page__typing'>正在回复…</Text>}
        </View>
      </View>)}
      {canRetry ? <Text className='agent-page__retry' onClick={retry}>重试上一条</Text> : null}
    </ScrollView>
    <View className='agent-page__composer'>
      <Textarea className='agent-page__input' value={draft} maxlength={2000} autoHeight placeholder='输入你的问题…' onInput={(event) => setDraft(event.detail.value)} />
      <Text className={`agent-page__send ${!draft.trim() && !streaming ? 'agent-page__send--disabled' : ''}`} onClick={streaming ? stop : submit}>{streaming ? '停止' : '发送'}</Text>
    </View>
  </View>
}
