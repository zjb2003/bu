import { RichText } from '@tarojs/components'

interface MarkdownMessageProps {
  content: string
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const renderInline = (source: string) => {
  const codeBlocks: string[] = []
  const withPlaceholders = source.replace(/`([^`\n]+)`/g, (_, code: string) => {
    const index = codeBlocks.push(code) - 1
    return `\u0000CODE${index}\u0000`
  })

  let html = escapeHtml(withPlaceholders)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong style="font-weight:700;color:#18251a">$1</strong>')
    .replace(/__([^_\n]+)__/g, '<strong style="font-weight:700;color:#18251a">$1</strong>')
    .replace(/~~([^~\n]+)~~/g, '<span style="text-decoration:line-through">$1</span>')

  html = html.replace(/\u0000CODE(\d+)\u0000/g, (_, index: string) => (
    `<code style="padding:2px 5px;border-radius:4px;background:#eef1ed;color:#405745;font-family:monospace">${escapeHtml(codeBlocks[Number(index)])}</code>`
  ))
  return html
}

export const markdownToSafeHtml = (markdown: string) => {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const blocks: string[] = []
  let paragraph: string[] = []
  let listType: 'ol' | 'ul' | null = null
  let listItems: string[] = []

  const flushParagraph = () => {
    if (!paragraph.length) return
    blocks.push(`<p style="margin:0 0 10px;line-height:1.7">${paragraph.map(renderInline).join('<br/>')}</p>`)
    paragraph = []
  }
  const flushList = () => {
    if (!listType || !listItems.length) return
    blocks.push(`<${listType} style="margin:0 0 10px;padding-left:22px">${listItems.map(item => `<li style="margin:3px 0;line-height:1.65">${renderInline(item)}</li>`).join('')}</${listType}>`)
    listType = null
    listItems = []
  }

  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/)
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/)

    if (!line.trim()) {
      flushParagraph()
      flushList()
    } else if (heading) {
      flushParagraph()
      flushList()
      const size = heading[1].length === 1 ? 1.22 : heading[1].length === 2 ? 1.12 : 1.04
      blocks.push(`<div style="margin:4px 0 8px;font-size:${size}em;font-weight:700;color:#18251a">${renderInline(heading[2])}</div>`)
    } else if (ordered || unordered) {
      flushParagraph()
      const nextType = ordered ? 'ol' : 'ul'
      if (listType && listType !== nextType) flushList()
      listType = nextType
      listItems.push((ordered || unordered)![1])
    } else {
      flushList()
      paragraph.push(line)
    }
  }
  flushParagraph()
  flushList()
  return blocks.join('')
}

export default function MarkdownMessage({ content }: MarkdownMessageProps) {
  return <RichText nodes={markdownToSafeHtml(content)} />
}
