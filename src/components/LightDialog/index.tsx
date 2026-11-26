import { Text, View } from '@tarojs/components'
import './index.scss'

interface LightDialogProps {
  title: string
  content?: string
  confirmText?: string
  cancelText?: string
  closing?: boolean
  onConfirm: () => void
  onCancel?: () => void
}

export function LightDialog({ title, content, confirmText = '知道了', cancelText = '关闭', closing = false, onConfirm, onCancel }: LightDialogProps) {
  return <View className={`light-dialog__overlay${closing ? ' light-dialog__overlay--closing' : ''}`}>
    <View className='light-dialog' role='dialog'>
      <Text className='light-dialog__title'>{title}</Text>
      {content ? <Text className='light-dialog__content'>{content}</Text> : null}
      <View className='light-dialog__actions'>
        {onCancel ? <View className='light-dialog__action light-dialog__action--cancel' onClick={onCancel}><Text>{cancelText}</Text></View> : null}
        <View className='light-dialog__action light-dialog__action--confirm' onClick={onConfirm}><Text>{confirmText}</Text></View>
      </View>
    </View>
  </View>
}
