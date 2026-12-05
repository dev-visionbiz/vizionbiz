import { supabase } from '@/lib/supabase'
import type { Aviso } from '@/domain/types'

export class SupabaseAvisoRepository {
  async create(aviso: Aviso): Promise<Aviso> {
    const { data, error } = await supabase.from('avisos').insert(aviso).select().single()
    if (error) throw error
    return data
  }

  async findByTenant(tenantId: string): Promise<Aviso[]> {
    const { data, error } = await supabase
      .from('avisos')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('criado_em', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  async findNaoLidos(tenantId: string): Promise<Aviso[]> {
    const { data, error } = await supabase
      .from('avisos')
      .select('*')
      .eq('tenant_id', tenantId)
      .is('lido_em', null)
      .order('criado_em', { ascending: false })
    if (error) throw error
    return data ?? []
  }

  async marcarLido(id: string): Promise<void> {
    const { error } = await supabase
      .from('avisos')
      .update({ lido_em: new Date().toISOString() })
      .eq('id', id)
    if (error) throw error
  }

  async marcarTodosLidosPorReferencia(tenantId: string, referenciaId: string): Promise<void> {
    const { error } = await supabase
      .from('avisos')
      .update({ lido_em: new Date().toISOString() })
      .eq('tenant_id', tenantId)
      .eq('referencia_id', referenciaId)
      .is('lido_em', null)
    if (error) throw error
  }
}
