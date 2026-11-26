import { CaseCategory, ProjectProfile } from '../domain/models'
import { generatedCases as cases, generatedDocuments as documents } from '../data/generated-case-pack'
import { generatedResources as resources, homeCarouselImages } from '../data/generated-resource-pack'
import avatar from '../generated-assets/avator.svg'
import aboutHero from '../generated-assets/about.svg'
import homeBackground from '../generated-assets/home/background.svg'

export { cases, documents, resources }

export const categories: CaseCategory[] = [
  { id: 'body-confidence', name: '身体自信', sortOrder: 10 },
  { id: 'tech-explore', name: '科技探索', sortOrder: 20 },
  { id: 'humanities', name: '人文体验', sortOrder: 30 },
  { id: 'survey-tool', name: '调研工具', sortOrder: 40 }
]

export const projectProfile: ProjectProfile = {
  projectName: 'Boundless Us', heroImage: aboutHero, logo: avatar,
  homeCarouselImages, homeCardsBackground: homeBackground,
  introParagraphs: ['Boundless Us 是清华大学“清心童趣”团队在清华-耐克可持续发展领导力项目指导下发起的青年赋能教育公益项目，延续耐克“撒开脚丫”（Boundless Girls）精神。我们联结青年与公益资源，通过书信交流、榜样访谈、暑期支教和线上平台，以运动陪伴女孩强健体魄、建立自信、释放潜能，让每一个“我”成为更广阔的“我们”。\n如感兴趣，请联系我们：17775926322（微信电话同号）'],
  contactLabel: '联系方式', contactValue: 'HH07ZZ10JJ（微信号）', sections: []
}
