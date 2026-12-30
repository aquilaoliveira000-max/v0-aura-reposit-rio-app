import { NextRequest, NextResponse } from 'next/server'
import { PLATAFORMAS, criarCookieSessao } from '@/lib/sessao'

export const dynamic = 'force-dynamic'

/**
 * Entrada vinda da plataforma de um cliente (botão "Carregar arquivo").
 * A plataforma manda um código de uso único e nós conferimos direto com ela, de servidor para servidor.
 */
export async function GET(req: NextRequest) {
  const de = req.nextUrl.searchParams.get('de') || ''
  const codigo = req.nextUrl.searchParams.get('codigo') || ''
  const plataforma = PLATAFORMAS.find((p) => p.usuario === de)
  if (!plataforma) return NextResponse.redirect(new URL('/', req.url))
  const ok =
    /^[\w-]{43}$/.test(codigo) &&
    (await fetch(`${plataforma.painel}/api/codigo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
      .then(async (r) => r.ok && (await r.json()).ok === true)
      .catch(() => false))
  if (!ok) return NextResponse.redirect(`${plataforma.painel}/?arquivos=tente`)
  const res = NextResponse.redirect(new URL('/files', req.url))
  res.headers.set('Set-Cookie', await criarCookieSessao(plataforma.usuario))
  res.headers.set('Cache-Control', 'no-store')
  return res
}
