import { Button, Input, Text, Textarea, View } from '@tarojs/components'
import { useState } from 'react'
import { service } from '../../services'
import { LightDialog } from '../../components/LightDialog'
import './index.scss'

const PHONE_PATTERN = /^1[3-9]\d{9}$/

export default function QuestionPage() {
  const [content, setContent] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<{ title: string; content?: string } | null>(null)

  const submit = async () => {
    const question = content.trim()
    const mobile = phone.trim()
    if (!question) { setNotice({ title: '请先填写问题' }); return }
    if (question.length > 500) { setNotice({ title: '内容最多500字' }); return }
    if (!mobile) { setNotice({ title: '请填写手机号，方便我们联系您' }); return }
    if (!PHONE_PATTERN.test(mobile)) { setNotice({ title: '请输入正确的手机号' }); return }

    setSubmitting(true)
    try {
      await service.submitQuestion(question, mobile)
      setContent('')
      setPhone('')
      setNotice({ title: '提交成功' })
    } catch {
      setNotice({ title: '提交失败', content: '请稍后重试。' })
    } finally {
      setSubmitting(false)
    }
  }

  return <View className='page question-page'>
    <View className='question-page__content'>
      <Text className='question-page__title'>提问箱</Text>
      <Text className='question-page__lead'>写下你想了解的问题，并留下手机号，方便我们联系您。</Text>
      <Textarea className='question-page__textarea' value={content} maxlength={500} placeholder='请输入问题（最多500字）' onInput={(event) => setContent(event.detail.value)} />
      <Text className='question-page__count'>{content.length}/500</Text>
      {/* 原联系方式展示栏暂时停用。
      <View className='question-page__contact'>...</View>
      */}
      <View className='question-page__phone'>
        <Text className='question-page__phone-label'>手机号</Text>
        <Input className='question-page__phone-input' type='number' maxlength={11} value={phone} placeholder='请输入手机号，方便我们联系您' onInput={(event) => setPhone(event.detail.value)} />
      </View>
      <Button className='question-page__button' loading={submitting} disabled={submitting} onClick={submit}>提交问题</Button>
    </View>
    {notice ? <LightDialog title={notice.title} content={notice.content} onConfirm={() => setNotice(null)} /> : null}
  </View>
}
