import { NextRequest, NextResponse } from 'next/server'
import { lerDenuncia, lerProtocolo } from '@/lib/denuncia'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'
const CMS_TIMEOUT_MS = 15_000

async function uploadAnexo(file: File): Promise<number> {
  const form = new FormData()
  form.append('file', file, file.name)
  form.append('_payload', JSON.stringify({ alt: 'Anexo da denúncia' }))
  const response = await fetch(`${API_URL}/api/media`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(CMS_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error('CMS attachment upload failed')

  const data = await response.json()
  const id = data?.doc?.id ?? data?.id
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error('CMS did not confirm attachment upload')
  }
  return id
}

export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null)
  if (!form) return NextResponse.json({ error: 'Envio inválido.' }, { status: 400 })

  const result = lerDenuncia(form)
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 })

  let anexo: number | undefined
  if (result.anexo) {
    try {
      anexo = await uploadAnexo(result.anexo)
    } catch {
      return NextResponse.json(
        { error: 'O anexo não pôde ser enviado. A denúncia ainda não foi registrada.' },
        { status: 502 },
      )
    }
  }

  try {
    const response = await fetch(`${API_URL}/api/denuncias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...result.payload, anexo }),
      signal: AbortSignal.timeout(CMS_TIMEOUT_MS),
    })
    if (!response.ok) {
      return NextResponse.json({ error: 'O serviço não pôde registrar a denúncia.' }, { status: 502 })
    }

    const data = await response.json()
    const protocolo = lerProtocolo(data?.doc?.protocolo ?? data?.protocolo)
    if (protocolo) return NextResponse.json({ protocolo })
  } catch {
    // The CMS may have recorded the report before a timeout or connection failure.
  }

  return NextResponse.json({
    error: 'O serviço não confirmou o protocolo. Consulte o sindicato antes de reenviar.',
  }, { status: 502 })
}
