import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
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
      label: 'English',
      lang: 'en-US',
      title: 'ConLens',
      titleTemplate: ':title · ConLens',
      description: 'Test for enrichment in ranked brain connections and identify the edges that drive each result.',
      themeConfig: {
        logo: '/conlens-mark.svg',
        siteTitle: 'ConLens',
        nav: [
          { text: 'Workflow', link: '/guide/introduction' },
          { text: 'Quick start', link: '/guide/quick-start' },
          { text: 'Data', link: '/guide/data-and-sets' },
          { text: 'Edge sets', link: '/guide/edge-set-explorer' },
          { text: 'Plots', link: '/tutorials/visualization' },
          { text: 'Results', link: '/guide/results' },
          { text: 'API', link: '/reference/api' },
        ],
        sidebar: [
          {
            text: 'Getting started',
            items: [
              { text: 'Overview', link: '/' },
              { text: 'How LENS works', link: '/guide/introduction' },
              { text: 'Installation', link: '/guide/installation' },
              { text: 'Quick start', link: '/guide/quick-start' },
            ],
          },
          {
            text: 'Participant data',
            items: [
              { text: 'Prepare data and edge sets', link: '/guide/data-and-sets' },
              { text: 'Build sets from brain maps', link: '/tutorials/map-based-edge-sets' },
              { text: 'Edge set explorer', link: '/guide/edge-set-explorer' },
              { text: 'Designs and contrasts', link: '/tutorials/design-and-contrasts' },
              { text: 'Permutation tests', link: '/guide/inference' },
            ],
          },
          {
            text: 'Edge statistics',
            items: [
              { text: 'Analyze ranked edges', link: '/tutorials/edge-statistics' },
              { text: 'Import permutation results', link: '/tutorials/external-effects' },
            ],
          },
          {
            text: 'Results and reporting',
            items: [
              { text: 'Read the results', link: '/guide/results' },
              { text: 'Plots and networks', link: '/tutorials/visualization' },
              { text: 'Assess stability', link: '/tutorials/stability' },
              { text: 'Interpret and report findings', link: '/guide/interpretation' },
            ],
          },
          {
            text: 'Reference',
            items: [
              { text: 'Python API', link: '/reference/api' },
              { text: 'Command line', link: '/reference/cli' },
            ],
          },
        ],
        outline: { level: [2, 3] },
        editLink: { pattern: `${repository}/edit/main/website/:path` },
        search: { provider: 'local' },
        socialLinks: [{ icon: 'github', link: repository }],
        footer: {
          message: 'ConLens is available under the MIT license.',
          copyright: 'Copyright © ConLens contributors',
        },
      },
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'ConLens',
      titleTemplate: ':title · ConLens',
      description: '用 ConLens 分析脑连接组。从个体连接矩阵和表型出发，检验脑网络内或网络间的连接是否富集，并定位对富集贡献最大的连接。',
      themeConfig: {
        logo: '/conlens-mark.svg',
        siteTitle: 'ConLens',
        nav: [
          { text: '分析流程', link: '/zh/guide/introduction' },
          { text: '快速入门', link: '/zh/guide/quick-start' },
          { text: '数据准备', link: '/zh/guide/data-and-sets' },
          { text: '边集合', link: '/zh/guide/edge-set-explorer' },
          { text: '可视化', link: '/zh/tutorials/visualization' },
          { text: '解读结果', link: '/zh/guide/interpretation' },
          { text: 'API', link: '/zh/reference/api' },
        ],
        sidebar: [
          {
            text: '入门',
            items: [
              { text: 'ConLens 简介', link: '/zh/' },
              { text: '图解 LENS 分析流程', link: '/zh/guide/introduction' },
              { text: '安装', link: '/zh/guide/installation' },
              { text: '从模拟数据开始', link: '/zh/guide/quick-start' },
            ],
          },
          {
            text: '从个体数据开始',
            items: [
              { text: '准备数据与边集合', link: '/zh/guide/data-and-sets' },
              { text: '按脑区注释定义边集合', link: '/zh/tutorials/map-based-edge-sets' },
              { text: '边集合浏览器', link: '/zh/guide/edge-set-explorer' },
              { text: '设计矩阵与统计对比', link: '/zh/tutorials/design-and-contrasts' },
              { text: '置换与零模型', link: '/zh/guide/inference' },
            ],
          },
          {
            text: '从逐边统计量开始',
            items: [
              { text: '分析已有的逐边统计量', link: '/zh/tutorials/edge-statistics' },
              { text: '导入外部置换结果', link: '/zh/tutorials/external-effects' },
            ],
          },
          {
            text: '结果与报告',
            items: [
              { text: '查看结果表与连接网络', link: '/zh/guide/results' },
              { text: '可视化', link: '/zh/tutorials/visualization' },
              { text: '用重抽样评估稳定性', link: '/zh/tutorials/stability' },
              { text: '解读与报告结果', link: '/zh/guide/interpretation' },
            ],
          },
          {
            text: '参考',
            items: [
              { text: 'Python API', link: '/zh/reference/api' },
              { text: '命令行工具', link: '/zh/reference/cli' },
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
  },
  // Preserve bookmarks to the original English pages.
  async buildEnd({ pages, outDir, site }) {
    for (const page of pages.filter(path => !path.startsWith('zh/'))) {
      const file = join(outDir, 'en', page.replace(/\.md$/, '.html'))
      const url = site.base + page.replace(/index\.md$|\.md$/, '')
      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, `<!doctype html><html lang="en"><title>ConLens</title>
        <script>location.replace(${JSON.stringify(url)} + location.search + location.hash)</script>
        <a href="${url}">Open the English documentation</a></html>`)
    }
  },
})
