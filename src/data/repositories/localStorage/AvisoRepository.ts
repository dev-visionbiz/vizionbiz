import { BaseLocalStorageRepository } from './BaseLocalStorageRepository'
import type { Aviso } from '@/domain/types'

export class LocalAvisoRepository extends BaseLocalStorageRepository<Aviso> {
  constructor() {
    super('avisos')
  }

  async findByTenant(tenantId: string): Promise<Aviso[]> {
    return Promise.resolve(
      this.readAll()
        .filter((a) => a.tenant_id === tenantId)
        .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    )
  }

  async findNaoLidos(tenantId: string): Promise<Aviso[]> {
    return Promise.resolve(
      this.readAll()
        .filter((a) => a.tenant_id === tenantId && !a.lido_em)
        .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    )
  }

  async marcarLido(id: string): Promise<void> {
    await this.update(id, { lido_em: new Date().toISOString() } as Partial<Aviso>)
  }

  async marcarTodosLidosPorReferencia(tenantId: string, referenciaId: string): Promise<void> {
    const naoLidos = this.readAll().filter(
      (a) => a.tenant_id === tenantId && a.referencia_id === referenciaId && !a.lido_em
    )
    for (const aviso of naoLidos) {
      await this.update(aviso.id, { lido_em: new Date().toISOString() } as Partial<Aviso>)
    }
  }
}

export const avisoRepo = new LocalAvisoRepository()
