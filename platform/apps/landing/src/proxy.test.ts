import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { proxy } from './proxy'

const rewriteOf = (url: string, headers: Record<string, string> = {}) => {
  const res = proxy(new NextRequest(url, { headers }))
  return new URL(res.headers.get('x-middleware-rewrite')!).pathname
}

describe('proxy', () => {
  it('routes by host, with English unprefixed and Arabic under /ar', () => {
    expect(rewriteOf('https://lamaison-re.com/')).toBe('/lamaison-re.com/en')
    expect(rewriteOf('https://lamaison-re.com/projects/mayan')).toBe('/lamaison-re.com/en/projects/mayan')
    expect(rewriteOf('https://lamaison-re.com/ar')).toBe('/lamaison-re.com/ar')
    expect(rewriteOf('https://lamaison-re.com/ar/projects/mayan')).toBe('/lamaison-re.com/ar/projects/mayan')
  })

  it('does not mistake a path that merely starts with "ar" for Arabic', () => {
    expect(rewriteOf('https://lamaison-re.com/areas')).toBe('/lamaison-re.com/en/areas')
  })

  it('serves robots, sitemap and llms.txt per site', () => {
    expect(rewriteOf('https://lamaison-re.com/llms.txt')).toBe('/lamaison-re.com/llms.txt')
  })

  it('pins the previewed tenant only while draft mode is on', () => {
    expect(rewriteOf('http://localhost:3001/', { cookie: 'preview-tenant=7' })).toBe('/localhost/en')
    expect(rewriteOf('http://localhost:3001/', { cookie: '__prerender_bypass=x; preview-tenant=7' })).toBe('/id-7/en')
    expect(rewriteOf('http://localhost:3001/', { cookie: '__prerender_bypass=x; preview-tenant=7%20OR%201' })).toBe('/localhost/en')
  })
})
