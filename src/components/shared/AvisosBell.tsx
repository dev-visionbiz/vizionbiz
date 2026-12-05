import { useState, useEffect, useCallback } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { avisoRepo } from '@/data/repositories/guiasProvider'
import { useAuth } from '@/auth/AuthProvider'
import { useNavigate } from 'react-router-dom'
import type { Aviso } from '@/domain/types'

function formatRelativo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'agora'
  if (mins < 60) return `há ${mins} min`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `há ${hrs}h`
  const days = Math.floor(hrs / 24)
  return `há ${days}d`
}

export function AvisosBell() {
  const { currentUser, currentTenant } = useAuth()
  const navigate = useNavigate()
  const [avisos, setAvisos] = useState<Aviso[]>([])

  const tenantId = currentTenant?.id

  const fetchAvisos = useCallback(async () => {
    if (!tenantId) return
    try {
      const data = await avisoRepo.findNaoLidos(tenantId)
      setAvisos(data)
    } catch {
      // silently ignore
    }
  }, [tenantId])

  useEffect(() => {
    fetchAvisos()

    // Polling a cada 8 segundos
    const interval = setInterval(fetchAvisos, 8_000)

    // Detecta mudança em outra aba (storage event só dispara em outras abas)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'vb_avisos') fetchAvisos()
    }

    // Recarrega ao ganhar foco ou visibilidade (aba ativa novamente)
    const handleVisible = () => {
      if (document.visibilityState === 'visible') fetchAvisos()
    }

    window.addEventListener('storage', handleStorage)
    document.addEventListener('visibilitychange', handleVisible)

    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', handleStorage)
      document.removeEventListener('visibilitychange', handleVisible)
    }
  }, [fetchAvisos])

  if (currentUser?.papel === 'cliente') return null

  const handleClickAviso = async (aviso: Aviso) => {
    await avisoRepo.marcarLido(aviso.id)
    setAvisos((prev) => prev.filter((a) => a.id !== aviso.id))
    navigate(`/escritorio/clientes/${aviso.client_id}`)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Avisos">
          <Bell className="h-5 w-5" />
          {avisos.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center leading-none">
              {avisos.length > 9 ? '9+' : avisos.length}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Avisos</span>
          {avisos.length > 0 && (
            <span className="text-xs font-normal text-muted-foreground">{avisos.length} pendente(s)</span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {avisos.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Tudo em dia!
          </div>
        ) : (
          avisos.map((aviso) => (
            <DropdownMenuItem
              key={aviso.id}
              onClick={() => handleClickAviso(aviso)}
              className="flex flex-col items-start gap-0.5 py-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full gap-2">
                <span className="font-medium text-sm line-clamp-1">{aviso.titulo}</span>
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                  {formatRelativo(aviso.criado_em)}
                </span>
              </div>
              <span className="text-xs text-muted-foreground line-clamp-2">{aviso.descricao}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
