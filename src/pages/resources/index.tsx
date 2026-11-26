import { ScrollView, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useEffect, useState } from 'react'
import { BottomNav } from '../../components/BottomNav'
import { MarqueeNotice } from '../../components/MarqueeNotice'
import { PageHeader } from '../../components/PageHeader'
import { ResourceCard } from '../../components/ResourceCard'
import { SearchBox } from '../../components/SearchBox'
import { StateView } from '../../components/StateView'
import { Resource } from '../../domain/models'
import { service } from '../../services'
import './index.scss'

export default function ResourcesPage() {
  const [items, setItems] = useState<Resource[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    service.listResources({ searchText: query })
      .then((result) => { if (active) setItems(result.data.items) })
      .catch(() => { if (active) setFailed(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [query])

  // Native modal does not insert or remove nodes in the page's scroll-view.
  const showResource = (resource: Resource) => {
    void Taro.showModal({
      title: resource.name,
      content: resource.description,
      showCancel: true,
      cancelText: '关闭',
      confirmText: resource.link ? '复制链接' : '知道了',
      confirmColor: '#48654a',
      cancelColor: '#666d66'
    }).then(({ confirm }) => {
      if (confirm && resource.link) void Taro.setClipboardData({ data: resource.link })
    })
  }

  return <View className='page resources-page'>
    <PageHeader title='资源库' />
    <MarqueeNotice message='BoundlessUs致力于连接多元公益力量。你可以在这里了解“撒开脚丫”、益微青年等公益项目及机构，获取相关资源，寻找公益同行者，拓展实践的更多可能。' />
    <ScrollView className='resources-page__scroll' scrollY>
      <View className='resources-page__content'>
        <SearchBox value={query} placeholder='搜索资源' onChange={setQuery} />
        <Text className='resources-page__count'>共{items.length}个资源</Text>
        {loading ? <StateView kind='loading' /> : failed ? <StateView kind='error' /> : items.length === 0 ? <StateView kind='empty' /> :
          <View className='resources-page__list'>{items.map((item) => <ResourceCard key={item.id} item={item} onSelect={showResource} />)}</View>}
      </View>
    </ScrollView>
    <BottomNav active='resources' />
  </View>
}
