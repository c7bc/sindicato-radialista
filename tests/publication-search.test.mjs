import assert from 'node:assert/strict'
import test from 'node:test'
import {
  normalizePublicationSearch, PUBLICATION_QUERY_LIMIT, readPublicationQuery,
} from '../lib/publication-search.ts'

test('busca do cabeçalho aceita o primeiro termo e limita seu tamanho', () => {
  assert.equal(readPublicationQuery(['  ação ', 'ignorada']), 'ação')
  assert.equal(readPublicationQuery(undefined), '')
  assert.equal(readPublicationQuery('  '), '')
  assert.equal(readPublicationQuery('z'.repeat(300)).length, PUBLICATION_QUERY_LIMIT)
})

test('busca por título ignora acentos e maiúsculas em português', () => {
  const title = normalizePublicationSearch('Convenções e JORNADA em Belém')
  assert.ok(title.includes(normalizePublicationSearch('CONVENCOES')))
  assert.ok(title.includes(normalizePublicationSearch('belem')))
  assert.ok(!title.includes(normalizePublicationSearch('Brasília')))
})
