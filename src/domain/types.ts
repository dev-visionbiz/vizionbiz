export type UserRole = 'escritorio_admin' | 'escritorio_colaborador' | 'cliente' | 'visionbiz_admin'
export type TenantStatus = 'ativo' | 'inativo' | 'suspenso' | 'trial'
export type TenantPlano = 'starter' | 'pro' | 'enterprise'
export type ContrataNatureza = 'principal' | 'avulso' | 'gestao_provisoria' | 'emissao'
export type PortalSecao = 'inicio' | 'cadastro' | 'documentos' | 'financeiro' | 'guias' | 'solicitacoes' | 'pesquisas' | 'apps' | 'certificados'
export type ModuloEscritorio = 'clientes' | 'grupos' | 'documentos' | 'financeiro' | 'tarefas' | 'obrigacoes'
export type SubModuloTarefas = 'ocorrencias' | 'rotinas'
export type PapelPortalCliente = 'responsavel' | 'membro'
export type InvoiceStatus = 'aberta' | 'vencida' | 'paga' | 'cancelada' | 'renegociada'
export type InvoiceOrigin = 'contrato' | 'avulsa' | 'renegociacao'
export type FolderType = 'fiscal' | 'dp' | 'contabil' | 'societario' | 'outros'
export type PaymentMethod = 'pix' | 'boleto' | 'cartao'
export type AccessMode = 'informativo' | 'parcial' | 'total'
export type CorrectionIndex = 'ipca' | 'nenhum'
export type ChargeType = 'fixo' | 'pct' | 'nenhum'
export type ContractStatus = 'rascunho' | 'ativo' | 'suspenso' | 'encerrado'
export type TipoCobrancaServico = 'mensal' | 'avulso'
export type ContratoItemOrigem = 'plano' | 'servico' | 'manual'
export type ClientStatus = 'ativo' | 'inativo' | 'em_abertura'
export type RenegotiationStatus = 'pendente' | 'aceita' | 'cancelada'
export type DocumentEventType = 'upload' | 'download' | 'view' | 'share'
export type TipoPessoa = 'fisica' | 'juridica'
export type PapelPessoa = 'socio' | 'administrador' | 'procurador' | 'contato_financeiro' | 'contato_principal'
export type TipoGrupo = 'grupo_economico' | 'carteira' | 'segmento' | 'tag'
export type ModuloSlug = 'contabil' | 'limpeza' | (string & {})

export interface Vocabulario {
  empresa: string
  cliente: string
  colaborador: string
  servico: string
  obrigacao: string
}

export interface Tenant {
  id: string
  nome: string
  razao_social?: string
  cnpj: string
  cor_primaria: string
  logo_url: string | null
  dominio: string
  email?: string
  telefone?: string
  crc?: string
  responsavel?: string
  endereco_logradouro?: string
  endereco_numero?: string
  endereco_complemento?: string
  endereco_bairro?: string
  endereco_cidade?: string
  endereco_estado?: string
  endereco_cep?: string
  contador_nome?: string
  contador_crc?: string
  contador_cpf?: string
  contador_email?: string
  contador_telefone?: string
  modulos?: ModuloSlug[]
  submodulos_tarefas?: SubModuloTarefas[]
  vocabulario?: Partial<Vocabulario>
  template_whatsapp_guia?: string
  template_whatsapp_documento?: string
  chave_pix?: string
  instrucoes_pagamento?: string
  status?: TenantStatus
  plano?: TenantPlano
  data_cadastro?: string
  data_expiracao?: string
}

export interface ClienteAcesso {
  client_id: string
  papel_portal: PapelPortalCliente
  secoes_portal?: PortalSecao[]
}

export interface User {
  id: string
  tenant_id: string
  nome: string
  email: string
  papel: UserRole
  client_id?: string           // empresa ativa na sessão — gerenciada pelo AuthProvider
  clientes?: ClienteAcesso[]   // lista de acessos (quando acessa mais de uma empresa)
  ativo: boolean
  senha_hash?: string
  // escritorio_colaborador: módulos liberados (undefined = todos)
  modulos?: ModuloEscritorio[]
  // cliente: campos legados (usados quando clientes[] não existe)
  papel_portal?: PapelPortalCliente
  secoes_portal?: PortalSecao[]
}

export interface Pessoa {
  id: string
  tenant_id: string
  tipo: TipoPessoa
  nome: string
  fantasia?: string
  cpf?: string
  cnpj?: string
  rg?: string
  data_nascimento?: string
  email?: string
  telefone?: string
}

export interface EmpresaPessoa {
  id: string
  tenant_id: string
  empresa_id: string
  pessoa_id: string
  papel: PapelPessoa
  principal: boolean
}

export interface Grupo {
  id: string
  tenant_id: string
  nome: string
  tipo: TipoGrupo
  cor?: string
  observacao?: string
}

export interface GrupoEmpresa {
  id: string
  tenant_id: string
  grupo_id: string
  empresa_id: string
}

export interface ClientVinculo {
  id: string
  tenant_id: string
  client_pj_id: string
  client_pf_id: string
  papel: PapelPessoa
  principal: boolean
}

export interface Carteira {
  id: string
  tenant_id: string
  nome: string
  descricao?: string
  cor?: string
}

export interface HistoricoStatusCliente {
  id: string
  tenant_id: string
  client_id: string
  status: ClientStatus
  motivo: string
  alterado_por: string
  data: string
}

export interface Client {
  id: string
  tenant_id: string
  tipo: TipoPessoa
  razao_social: string  // PJ: razão social | PF: nome completo
  cnpj?: string         // PJ
  cpf?: string          // PF
  fantasia?: string     // PJ: nome fantasia
  regime: string
  status: ClientStatus
  email?: string
  telefone?: string
  carteira_id?: string
  inscricao_estadual?: string
  inscricao_municipal?: string
  // PF — documentos pessoais
  rg?: string
  rg_orgao_expedidor?: string
  data_nascimento?: string   // ISO date: YYYY-MM-DD
  titulo_eleitor?: string
  doc_profissional_tipo?: string  // CRM, OAB, CREA, CRC…
  doc_profissional_numero?: string
  /** Template de descrição para cobrança bancária/boleto deste cliente — sobrepõe o padrão do escritório. Use [mes/ano] como variável. */
  descricao_cobranca_padrao?: string
}

export type TipoEndereco = 'fiscal' | 'correspondencia' | 'entrega' | 'cobranca' | 'outro'

export interface ClienteEndereco {
  id: string
  tenant_id: string
  cliente_id: string
  tipo: TipoEndereco
  descricao?: string
  cep: string
  logradouro: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  estado: string
  principal: boolean
  codigo_imobiliario?: string
}

export interface ClienteContato {
  id: string
  tenant_id: string
  cliente_id: string
  nome: string
  setor?: string
  cargo?: string
  telefone?: string
  email?: string
  principal: boolean
  obs?: string
}

export interface ClienteCnae {
  id: string
  tenant_id: string
  cliente_id: string
  codigo: string
  descricao: string
  principal: boolean
}

export interface Folder {
  id: string
  tenant_id: string
  client_id: string
  parent_id: string | null
  nome: string
  tipo_padrao: FolderType
  sistema?: boolean
}

export interface DocumentType {
  id: string
  tenant_id: string
  nome: string
  essencial: boolean
  tem_validade?: boolean
}

export type StorageProviderType = 'local' | 'supabase' | 'google_drive' | 'onedrive' | 'dropbox'
export type StorageStatus = 'ok' | 'arquivo_ausente'
export type StorageConnectionStatus = 'conectado' | 'reconectar' | 'desconectado'

export interface StorageConnection {
  id: string
  escritorio_id: string
  provider: StorageProviderType
  status: StorageConnectionStatus
  conta_email?: string
  root_folder_id?: string
  conectado_por: string
  conectado_em: string
  updated_at: string
}

export interface Document {
  id: string
  tenant_id: string
  client_id: string
  folder_id: string
  type_id: string
  nome: string
  competencia: string
  versao: number
  storage_key: string
  tamanho: number
  mime: string
  criado_por: string
  criado_em: string
  invoice_id?: string
  download_apos_pagamento?: boolean
  data_validade?: string
  // campos de provedor plugável (opcionais — retrocompatível com dados legados)
  provider?: StorageProviderType
  provider_file_id?: string
  storage_status?: StorageStatus
}

export interface DocumentEventRecord {
  id: string
  document_id: string
  user_id: string
  evento: DocumentEventType
  ip: string
  em: string
}

export interface ShareLink {
  id: string
  document_id: string
  token: string
  expira_em: string
  senha?: string
}

export interface Contract {
  id: string
  tenant_id: string
  client_id: string
  natureza?: ContrataNatureza
  valor_mensal: number
  dia_vencimento: number
  inicio: string
  fim?: string
  indice_reajuste: string
  status: ContractStatus
  apenas_reajuste_positivo?: boolean
  desconto_valor?: number
  data_encerramento?: string
  motivo_encerramento?: string
  observacao_encerramento?: string
  ultima_competencia_cobrada?: string
  criado_em?: string
  atualizado_em?: string
}

export interface Servico {
  id: string
  tenant_id: string
  nome: string
  descricao?: string
  valor_padrao: number
  tipo_cobranca_padrao: TipoCobrancaServico
  ativo: boolean
  // Solicitações
  fluxo_id?: string
  requer_aceite_padrao?: boolean
  formulario_template_id?: string
}

export interface PlanoItem {
  servico_id: string
  quantidade: number
}

export interface Plano {
  id: string
  tenant_id: string
  nome: string
  descricao?: string
  valor: number
  ativo: boolean
  itens: PlanoItem[]
}

export interface ContratoItem {
  id: string
  tenant_id: string
  contrato_id: string
  origem: ContratoItemOrigem
  origem_id?: string
  nome: string
  valor_unitario: number
  quantidade: number
}

export interface Invoice {
  id: string
  tenant_id: string
  client_id: string
  contract_id?: string
  competencia: string
  vencimento: string
  valor_original: number
  status: InvoiceStatus
  origem: InvoiceOrigin
  renegotiation_id?: string
  /** false = quitação obrigatória (taxas/encargos fixos); ausente ou true = aceita termo de renegociação */
  permite_renegociacao?: boolean
  /** Descrição para remessa bancária/boleto — máx. 250 chars. Gerado a partir dos serviços do contrato; editável no lote. */
  descricao_cobranca?: string
  // Futuro: itens_avulsos?: LancamentoItem[] — lançamentos mensais além dos itens fixos do contrato
}

export interface Payment {
  id: string
  invoice_id: string
  valor: number
  metodo: PaymentMethod
  pago_em: string
  gateway_ref: string
}

export interface BillingPolicy {
  id: string
  tenant_id: string
  multa_pct: number
  juros_mes_pct: number
  indice_correcao: CorrectionIndex
  carencia_dias: number
  encargo_renegociacao_tipo: ChargeType
  encargo_renegociacao_valor: number
  encargo_teto: number
  parcelas_max: number
  desconto_avista_encargos_pct: number
  modo_acesso: AccessMode
  multa_acima_2_aceite?: {
    aceito: boolean
    data: string
    user_id: string
  }
  /** Template de descrição para cobrança bancária/boleto — use [mes/ano] como variável. Aplica a todos os clientes sem override. */
  descricao_cobranca_padrao?: string
}

export interface Renegotiation {
  id: string
  tenant_id: string
  client_id: string
  invoice_ids: string[]
  saldo_principal: number
  multa: number
  juros: number
  correcao: number
  encargo: number
  total: number
  parcelas: number
  termo_hash: string
  aceite: {
    ip: string
    em: string
    user_id: string
  }
  status: RenegotiationStatus
}

// ==================== LANÇAMENTOS / SERVIÇOS REALIZADOS ====================

export type ServicoRealizadoStatus = 'pendente_cobranca' | 'incluido_fatura' | 'cancelado'

export interface ServicoRealizado {
  id: string
  tenant_id: string
  cliente_id: string
  servico_id?: string       // ref. ao catálogo (opcional)
  nome: string
  descricao?: string
  valor: number
  competencia: string       // YYYY-MM (mês de referência do serviço)
  data_execucao: string     // YYYY-MM-DD
  status: ServicoRealizadoStatus
  invoice_id?: string       // preenchido quando incluído em fatura
  criado_por: string
  criado_em: string
}

export interface ChargeCalculation {
  invoice_id: string
  valor_original: number
  dias_atraso: number
  dentro_carencia: boolean
  multa: number
  juros: number
  correcao: number
  total: number
  memoria: Array<{
    descricao: string
    base: number
    taxa: number
    dias: number
    valor: number
  }>
}

export interface RenegotiationSimulation {
  invoice_ids: string[]
  saldo_principal: number
  multa: number
  juros: number
  correcao: number
  encargo: number
  desconto_aplicado: number
  total: number
  parcelas: number
  valor_parcela: number
  memoria: ChargeCalculation[]
}

// --- Ficha Rápida ---

export type FichaCampoTipo =
  | 'texto' | 'cnpj' | 'cpf' | 'telefone' | 'email'
  | 'cep' | 'pis' | 'titulo_eleitor' | 'senha' | 'url'

export const FICHA_CAMPO_TIPOS_DUPLOS: FichaCampoTipo[] = [
  'cnpj', 'cpf', 'cep', 'pis', 'titulo_eleitor',
]

export interface FichaBloco {
  id: string
  tenant_id: string
  client_id: string
  titulo: string
  ordem: number
}

export interface FichaCampo {
  id: string
  tenant_id: string
  bloco_id: string
  rotulo: string
  valor: string
  tipo: FichaCampoTipo
  sensivel: boolean
  ordem: number
}

// --- Log de Atividades do Cliente ---

export type LogAtividadeAcao =
  | 'cadastro_criado'
  | 'dados_editados'
  | 'status_alterado'
  | 'fatura_criada'
  | 'fatura_baixada'
  | 'fatura_cancelada'
  | 'contrato_criado'
  | 'contrato_ativado'
  | 'contrato_suspenso'
  | 'contrato_encerrado'
  | 'documento_enviado'
  | 'ficha_rapida_alterada'
  | 'tarefa_concluida'
  | 'tarefa_atualizada'
  | 'vinculo_adicionado'
  | 'vinculo_removido'
  | 'demanda_criada'
  | 'demanda_concluida'
  | 'etapa_demanda_atualizada'
  | 'abertura_iniciada'
  | 'abertura_concluida'
  | 'abertura_cancelada'
  | 'guia_notificada'
  | 'guia_visualizacao_confirmada'
  | 'abertura_link_gerado'
  | 'abertura_link_compartilhado'
  | 'abertura_formulario_preenchido'
  | 'abertura_dados_confirmados'
  | 'abertura_formulario_reaberto'
  | 'abertura_detalhes_editados'
  | 'abertura_status_alterado'

export interface LogAtividadeCliente {
  id: string
  tenant_id: string
  client_id: string
  acao: LogAtividadeAcao
  descricao: string
  usuario_id: string
  usuario_nome: string
  em: string
  referencia_id?: string   // id da entidade relacionada (guia, fatura, etc.)
}

// --- Avisos ---

export type AvisoTipo = 'formulario_preenchido' | 'formulario_alterado'

export type AvisoReferenciaTipo = 'processo_abertura' | 'processo_alteracao'

export interface Aviso {
  id: string
  tenant_id: string
  client_id: string
  referencia_tipo: AvisoReferenciaTipo
  referencia_id: string
  tipo: AvisoTipo
  titulo: string
  descricao: string
  criado_em: string
  lido_em?: string
}

// --- Checklist ---

export interface ChecklistItemTemplate {
  id: string
  ordem: number
  nome: string
}

export interface ChecklistItemProgresso {
  id: string
  item_id?: string
  nome: string
  ordem: number
  concluido: boolean
  concluido_em?: string
  inicio_em?: string
  tempo_estimado_min?: number
  usar_timer?: boolean
  timer_pausado_em?: string
  tempo_pausado_acumulado_ms?: number
  origem: 'template' | 'custom'
}

// --- Módulo de Obrigações ---

export type Periodicidade = 'mensal' | 'trimestral' | 'anual'
export type TarefaStatus = 'pendente' | 'em_andamento' | 'concluida' | 'atrasada' | 'nao_se_aplica' | 'impedido'
export type CompetenciaStatus = 'aberta' | 'encerrada'

// --- Histórico de Tarefas ---

export type HistoricoTipoEvento =
  | 'criacao'
  | 'status_alterado'
  | 'responsavel_alterado'
  | 'impedimento_registrado'
  | 'impedimento_resolvido'
  | 'comentario'
  | 'checklist_completo'
  | 'inicio_item_checklist'
  | 'conclusao_item_checklist'
  | 'pausa_item_checklist'
  | 'retomada_item_checklist'
  | 'cancelamento_item_checklist'

export interface HistoricoTarefa {
  id: string
  tenant_id: string
  tarefa_tipo: 'tarefa'
  tarefa_id: string
  tipo: HistoricoTipoEvento
  autor_id?: string
  autor_nome?: string
  conteudo?: string
  meta?: {
    status_anterior?: TarefaStatus
    status_novo?: TarefaStatus
    responsavel_anterior_nome?: string
    responsavel_novo_nome?: string
    checklist_item_nome?: string
    tempo_decorrido_min?: number
  }
  criado_em: string
}

// --- Módulo Unificado de Tarefas ---

export type CategoriaDemanda = 'societario' | 'fiscal' | 'dp' | 'contabil' | 'outros'

export type OcorrenciaStatus = 'pendente' | 'em_andamento' | 'concluida' | 'cancelada'
export type OcorrenciaOrigem = 'manual' | 'fluxo' | 'rotina' | 'cliente'

export interface Fluxo {
  id: string
  tenant_id: string
  nome: string
  descricao?: string
  instrucoes?: string
  categoria: CategoriaDemanda
  prazo_dias_padrao: number
  valor_sugerido?: number
  ativo: boolean
}

export type OcorrenciaDocumentoTipo = 'entrada' | 'saida' | 'referencia'

export interface OcorrenciaDocumentoConfig {
  id: string
  label: string
  tipo: OcorrenciaDocumentoTipo
  obrigatorio: boolean
  pasta_padrao_id?: string
  tipo_documento_id?: string
}

export interface OcorrenciaDocumento {
  id: string
  tenant_id: string
  ocorrencia_id: string
  client_id: string
  tarefa_id?: string
  config_id?: string
  document_id?: string
  storage_key?: string
  nome: string
  tipo: OcorrenciaDocumentoTipo
  criado_em: string
  criado_por: string
}

export interface FluxoTarefa {
  id: string
  tenant_id: string
  fluxo_id: string
  ordem: number
  nome: string
  descricao?: string
  prazo_relativo_dias: number
  responsavel_padrao?: string
  checklist?: ChecklistItemTemplate[]
  documentos_config?: OcorrenciaDocumentoConfig[]
  formulario_template_id?: string
}

export interface Rotina {
  id: string
  tenant_id: string
  nome: string
  fluxo_id?: string
  periodicidade: Periodicidade
  regra_vencimento: string
  regime?: string
  ativo: boolean
  criado_em?: string
}

export interface RotinaCliente {
  id: string
  tenant_id: string
  rotina_id: string
  cliente_id: string
  ativo: boolean
  data_inicio?: string
  data_fim?: string
}

export interface Ciclo {
  id: string
  tenant_id: string
  rotina_id: string
  periodo: string
  data_vencimento: string
  status: CompetenciaStatus
}

export interface Ocorrencia {
  id: string
  tenant_id: string
  titulo: string
  descricao?: string
  cliente_id?: string
  origem: OcorrenciaOrigem
  fluxo_id?: string
  rotina_id?: string
  ciclo_id?: string
  lote_id?: string
  categoria?: CategoriaDemanda
  valor?: number
  data_solicitacao?: string
  data_prevista: string
  data_conclusao?: string
  status: OcorrenciaStatus
  responsavel_id?: string
  criado_por: string
  criado_em: string
  invoice_id?: string
}

export interface Tarefa {
  id: string
  tenant_id: string
  ocorrencia_id: string
  fluxo_tarefa_id?: string
  ordem: number
  nome: string
  descricao?: string
  data_prevista: string
  data_conclusao?: string
  status: TarefaStatus
  responsavel_id?: string
  observacoes?: string
  impedimento_descricao?: string
  impedimento_responsavel?: string
  impedimento_data?: string
  checklist_progresso?: ChecklistItemProgresso[]
  documentos_config?: OcorrenciaDocumentoConfig[]
  formulario_template_id?: string
  formulario_token?: string
  formulario_status?: FormularioColetaStatus
}

// ==================== GUIAS E RECOLHIMENTOS ====================

export type TipoGuia =
  | 'darf'
  | 'das'
  | 'dae'
  | 'darf_simples'
  | 'fgts'
  | 'gnre'
  | 'iss'
  | 'iptu'
  | 'boleto_prefeitura'
  | 'bombeiros'
  | 'vigilancia_sanitaria'
  | 'outro'

export type GuiaStatus =
  | 'aguardando_emissao'
  | 'emitida'
  | 'paga'
  | 'vencida'
  | 'cancelada'
  | 'em_retificacao'

export type GuiaOrigem = 'manual' | 'rotina' | 'api' | 'simples_nacional'

export type SegundaViaStatus = 'nao_solicitada' | 'solicitada' | 'disponivel' | 'enviada'

export interface GuiaRecolhimento {
  id: string
  tenant_id: string
  cliente_id: string
  tipo: TipoGuia
  descricao: string
  competencia: string        // YYYY-MM
  vencimento: string         // YYYY-MM-DD
  valor: number
  valor_multa?: number
  valor_juros?: number
  status: GuiaStatus
  origem: GuiaOrigem
  // Identificação da guia
  codigo_barras?: string
  linha_digitavel?: string
  pix_copia_cola?: string    // PIX copia e cola (EMV) — FGTS Digital e outros
  numero_documento?: string
  // Campos específicos DARF
  codigo_receita?: string
  periodo_apuracao?: string
  numero_referencia?: string
  // Pagamento
  pago_em?: string           // YYYY-MM-DD
  pago_por?: string          // user_id
  pago_valor?: number
  comprovante_storage_key?: string
  // Segunda via
  segunda_via_status: SegundaViaStatus
  segunda_via_solicitada_em?: string
  segunda_via_arquivo_key?: string
  // Reservado para APIs futuras (SERPRO, prefeituras, etc.)
  api_provider?: string
  api_external_id?: string
  api_dados?: Record<string, unknown>
  // Arquivo da guia (PDF original ou gerado)
  arquivo_key?: string
  // Importação em lote
  lote_id?: string
  lote_arquivo_sha256?: string
  lote_arquivo_original?: string
  // Rastreamento de notificação ao cliente
  notificado_em?: string           // ISO datetime da última notificação enviada
  notificado_via?: 'whatsapp' | 'email' | 'manual'
  cliente_visualizou_em?: string   // confirmação manual de que o cliente viu
  // Retificação solicitada pelo cliente
  retificacao_data_sugerida?: string   // YYYY-MM-DD data sugerida pelo cliente
  retificacao_solicitada_em?: string   // ISO datetime da solicitação
  // Notas
  observacoes?: string
  // Auditoria
  criado_em: string
  criado_por: string
  atualizado_em?: string
  deleted_at?: string
}

// ==================== OBRIGAÇÕES ====================

export type ObrigacaoTipo = 'simples_nacional' | 'dctfweb' | 'defis'

export type ObrigacaoStatus = 'pendente' | 'gerar' | 'aberto' | 'recalcular' | 'transmitido'

export interface ObrigacaoConfig {
  id: string
  tenant_id: string
  client_id: string
  tipo: ObrigacaoTipo
  data_inicio: string
  data_fim?: string
  parametros?: Record<string, unknown>
  ativo: boolean
  criado_em: string
  criado_por?: string
}

export interface ObrigacaoLancamento {
  id: string
  tenant_id: string
  client_id: string
  tipo: ObrigacaoTipo
  competencia: string
  status: ObrigacaoStatus
  faturamento?: number
  das_valor?: number
  das_vencimento?: string
  data_declaracao?: string
  codigo_barras?: string
  protocolo?: string
  guia_id?: string
  pdf_storage_key?: string
  observacoes?: string
  criado_em: string
  criado_por?: string
  atualizado_em: string
}

// ==================== LOTES DE IMPORTAÇÃO ====================

export type LoteStatus = 'processando' | 'revisar' | 'concluido' | 'cancelado'

export interface LoteImportacao {
  id: string
  tenant_id: string
  enviado_por: string
  total_arquivos: number
  organizados: number
  para_revisar: number
  com_erro: number
  duplicatas_ignoradas: number
  status: LoteStatus
  created_at: string
  concluido_em?: string
  deleted_at?: string
}

// ==================== PROCESSO DE ALTERAÇÃO DE CADASTRO ====================

export type ProcessoAlteracaoStatus =
  | 'aguardando_envio'
  | 'formulario_enviado'
  | 'preenchido'
  | 'concluido'
  | 'cancelado'

export type TipoAlteracao =
  | 'endereco'
  | 'socio'
  | 'dados_empresa'
  | 'multiplos'

export interface ProcessoAlteracao {
  id: string
  tenant_id: string
  client_id: string
  tipo: TipoAlteracao
  descricao?: string
  status: ProcessoAlteracaoStatus
  solicitado_por: 'escritorio' | 'cliente'
  responsavel_id?: string
  formulario_token?: string
  formulario_status?: FormularioColetaStatus
  formulario_campos?: string[]
  formulario_preenchido_em?: string
  observacoes?: string
  criado_por: string
  criado_em: string
  atualizado_em?: string
  concluido_em?: string
}

// ==================== PROCESSO DE ABERTURA ====================

export type ProcessoAberturaStatus =
  | 'coleta_dados'
  | 'documentos'
  | 'submetido'
  | 'aguardando_cnpj'
  | 'concluido'
  | 'cancelado'

export type FormularioColetaStatus =
  | 'nao_enviado'
  | 'enviado'
  | 'preenchido'
  | 'expirado'

export interface ProcessoAbertura {
  id: string
  tenant_id: string
  client_id: string
  status: ProcessoAberturaStatus
  responsavel_id?: string
  tipo_empresa?: string        // MEI | LTDA | SLU | SA | EIRELI | Outro
  capital_social?: number
  data_abertura_desejada?: string
  cnpj_obtido?: string
  checklist?: ChecklistItemProgresso[]
  formulario_token?: string
  formulario_status?: FormularioColetaStatus
  formulario_campos?: string[]        // chaves dos campos a coletar, ex: 'socio.cpf'
  formulario_expira_em?: string
  formulario_preenchido_em?: string
  formulario_revisao_nota?: string    // nota do escritório ao reabrir para correções
  observacoes?: string
  criado_por: string
  criado_em: string
  atualizado_em?: string
  concluido_em?: string
}

// ==================== FORMULÁRIOS DINÂMICOS ====================

export type FormularioDestino =
  | 'cliente_pj'
  | 'cliente_pf'
  | 'socio_novo'
  | 'socio_saida'
  | 'processo_alteracao'
  | 'generico'

export type FormularioCampoTipo =
  | 'texto'
  | 'texto_longo'
  | 'numero'
  | 'moeda'
  | 'data'
  | 'percentual'
  | 'cpf'
  | 'cnpj'
  | 'cep'
  | 'telefone'
  | 'email'
  | 'select'
  | 'checkbox'
  | 'slider'

export interface FormularioCampoTemplate {
  id: string
  rotulo: string
  tipo: FormularioCampoTipo
  obrigatorio: boolean
  mapeamento?: string
  ordem: number
  placeholder?: string
  opcoes?: string[]
  slider_min?: number
  slider_max?: number
}

export interface FormularioTemplate {
  id: string
  tenant_id: string
  nome: string
  descricao?: string
  destino: FormularioDestino
  campos: FormularioCampoTemplate[]
  ativo: boolean
  publicado?: boolean
  acesso?: 'publico' | 'clientes'
  criado_em: string
}

export interface FormularioResposta {
  id: string
  tenant_id: string
  template_id: string
  ocorrencia_id?: string
  tarefa_id?: string
  cliente_id?: string
  respostas: Record<string, string>
  processado: boolean
  processado_em?: string
  criado_em: string
}

// ==================== APP STORE ====================

export type AppTipo = 'embarcado' | 'conectado' | 'embed'
export type AppStatus = 'rascunho' | 'em_revisao' | 'publicado' | 'suspenso'
export type AppInstallationStatus = 'ativa' | 'revogada' | 'suspensa'

export type AppEscopoSlug =
  | 'clientes:read'
  | 'clientes:write'
  | 'contratos:read'
  | 'financeiro:read'
  | 'financeiro:write'
  | 'documentos:read'
  | 'documentos:write'
  | 'tarefas:write'
  | 'notificacoes:send'

export type AppSlotSlug =
  // escritório — dashboard
  | 'escritorio.dashboard.widget'
  | 'escritorio.dashboard.alerta'
  // escritório — ficha do cliente
  | 'escritorio.cliente.aba'
  | 'escritorio.cliente.card'
  // portal do cliente
  | 'portal.inicio.servico'
  | 'portal.inicio.alerta'
  | 'portal.pagina'
  // legado (manter compatibilidade)
  | 'dashboard.card'
  | 'cliente.aba'
  | 'driveHub.acao'
  | 'financeiro.acao'
  | 'tarefas.gerador'
  | 'menu.item'

export type GadgetTamanho = 'pequeno' | 'medio' | 'grande'

export interface GadgetDataEndpoint {
  url: string
  method: 'GET' | 'POST'
  authHeader: string
  refreshInterval: number
  mapping: Record<string, string>
}

export interface GadgetSpec {
  slot: AppSlotSlug
  scope: 'escritorio' | 'portal' | 'ambos'
  tamanho?: GadgetTamanho
  // 'embarcado': nome do componente no registry
  component?: string
  // 'conectado': endpoint que VisionBiz consulta para montar o gadget
  dataEndpoint?: GadgetDataEndpoint
  // 'embed': URL do iframe autenticado por JWT
  embedUrl?: string
}

export type AppEventoTipo =
  | 'cliente.criado'
  | 'documento.baixado'
  | 'cobranca.vencida'
  | 'cobranca.paga'
  | 'contrato.criado'
  | 'app.instalado'
  | 'app.desinstalado'

export type AppPlanTipoCobranca = 'gratuito' | 'mensal' | 'anual' | 'por_uso' | 'por_lead'

export interface AppPlanDef {
  id: string
  nome: string
  tipo_cobranca: AppPlanTipoCobranca
  valor: number | 'por_emissao' | null
}

export interface AppComissaoPadrao {
  tipo: 'percentual' | 'fixo' | 'nenhum'
  valor?: number
}

export interface GadgetContext {
  scope: 'escritorio' | 'portal'
  tenant: { id: string; nome: string }
  user: { id: string; papel: string }
  cliente?: { id: string; nome: string; cnpj: string }
  apiToken: string
  theme: { mode: 'light' | 'dark'; primaryColor: string }
}

export interface AppManifesto {
  slug: string
  nome: string
  tipo: AppTipo
  versao: string
  descricao: string
  icone?: string
  categoria?: string
  escopos: AppEscopoSlug[]
  slots: AppSlotSlug[]
  gadgets?: GadgetSpec[]
  eventos_assinados: AppEventoTipo[]
  planos: AppPlanDef[]
  comissao_padrao_sugerida?: AppComissaoPadrao
}

export interface App {
  id: string
  slug: string
  nome: string
  descricao: string
  descricao_longa?: string
  tipo: AppTipo
  icone?: string
  banner_url?: string
  screenshots?: string[]
  video_url?: string
  recursos?: string[]
  tags?: string[]
  categoria?: string
  desenvolvedor?: string
  site_desenvolvedor?: string
  avaliacao?: number
  instalacoes_count?: number
  destaque?: boolean
  owner_id?: string
  status: AppStatus
  criado_em: string
}

export interface AppVersion {
  id: string
  app_id: string
  versao: string
  manifesto: AppManifesto
  publicado_em: string
}

export interface AppPlan {
  id: string
  app_id: string
  nome: string
  tipo_cobranca: AppPlanTipoCobranca
  valor: number | null
  periodicidade?: string
}

export interface AppInstallation {
  id: string
  app_id: string
  app_version_id: string
  escritorio_id: string
  cliente_id?: string        // undefined = instalação no nível do escritório
  instalado_por: string
  status: AppInstallationStatus
  instalado_em: string
  revogado_em?: string
}

export interface AppGrant {
  id: string
  installation_id: string
  escopo: AppEscopoSlug
  concedido_em: string
  revogado_em?: string
}

export interface AppVisibility {
  id: string
  escritorio_id: string
  app_id: string
  visivel: boolean
  destaque: boolean
}

// ==================== APP STORE — FASE 3: DINHEIRO ====================

export type SubscriptionStatus = 'ativa' | 'cancelada' | 'vencida'
export type CommissionTipo = 'percentual' | 'fixo' | 'nenhum'
export type LedgerEntryTipo =
  | 'receita'
  | 'comissao_escritorio'
  | 'comissao_plataforma'
  | 'estorno_receita'
  | 'estorno_comissao'

export interface Subscription {
  id: string
  installation_id: string
  plan_id: string
  escritorio_id: string
  app_id: string
  status: SubscriptionStatus
  inicio: string
  fim?: string
  criado_em: string
}

export interface CommissionRule {
  id: string
  app_id: string
  escritorio_id?: string   // undefined = regra padrão para todos os escritórios
  tipo: CommissionTipo
  valor: number            // percentual (0–100) ou valor fixo em R$
}

export interface LedgerEntry {
  id: string
  tipo: LedgerEntryTipo
  subscription_id?: string
  escritorio_id: string
  app_id: string
  valor: number            // sempre positivo; tipo define crédito/débito
  referencia: string
  criado_em: string
}

// ==================== CERTIFICADO DIGITAL (app piloto) ====================

export type CertificadoTipo = 'ecnpj_a1' | 'ecnpj_a3' | 'ecpf_a1' | 'ecpf_a3' | 'nfe' | 'outro'
export type CertificadoStatus = 'valido' | 'vencendo' | 'vencido' | 'renovacao_solicitada'

export interface CertificadoDigital {
  id: string
  tenant_id: string
  cliente_id: string
  tipo: CertificadoTipo
  titular: string
  cnpj_cpf: string
  validade: string               // yyyy-MM-dd
  status: CertificadoStatus
  arquivo_key?: string           // storage_key do arquivo .pfx/.p12
  observacoes?: string
  ocorrencia_alerta_id?: string  // id da Ocorrencia criada pelo alerta de vencimento
  criado_por: string
  criado_em: string
  atualizado_em?: string
}
