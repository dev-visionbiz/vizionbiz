import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { processoAberturaRepo, processoAlteracaoRepo, avisoRepo } from '@/data/repositories/guiasProvider'
import { clientRepo, pessoaRepo, empresaPessoaRepo as empPessoaRepo, clienteEnderecoRepo as enderecoRepo, logAtividadeRepo } from '@/data/repositories/clientesProvider'
import { tenantRepo } from '@/data/repositories/coreProvider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { AlertCircle, CheckCircle2, Info, Loader2, Send } from 'lucide-react'
import type {
  Client, Pessoa, ClienteEndereco, Tenant, Aviso, LogAtividadeCliente,
} from '@/domain/types'
import {
  CAMPOS_CONFIG, SECAO_LABELS, camposPorSecao,
  preencherFormulario, extrairDeltas, calcularProgresso,
  type SecaoFormulario,
} from '@/lib/formularioAbertura'
import { v4 as uuidv4 } from 'uuid'

type Estado = 'carregando' | 'nao_encontrado' | 'ja_transmitido' | 'formulario' | 'sucesso' | 'erro_salvar'
type TipoProcesso = 'abertura' | 'alteracao'

export default function FormularioAbertura() {
  const { token } = useParams<{ token: string }>()

  const [estado, setEstado] = useState<Estado>('carregando')
  const [tipoProcesso, setTipoProcesso] = useState<TipoProcesso>('abertura')
  const [processoId, setProcessoId] = useState<string>('')
  const [campos, setCampos] = useState<string[]>([])
  const [client, setClient] = useState<Client | null>(null)
  const [socio, setSocio] = useState<Pessoa | null>(null)
  const [endereco, setEndereco] = useState<ClienteEndereco | null>(null)
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [valores, setValores] = useState<Record<string, string>>({})
  const [salvando, setSalvando] = useState(false)
  const [revisaoNota, setRevisaoNota] = useState<string | undefined>()
  const [erroMsg, setErroMsg] = useState<string>('')

  useEffect(() => {
    if (!token) { setEstado('nao_encontrado'); return }

    async function carregar() {
      // Check abertura first, then alteracao
      let proc = await processoAberturaRepo.findByToken(token!)
      let tipo: TipoProcesso = 'abertura'

      if (!proc) {
        const altProc = await processoAlteracaoRepo.findByToken(token!)
        if (altProc) {
          proc = altProc as unknown as typeof proc
          tipo = 'alteracao'
        }
      }

      if (!proc) { setEstado('nao_encontrado'); return }
      if (proc.formulario_status === 'preenchido') { setEstado('ja_transmitido'); return }

      const cl = await clientRepo.findById(proc.client_id)
      if (!cl) { setEstado('nao_encontrado'); return }

      const camposlista = proc.formulario_campos ?? []

      let pessoaPrincipal: Pessoa | null = null
      if (camposlista.some((k) => k.startsWith('socio.'))) {
        const vinculos = await empPessoaRepo.findByEmpresa(cl.tenant_id, cl.id)
        const principal = vinculos.find((v) => v.principal) ?? vinculos[0]
        if (principal) {
          pessoaPrincipal = await pessoaRepo.findById(principal.pessoa_id)
        }
      }

      let enderecoPrincipal: ClienteEndereco | null = null
      if (camposlista.some((k) => k.startsWith('endereco.'))) {
        const enderecos = await enderecoRepo.findByCliente(cl.tenant_id, cl.id)
        enderecoPrincipal = enderecos.find((e) => e.tipo === 'fiscal' && e.principal)
          ?? enderecos.find((e) => e.tipo === 'fiscal')
          ?? enderecos[0]
          ?? null
      }

      const t = await tenantRepo.findById(cl.tenant_id)
      const preenchidos = preencherFormulario(camposlista, cl, pessoaPrincipal, enderecoPrincipal)

      setRevisaoNota(proc.formulario_revisao_nota)
      setTipoProcesso(tipo)
      setProcessoId(proc.id)
      setCampos(camposlista)
      setClient(cl)
      setSocio(pessoaPrincipal)
      setEndereco(enderecoPrincipal)
      setTenant(t)
      setValores(preenchidos)
      setEstado('formulario')
    }

    carregar()
  }, [token])

  const porSecao = camposPorSecao(campos)
  const { preenchidos, total } = calcularProgresso(valores, campos)
  const pct = total > 0 ? Math.round((preenchidos / total) * 100) : 0

  const set = (key: string, value: string) => {
    setValores((v) => ({ ...v, [key]: value }))
  }

  async function persistirDados() {
    if (!processoId || !client) return {}
    const { clientDelta, socioDelta, enderecoDelta } = extrairDeltas(valores, campos)
    let novaSocio: Pessoa | undefined
    let novoEndereco: ClienteEndereco | undefined

    if (Object.keys(clientDelta).length > 0) {
      await clientRepo.update(client.id, clientDelta)
    }

    const temCamposSocio = campos.some((k) => k.startsWith('socio.'))
    if (temCamposSocio && Object.keys(socioDelta).length > 0) {
      if (socio) {
        await pessoaRepo.update(socio.id, socioDelta)
      } else {
        novaSocio = {
          id: uuidv4(), tenant_id: client.tenant_id, tipo: 'fisica',
          nome: socioDelta.nome ?? 'Sócio', ...socioDelta,
        }
        await pessoaRepo.create(novaSocio)
        await empPessoaRepo.create({
          id: uuidv4(), tenant_id: client.tenant_id, empresa_id: client.id,
          pessoa_id: novaSocio.id, papel: 'socio', principal: true,
        })
      }
    }

    const temCamposEndereco = campos.some((k) => k.startsWith('endereco.'))
    if (temCamposEndereco && Object.keys(enderecoDelta).length > 0) {
      if (endereco) {
        await enderecoRepo.update(endereco.id, enderecoDelta)
      } else {
        novoEndereco = {
          id: uuidv4(), tenant_id: client.tenant_id, cliente_id: client.id,
          tipo: 'fiscal', principal: true,
          cep: enderecoDelta.cep ?? '', logradouro: enderecoDelta.logradouro ?? '',
          numero: enderecoDelta.numero ?? '', complemento: enderecoDelta.complemento,
          bairro: enderecoDelta.bairro ?? '', cidade: enderecoDelta.cidade ?? '',
          estado: enderecoDelta.estado ?? '', ...enderecoDelta,
        }
        await enderecoRepo.create(novoEndereco)
      }
    }

    return { novaSocio, novoEndereco }
  }

  const handleSalvar = async () => {
    if (!processoId || !client) return
    setSalvando(true)
    try {
      const { novaSocio, novoEndereco } = await persistirDados()
      if (novaSocio) setSocio(novaSocio)
      if (novoEndereco) setEndereco(novoEndereco)

      const agora = new Date().toISOString()
      const delta = {
        formulario_status: 'enviado' as const,
        formulario_preenchido_em: agora,
        atualizado_em: agora,
      }
      if (tipoProcesso === 'abertura') {
        await processoAberturaRepo.update(processoId, delta)
      } else {
        await processoAlteracaoRepo.update(processoId, delta)
      }

      // Mostra sucesso antes de criar aviso/log (não bloqueia o fluxo do cliente)
      setEstado('sucesso')

      // Cria aviso e log em segundo plano (erros aqui não afetam o cliente)
      const descricaoTipo = tipoProcesso === 'abertura'
        ? 'abertura de empresa'
        : 'alteração cadastral'

      const aviso: Aviso = {
        id: uuidv4(),
        tenant_id: client.tenant_id,
        client_id: client.id,
        referencia_tipo: tipoProcesso === 'abertura' ? 'processo_abertura' : 'processo_alteracao',
        referencia_id: processoId,
        tipo: 'formulario_preenchido',
        titulo: `${client.razao_social} preencheu o formulário`,
        descricao: `Formulário de ${descricaoTipo} preenchido pelo cliente. Revise e confirme os dados.`,
        criado_em: agora,
      }
      avisoRepo.create(aviso).catch((e) => console.warn('[aviso]', e))

      const logEntry: LogAtividadeCliente = {
        id: uuidv4(),
        tenant_id: client.tenant_id,
        client_id: client.id,
        acao: 'abertura_formulario_preenchido',
        descricao: `Formulário de ${descricaoTipo} preenchido pelo cliente`,
        usuario_id: 'cliente',
        usuario_nome: client.razao_social,
        em: agora,
        referencia_id: processoId,
      }
      logAtividadeRepo.create(logEntry).catch((e) => console.warn('[log]', e))

    } catch (err) {
      console.error('[handleSalvar]', err)
      const msg = err instanceof Error ? err.message : String(err)
      setErroMsg(msg)
      setEstado('erro_salvar')
    } finally {
      setSalvando(false)
    }
  }

  // ── Renders ────────────────────────────────────────────────────────────────

  if (estado === 'carregando') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (estado === 'nao_encontrado') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <p className="text-lg font-semibold">Link inválido ou expirado</p>
          <p className="text-sm text-muted-foreground">Entre em contato com o escritório contábil.</p>
        </div>
      </div>
    )
  }

  if (estado === 'ja_transmitido') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
          <p className="text-lg font-semibold">Dados confirmados pelo escritório</p>
          <p className="text-sm text-muted-foreground">
            O escritório já conferiu e confirmou suas informações.
          </p>
          <p className="text-xs text-muted-foreground">
            Se precisar fazer alguma correção, entre em contato diretamente com o escritório.
          </p>
        </div>
      </div>
    )
  }

  if (estado === 'sucesso') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <CheckCircle2 className="h-14 w-14 text-green-500 mx-auto" />
          <h1 className="text-xl font-bold">Dados salvos!</h1>
          <p className="text-sm text-muted-foreground">
            {tenant
              ? <>Suas informações foram enviadas ao escritório <strong>{tenant.nome}</strong>.</>
              : 'Suas informações foram salvas com sucesso.'}
          </p>
          <p className="text-xs text-muted-foreground">
            Você pode voltar a este link a qualquer momento para revisar ou complementar os dados.
          </p>
          <Button variant="outline" size="sm" onClick={() => setEstado('formulario')}>
            Editar novamente
          </Button>
        </div>
      </div>
    )
  }

  if (estado === 'erro_salvar') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-md">
          <AlertCircle className="h-14 w-14 text-destructive mx-auto" />
          <h1 className="text-xl font-bold">Erro ao salvar</h1>
          <p className="text-sm text-muted-foreground">
            Não foi possível enviar os dados.
          </p>
          {erroMsg && (
            <pre className="text-left text-xs bg-muted rounded p-3 overflow-auto max-h-40 text-destructive">
              {erroMsg}
            </pre>
          )}
          <Button variant="outline" size="sm" onClick={() => setEstado('formulario')}>
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  const tituloForm = tipoProcesso === 'abertura'
    ? 'Cadastro para Abertura de Empresa'
    : 'Atualização de Cadastro'
  const subtituloForm = tipoProcesso === 'abertura'
    ? 'Preencha os campos abaixo para darmos andamento ao seu processo.'
    : 'Confirme e complete as informações que precisam ser atualizadas.'

  const secoes = (['empresa', 'socio', 'endereco'] as SecaoFormulario[]).filter(
    (s) => porSecao[s].length > 0
  )

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <div className="bg-background border-b px-4 py-4">
        <div className="max-w-xl mx-auto">
          {tenant && (
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">{tenant.nome}</p>
          )}
          <h1 className="text-lg font-bold">{tituloForm}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {client?.razao_social && (
              <span>Empresa: <strong>{client.razao_social}</strong> · </span>
            )}
            {subtituloForm}
          </p>
        </div>
      </div>

      {/* Barra de progresso */}
      <div className="bg-background border-b px-4 py-2">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
            <span>{preenchidos} de {total} campo(s) preenchido(s)</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 rounded-full"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Formulário */}
      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        {revisaoNota && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-1">
            <p className="text-sm font-semibold text-amber-800">Nota do escritório</p>
            <p className="text-sm text-amber-700">{revisaoNota}</p>
          </div>
        )}
        {secoes.map((secao) => (
          <div key={secao} className="bg-background rounded-xl border p-5 space-y-4">
            <h2 className="font-semibold text-base">{SECAO_LABELS[secao]}</h2>
            {porSecao[secao].map((campo) => {
              const val = valores[campo.key] ?? ''
              const jaPreenchido = val !== ''
              return (
                <div key={campo.key} className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={campo.key} className="text-sm">
                      {campo.label}
                      {campo.obrigatorio && <span className="text-destructive ml-0.5">*</span>}
                    </Label>
                    {jaPreenchido && (
                      <Badge className="bg-green-100 text-green-700 border-transparent text-xs py-0 h-4">
                        preenchido
                      </Badge>
                    )}
                  </div>

                  {campo.tipo === 'select' ? (
                    <Select value={val || '__none__'} onValueChange={(v) => set(campo.key, v === '__none__' ? '' : v)}>
                      <SelectTrigger id={campo.key}>
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Selecionar...</SelectItem>
                        {campo.opcoes?.map((o) => (
                          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={campo.key}
                      type={campo.tipo === 'date' ? 'date' : campo.tipo === 'email' ? 'email' : 'text'}
                      value={val}
                      onChange={(e) => set(campo.key, e.target.value)}
                      placeholder={
                        campo.tipo === 'cpf' ? '000.000.000-00' :
                        campo.tipo === 'cep' ? '00000-000' :
                        campo.tipo === 'tel' ? '(11) 99999-0000' :
                        undefined
                      }
                      className={jaPreenchido ? 'bg-green-50/50' : ''}
                    />
                  )}

                  {campo.dica && (
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {campo.dica}
                    </p>
                  )}

                  {campo.key === 'endereco.codigo_imobiliario' && (
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 space-y-1.5 mt-1">
                      <div className="flex items-center gap-1.5 text-blue-800 font-medium text-xs">
                        <Info className="h-3.5 w-3.5 shrink-0" />
                        Como obter a 2ª via do carnê do IPTU
                      </div>
                      <ul className="text-xs text-blue-700 space-y-1 pl-5 list-disc">
                        <li>Acesse o site da Prefeitura da sua cidade e procure pelo portal de serviços imobiliários ou IPTU online.</li>
                        <li>Em muitas cidades basta informar o CPF/CNPJ do proprietário ou o endereço do imóvel para emitir a 2ª via.</li>
                        <li>Se não encontrar online, dirija-se pessoalmente ao setor de tributos da Prefeitura levando um documento de identidade e comprovante do imóvel.</li>
                        <li>O código imobiliário também pode constar em escrituras, contratos de locação ou declarações do IPTU anteriores.</li>
                      </ul>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ))}

        {/* Botão */}
        <div className="pb-8 space-y-3">
          <Button className="w-full" size="lg" onClick={handleSalvar} disabled={salvando}>
            {salvando
              ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Salvando...</>
              : <><Send className="h-4 w-4 mr-2" /> Salvar e enviar ao escritório</>
            }
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Você pode voltar a este link a qualquer momento para revisar ou complementar os dados.
          </p>
        </div>
      </div>
    </div>
  )
}
