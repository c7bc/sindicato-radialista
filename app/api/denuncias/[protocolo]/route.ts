import { NextRequest, NextResponse } from 'next/server'
import { lerAndamento, lerProtocolo } from '@/lib/denuncia'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
const headers = { 'Cache-Control': 'no-store' }

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ protocolo: string }> },
) {
  const { protocolo } = await params
  const id = lerProtocolo(protocolo)
  if (!id) return NextResponse.json({ error: 'Protocolo inválido.' }, { status: 400, headers })

  const query = new URLSearchParams({
    'where[protocolo][equals]': id,
    limit: '1',
    depth: '0',
    'select[protocolo]': 'true',
    'select[status]': 'true',
    'select[createdAt]': 'true',
    'select[updatedAt]': 'true',
  })
  try {
    const response = await fetch(`${API_URL}/api/denuncias?${query}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    })
    if (response.ok) {
      const data = await response.json()
      if (Array.isArray(data?.docs) && data.docs.length === 0) {
        return NextResponse.json({ error: 'Protocolo não encontrado.' }, { status: 404, headers })
      }
      const andamento = lerAndamento(data?.docs?.[0])
      if (andamento?.protocolo === id) return NextResponse.json(andamento, { headers })
    }
  } catch {
    // Keep CMS details and report data out of the response and logs.
  }
  return NextResponse.json(
    { error: 'A consulta de denúncias está indisponível no momento.' },
    { status: 503, headers },
  )
}
