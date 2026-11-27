export const PUBLICATION_QUERY_LIMIT = 120

export function readPublicationQuery(value: string | string[] | undefined): string {
  const query = Array.isArray(value) ? value[0] : value
  return (query ?? '').trim().slice(0, PUBLICATION_QUERY_LIMIT)
}

export function normalizePublicationSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}+/gu, '').toLocaleLowerCase('pt-BR')
}
