import type { DenunciaCategoria, DenunciaStatus } from '@/types/payload'

export const categorias = [
  { id: 'assedio-moral', label: 'Assédio moral' },
  { id: 'assedio-sexual', label: 'Assédio sexual' },
  { id: 'discriminacao', label: 'Discriminação' },
  { id: 'irregularidade-trabalhista', label: 'Irregularidade trabalhista' },
  { id: 'outra', label: 'Outra' },
] as const satisfies ReadonlyArray<{ id: DenunciaCategoria; label: string }>

const MAX_ANEXO_BYTES = 10 * 1024 * 1024
const statuses: ReadonlySet<string> = new Set<DenunciaStatus>([
  'recebida', 'em-analise', 'encaminhada', 'resolvida', 'arquivada',
])

export function validarAnexo(file: File): string | null {
  if (file.size > MAX_ANEXO_BYTES) return 'O anexo deve ter até 10 MB.'
  if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
    return 'Selecione uma imagem ou documento PDF.'
  }
  return null
}

export function lerProtocolo(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const protocolo = value.trim().toUpperCase()
  return /^DEN-\d{4}-\d{4,}$/.test(protocolo) && protocolo.length <= 24 ? protocolo : undefined
}

export function lerAndamento(value: unknown) {
  if (!value || typeof value !== 'object') return undefined
  const { protocolo, status, createdAt, updatedAt } = value as Record<string, unknown>
  const id = lerProtocolo(protocolo)
  if (
    !id || typeof status !== 'string' || !statuses.has(status)
    || typeof createdAt !== 'string' || !Number.isFinite(Date.parse(createdAt))
    || typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))
  ) {
    return undefined
  }
  return { protocolo: id, status: status as DenunciaStatus, createdAt, updatedAt }
}

export function lerDenuncia(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key)
    return typeof value === 'string' ? value.trim() : ''
  }

  const categoria = categorias.find(({ id }) => id === text('categoria'))?.id
  const descricao = text('descricao')
  const site = Number(text('site'))
  if (!categoria || !descricao || !Number.isSafeInteger(site) || site <= 0) {
    return { error: 'Confira o tipo e a descrição da denúncia.' } as const
  }
  if (form.get('termosAceitos') !== 'true') {
    return { error: 'Confirme a declaração antes de enviar.' } as const
  }

  const anonimo = form.get('anonimo') !== 'false'
  const nome = anonimo ? '' : text('nome')
  const email = anonimo ? '' : text('email')
  if (!anonimo && (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { error: 'Informe o nome e um e-mail válido.' } as const
  }

  const telefone = anonimo ? '' : text('telefone')
  const empresa = text('empresa')
  const entry = form.get('anexo')
  const anexo = entry instanceof File && entry.size > 0 ? entry : undefined
  const error = anexo ? validarAnexo(anexo) : null
  if (error) return { error } as const

  return {
    payload: {
      categoria, descricao, anonimo, site,
      ...(nome && { nome }),
      ...(email && { email }),
      ...(telefone && { telefone }),
      ...(empresa && { empresa }),
    },
    anexo,
  } as const
}
