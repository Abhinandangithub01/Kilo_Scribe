import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import sidebar from './sidebar.mts'

export default withMermaid(defineConfig({
  title: "Kilo Scribe Project",
  description: "Auto-generated documentation",
  mermaid: {
    // mermaidConfig
  },
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Codebase', link: '/guide' },
    ],
    sidebar: sidebar
  }
}))