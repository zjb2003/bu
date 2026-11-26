export interface ServerSentEvent {
  event: string
  data: string
}

export class Utf8StreamDecoder {
  private pending: number[] = []

  decode(chunk: ArrayBuffer): string {
    const bytes = [...this.pending, ...new Uint8Array(chunk)]
    this.pending = []
    const output: string[] = []
    let index = 0
    while (index < bytes.length) {
      const first = bytes[index]
      const width = first < 0x80 ? 1 : first >= 0xc2 && first <= 0xdf ? 2 : first >= 0xe0 && first <= 0xef ? 3 : first >= 0xf0 && first <= 0xf4 ? 4 : 0
      if (!width) { output.push('\uFFFD'); index += 1; continue }
      if (index + width > bytes.length) { this.pending = bytes.slice(index); break }
      const continuation = bytes.slice(index + 1, index + width)
      if (continuation.some((byte) => byte < 0x80 || byte > 0xbf)) { output.push('\uFFFD'); index += 1; continue }
      let codePoint = width === 1 ? first : first & (0x7f >> width)
      for (const byte of continuation) codePoint = (codePoint << 6) | (byte & 0x3f)
      const invalid = (width === 2 && codePoint < 0x80) || (width === 3 && codePoint < 0x800) || (width === 4 && codePoint < 0x10000) || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)
      output.push(invalid ? '\uFFFD' : String.fromCodePoint(codePoint))
      index += width
    }
    return output.join('')
  }
}

export class SseParser {
  private pending = ''

  push(text: string): ServerSentEvent[] {
    this.pending += text.replace(/\r\n/g, '\n')
    const events: ServerSentEvent[] = []
    let boundary = this.pending.indexOf('\n\n')
    while (boundary >= 0) {
      const block = this.pending.slice(0, boundary)
      this.pending = this.pending.slice(boundary + 2)
      const parsed = this.parseBlock(block)
      if (parsed) events.push(parsed)
      boundary = this.pending.indexOf('\n\n')
    }
    return events
  }

  private parseBlock(block: string): ServerSentEvent | null {
    let event = 'message'
    const data: string[] = []
    for (const line of block.split('\n')) {
      if (!line || line.startsWith(':')) continue
      if (line.startsWith('event:')) event = line.slice(6).trim()
      if (line.startsWith('data:')) data.push(line.slice(5).trimStart())
    }
    return data.length ? { event, data: data.join('\n') } : null
  }
}
