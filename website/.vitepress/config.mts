import { defineConfig } from 'vitepress'

const repository = 'https://github.com/zh1peng/conlens'
const siteUrl = 'https://zh1peng.github.io/conlens/'

export default defineConfig({
  base: '/conlens/',
  srcExclude: ['README.md', 'guide/validation.md', 'generated/calibration-results.md', 'public/maps-v1/**'],
  cleanUrls: true,
  lastUpdated: true,
  appearance: true,
  markdown: {
    math: true,
  },
  sitemap: {
    hostname: siteUrl,
  },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/conlens/conlens-logo.png' }],
    ['meta', { name: 'theme-color', content: '#0b3b66' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: `${siteUrl}conlens-logo.png` }],
  ],
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'ConLens',
      titleTemplate: ':title · ConLens',
      description: '用 ConLens 分析脑连接组。从个体连接矩阵和表型出发，检验脑网络内或网络间的连接是否富集，并定位对富集贡献最大的连接。',
      themeConfig: {
        logo: '/conlens-mark.svg',
        siteTitle: 'ConLens',
        nav: [
          { text: '分析流程', link: '/guide/introduction' },
          { text: '快速入门', link: '/guide/quick-start' },
          { text: '数据准备', link: '/guide/data-and-sets' },
          { text: '边集合', link: '/guide/edge-set-explorer' },
          { text: '可视化', link: '/tutorials/visualization' },
          { text: '解读结果', link: '/guide/interpretation' },
          { text: 'API', link: '/reference/api' },
        ],
        sidebar: [
          {
            text: '入门',
            items: [
              { text: 'ConLens 简介', link: '/' },
              { text: '图解 LENS 分析流程', link: '/guide/introduction' },
              { text: '安装', link: '/guide/installation' },
              { text: '从模拟数据开始', link: '/guide/quick-start' },
            ],
          },
          {
            text: '从个体数据开始',
            items: [
              { text: '准备数据与边集合', link: '/guide/data-and-sets' },
              { text: '按脑区注释定义边集合', link: '/tutorials/map-based-edge-sets' },
              { text: '边集合浏览器', link: '/guide/edge-set-explorer' },
              { text: '设计矩阵与统计对比', link: '/tutorials/design-and-contrasts' },
              { text: '置换与零模型', link: '/guide/inference' },
            ],
          },
          {
            text: '从逐边统计量开始',
            items: [
              { text: '分析已有的逐边统计量', link: '/tutorials/edge-statistics' },
              { text: '导入外部置换结果', link: '/tutorials/external-effects' },
            ],
          },
          {
            text: '结果与报告',
            items: [
              { text: '查看结果表与连接网络', link: '/guide/results' },
              { text: '可视化', link: '/tutorials/visualization' },
              { text: '用重抽样评估稳定性', link: '/tutorials/stability' },
              { text: '解读与报告结果', link: '/guide/interpretation' },
            ],
          },
          {
            text: '参考',
            items: [
              { text: 'Python API', link: '/reference/api' },
              { text: '命令行工具', link: '/reference/cli' },
            ],
          },
        ],
        outline: { level: [2, 3], label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        lastUpdated: { text: '最后更新于' },
        editLink: {
          pattern: `${repository}/edit/main/website/:path`,
          text: '在 GitHub 上编辑此页',
        },
        sidebarMenuLabel: '目录',
        returnToTopLabel: '返回顶部',
        langMenuLabel: '切换语言',
        darkModeSwitchLabel: '外观',
        search: { provider: 'local' },
        socialLinks: [{ icon: 'github', link: repository }],
        footer: {
          message: 'ConLens 采用 MIT 许可证。',
          copyright: 'Copyright © ConLens contributors',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'ConLens',
      titleTemplate: ':title · ConLens',
      description: 'Ranked connectome enrichment and leading-edge networks',
      themeConfig: {
        logo: '/conlens-mark.svg',
        siteTitle: 'ConLens',
        nav: [
          { text: 'English home', link: '/en/' },
          { text: '中文文档', link: '/' },
          { text: 'GitHub', link: repository },
        ],
        sidebar: false,
        outline: false,
        search: { provider: 'local' },
        socialLinks: [{ icon: 'github', link: repository }],
        footer: {
          message: 'English documentation is under development.',
          copyright: 'Copyright © ConLens contributors',
        },
      },
    },
  },
})
