import { Text, View, WebView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { generatedResources } from '../../data/generated-resource-pack'
import './index.scss'

export default function ResourceWebPage() {
  const { params } = useRouter()
  const resource = generatedResources.find((item) => item.id === params.id)
  const link = resource?.link

  if (!link) return <View className='resource-web__message'><Text>资源链接不存在</Text></View>

  // WeChat web-view only accepts HTTPS pages. Keep the original URL available
  // for sites that have not enabled HTTPS yet.
  if (!link.startsWith('https://')) {
    return <View className='resource-web__message'>
      <Text>该网站暂不支持在小程序内打开</Text>
      <View className='resource-web__copy' onClick={() => { void Taro.setClipboardData({ data: link }) }}>复制链接，在浏览器中打开</View>
    </View>
  }

  return <WebView src={link} />
}
