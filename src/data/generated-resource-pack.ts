import { Resource } from '../domain/models'
import homeCarousel001 from '../generated-assets/home/carousel-001.webp'
import homeCarousel002 from '../generated-assets/home/carousel-002.webp'
import homeCarousel003 from '../generated-assets/home/carousel-003.webp'
import homeCarousel004 from '../generated-assets/home/carousel-004.webp'
import homeCarousel005 from '../generated-assets/home/carousel-005.webp'
import postcard1Front from '../generated-assets/postcards/du_an_an1.webp'
import postcard1Back from '../generated-assets/postcards/du_an_an2.webp'
import postcard2Front from '../generated-assets/postcards/ha_er_bin_gong_cheng_da_xue_gong_cheng_gan_lan_qiu_nv_dui1.webp'
import postcard2Back from '../generated-assets/postcards/ha_er_bin_gong_cheng_da_xue_gong_cheng_gan_lan_qiu_nv_dui2.webp'
import postcard3Front from '../generated-assets/postcards/lian_qing1.webp'
import postcard3Back from '../generated-assets/postcards/lian_qing2.webp'
import postcard4Front from '../generated-assets/postcards/nan_jing_da_xue_ye_yu_nv_zi_pai_qiu_dui_quan_ti_dui_yuan1.webp'
import postcard4Back from '../generated-assets/postcards/nan_jing_da_xue_ye_yu_nv_zi_pai_qiu_dui_quan_ti_dui_yuan2.webp'
import postcard5Front from '../generated-assets/postcards/pu_xing_tong1.webp'
import postcard5Back from '../generated-assets/postcards/pu_xing_tong2.webp'
import postcard6Front from '../generated-assets/postcards/wang_yu_xiao1.webp'
import postcard6Back from '../generated-assets/postcards/wang_yu_xiao2.webp'
import postcard7Front from '../generated-assets/postcards/yong_zhu_la_mu1.webp'
import postcard7Back from '../generated-assets/postcards/yong_zhu_la_mu2.webp'
import postcard8Front from '../generated-assets/postcards/zhou_yi_nuo1.webp'
import postcard8Back from '../generated-assets/postcards/zhou_yi_nuo2.webp'
import resource1Image from '../generated-assets/resources/boundless-girls/image.svg'
import resource1Thumbnail from '../generated-assets/resources/boundless-girls/thumbnail.svg'
import resource2Image from '../generated-assets/resources/EV/image.svg'
import resource2Thumbnail from '../generated-assets/resources/EV/thumbnail.svg'
import resource3Image from '../generated-assets/resources/energetic-campus/image.jpg'
import resource3Thumbnail from '../generated-assets/resources/energetic-campus/thumbnail.jpg'
import resource4Image from '../generated-assets/resources/move-to-zero/image.jpg'
import resource4Thumbnail from '../generated-assets/resources/move-to-zero/thumbnail.jpg'

export const homeCarouselImages = [homeCarousel001, homeCarousel002, homeCarousel003, homeCarousel004, homeCarousel005]

export const homePostcards = [
  { front: postcard1Front, back: postcard1Back },
  { front: postcard2Front, back: postcard2Back },
  { front: postcard3Front, back: postcard3Back },
  { front: postcard4Front, back: postcard4Back },
  { front: postcard5Front, back: postcard5Back },
  { front: postcard6Front, back: postcard6Back },
  { front: postcard7Front, back: postcard7Back },
  { front: postcard8Front, back: postcard8Back },
]

export const generatedResources: Resource[] = [
  { id: "boundless-girls", name: "撒开脚丫", organization: "耐克与公益伙伴", summary: "“撒开脚丫（Boundless Girls）” 是耐克体育联合发起的sports for girls公益项目，邀请大学生作为榜样志愿者，以运动课程、夏令营陪伴乡村女孩打破性别桎梏，在体育中建立自信与力量。", description: "撒开脚丫（Boundless Girls）是耐克体育联合发起的\"Sports for Girls\"公益项目。项目招募并培训大学生志愿者作为榜样力量，深入乡村学校开展系统化运动课程与主题夏令营，为乡村女孩营造安全、包容的运动环境，帮助她们打破性别刻板印象，在体育运动中建立自信、锻炼领导力，实现自我成长与突破。", tags: ["“运动”", "“女孩成长”", "“公益项目”"], link: "https://mp.weixin.qq.com/s/REOmw1ha1_iSoEGFt2NQPw", internalTarget: {"type": "resource-info", "resourceId": "boundless-girls"}, sortOrder: 10, status: "published", logo: resource1Thumbnail, coverImage: resource1Image },
  { id: "EV", name: "益微青年", organization: "NGO", summary: "益微青年（EV，Enjoy Volunteering）是专注支持大学生开展乡村夏令营的公益组织，为青年学生提供相关支持，陪伴你落地运动赋能乡村女孩的夏令营实践，实现青年与乡村儿童共同生长。", description: "益微青年（EV，Enjoy Volunteering）是一家专注支持大学生开展乡村夏令营的公益组织。机构通过志愿者培训、课程督导、项目资金与社群支持等方式，助力大学生团队落地\"运动赋能乡村女孩\"主题夏令营实践，在服务乡村儿童的同时提升青年的行动力与同理心，实现青年与乡村儿童的双向成长。", tags: ["“青年成长”", "“乡村教育”", "“公益组织”"], link: "http://www.yiweiqingnian.org/", internalTarget: {"type": "resource-info", "resourceId": "EV"}, sortOrder: 20, status: "published", logo: resource2Thumbnail, coverImage: resource2Image },
  { id: "energetic-campus", name: "活力校园", organization: "耐克与公益伙伴", summary: "活力校园（Active Schools）是耐克联合中国教育发展基金会发起的校园体育公益项目，面向青年大学生，提供创新体育课程资源、案例共创平台，以体育教育赋能青少年全面成长。", description: "活力校园（Active Schools）是耐克联合中国教育发展基金会发起的校园体育公益项目。项目面向青年大学生及体育教师群体，提供创新体育课程资源、教学案例库与共创交流平台，推动校园体育课堂的创新实践，激发青少年运动兴趣，以高质量体育教育赋能青少年身心全面成长。", tags: ["体育教育", "校园公益", "青少年成长"], link: "https://www.huolixiaoyuan.com/", internalTarget: {"type": "resource-info", "resourceId": "energetic-campus"}, sortOrder: 30, status: "published", logo: resource3Thumbnail, coverImage: resource3Image },
  { id: "move-to-zero", name: "旧鞋新生", organization: "耐克与公益伙伴", summary: "“旧鞋新生（MOVE TO ZERO）” 是耐克发起的可持续公益项目，组织校园与社区旧鞋回收行动，回收旧鞋经加工制成环保运动场，为乡村女孩打造安全的运动场地，以循环环保助力体育赋能。", description: "旧鞋新生（MOVE TO ZERO）是耐克发起的可持续公益项目。项目组织校园与社区开展旧鞋回收行动，将回收的旧鞋加工再造成环保材料，用于铺设乡村学校运动场，为乡村女孩打造安全、舒适的运动场地。项目以循环经济理念助力环保，同时推动体育资源普惠，实现\"环保 + 体育赋能\"的双重公益价值。", tags: ["环保", "可持续", "体育赋能"], link: "https://www.jiuxiexinsheng.com/", internalTarget: {"type": "resource-info", "resourceId": "move-to-zero"}, sortOrder: 40, status: "published", logo: resource4Thumbnail, coverImage: resource4Image },
]
