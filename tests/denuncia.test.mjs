import assert from 'node:assert/strict'
import test from 'node:test'
import { lerAndamento, lerDenuncia, lerProtocolo, validarAnexo } from '../lib/denuncia.ts'

function denuncia(fields = {}) {
  const form = new FormData()
  for (const [key, value] of Object.entries({
    categoria: 'assedio-moral',
    descricao: '  Relato sintético para teste.  ',
    site: '1',
    termosAceitos: 'true',
    ...fields,
  })) form.set(key, value)
  return form
}

test('denúncia anônima descarta dados de identificação', () => {
  const result = lerDenuncia(denuncia({
    nome: 'Pessoa de teste', email: 'pessoa@example.test', telefone: '123456789',
  }))
  assert.deepEqual(result.payload, {
    categoria: 'assedio-moral', descricao: 'Relato sintético para teste.', site: 1, anonimo: true,
  })
})

test('denúncia identificada exige nome e e-mail válido', () => {
  assert.ok(lerDenuncia(denuncia({ anonimo: 'false', email: 'inválido' })).error)
  const { payload } = lerDenuncia(denuncia({
    anonimo: 'false', nome: 'Pessoa de teste', email: 'pessoa@example.test',
  }))
  assert.equal(payload.anonimo, false)
  assert.equal(payload.nome, 'Pessoa de teste')
  assert.equal(payload.email, 'pessoa@example.test')
})

test('rejeita categoria desconhecida, site inválido e envio sem declaração', () => {
  assert.ok(lerDenuncia(denuncia({ categoria: 'desconhecida' })).error)
  assert.ok(lerDenuncia(denuncia({ site: '0' })).error)
  assert.ok(lerDenuncia(denuncia({ termosAceitos: 'false' })).error)
})

test('aceita PDF dentro do tamanho e rejeita anexos inválidos', () => {
  const pdf = new File(['exemplo'], 'exemplo.pdf', { type: 'application/pdf' })
  assert.equal(validarAnexo(pdf), null)
  const text = new File(['exemplo'], 'exemplo.txt', { type: 'text/plain' })
  assert.ok(lerDenuncia(denuncia({ anexo: text })).error)
  const large = new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'exemplo.png', { type: 'image/png' })
  assert.ok(validarAnexo(large))
})

test('normaliza protocolos e devolve os campos públicos de andamento', () => {
  assert.equal(lerProtocolo(' den-2026-12345 '), 'DEN-2026-12345')
  assert.equal(lerProtocolo('2026-123'), undefined)
  const andamento = {
    protocolo: 'DEN-2026-0001', status: 'recebida',
    createdAt: '2026-11-27T00:00:00Z', updatedAt: '2026-11-27T00:00:00Z',
  }
  assert.deepEqual(lerAndamento({ ...andamento, email: 'pessoa@example.test' }), andamento)
  assert.equal(lerAndamento({ ...andamento, status: 'desconhecido' }), undefined)
  assert.equal(lerAndamento({ ...andamento, createdAt: 'inválido' }), undefined)
})
