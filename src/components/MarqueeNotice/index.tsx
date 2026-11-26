import { Image, Text, View } from '@tarojs/components'
import logo from '../../generated-assets/avator.svg'
import './index.scss'

export function MarqueeNotice({ message }: { message: string }) {
  return <View className='marquee-notice'>
    <Image className='marquee-notice__logo' src={logo} mode='aspectFit' />
    <View className='marquee-notice__window'>
      <View className='marquee-notice__track'>
        <Text className='marquee-notice__message'>{message}</Text>
        <Text className='marquee-notice__message' aria-hidden>{message}</Text>
      </View>
    </View>
  </View>
}
