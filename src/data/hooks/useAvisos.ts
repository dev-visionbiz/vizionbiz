import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { avisoRepo } from '@/data/repositories/guiasProvider'
import type { Aviso } from '@/domain/types'

export function useAvisosNaoLidos(tenantId: string) {
  const qc = useQueryClient()

  // Detecta mudança no localStorage de outra aba e força refetch imediato
  useEffect(() => {
    if (!tenantId) return
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'vb_avisos') {
        qc.invalidateQueries({ queryKey: ['avisos-nao-lidos', tenantId] })
        qc.invalidateQueries({ queryKey: ['avisos-nao-lidos-ref'] })
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [qc, tenantId])

  return useQuery({
    queryKey: ['avisos-nao-lidos', tenantId],
    queryFn: () => avisoRepo.findNaoLidos(tenantId),
    enabled: !!tenantId,
    staleTime: 0,
    refetchInterval: 10_000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  })
}

export function useAvisosNaoLidosPorReferencia(tenantId: string, referenciaId: string) {
  const qc = useQueryClient()

  useEffect(() => {
    if (!tenantId) return
    const invalidate = () => {
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos-ref', tenantId, referenciaId] })
    }
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'vb_avisos') invalidate()
    }
    const handleVisible = () => {
      if (document.visibilityState === 'visible') invalidate()
    }
    window.addEventListener('storage', handleStorage)
    document.addEventListener('visibilitychange', handleVisible)
    return () => {
      window.removeEventListener('storage', handleStorage)
      document.removeEventListener('visibilitychange', handleVisible)
    }
  }, [qc, tenantId, referenciaId])

  return useQuery({
    queryKey: ['avisos-nao-lidos-ref', tenantId, referenciaId],
    queryFn: async () => {
      const all = await avisoRepo.findNaoLidos(tenantId)
      return all.filter((a) => a.referencia_id === referenciaId)
    },
    enabled: !!tenantId && !!referenciaId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}

export function useCriarAviso() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (aviso: Aviso) => avisoRepo.create(aviso),
    onSuccess: (aviso) => {
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos', aviso.tenant_id] })
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos-ref', aviso.tenant_id, aviso.referencia_id] })
    },
  })
}

export function useMarcarAvisoLido() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await avisoRepo.marcarLido(id)
      return id
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos'] })
    },
  })
}

export function useMarcarAvisosLidosPorReferencia() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ tenantId, referenciaId }: { tenantId: string; referenciaId: string }) =>
      avisoRepo.marcarTodosLidosPorReferencia(tenantId, referenciaId),
    onSuccess: (_, { tenantId, referenciaId }) => {
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos', tenantId] })
      qc.invalidateQueries({ queryKey: ['avisos-nao-lidos-ref', tenantId, referenciaId] })
    },
  })
}
