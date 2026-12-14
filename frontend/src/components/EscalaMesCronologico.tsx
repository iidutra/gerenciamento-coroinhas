"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Send, Trash2, UserCog, Users } from "lucide-react";
import { CoroinhaSelecaoLista } from "@/components/CoroinhaSelecaoLista";
import { FuncaoEscalaTags } from "@/components/FuncaoEscalaTag";
import { FuncoesEscalaForm } from "@/components/FuncoesEscalaForm";
import {
  OBS_OFERTORIO_ASSESSOR,
  exibirObservacaoOfertorioAssessor,
  observacaoCelebracao,
  ORIENTACOES_GERAIS_V6,
  TITULO_NATAL,
  TITULO_SOLENIDADE_DIA_13,
  diaTemNatal,
  diaTemSolenidade,
  escalaTodosDestaqueVermelho,
  escalaExibeApenasComFuncao,
  escalaMostraLinhaTodos,
  itensComFuncaoNaEscala,
  linhaCoroinhaV6,
  linhaTituloV6,
  linhasCoroinhasV6,
  nomeMes,
  type DiaEscalas,
} from "@/lib/escala-layout";
import { kanbanDragId, kanbanDropId, type KanbanDragItem } from "@/lib/escala-kanban";
import { funcoesDoItem, type FuncoesEscalaState } from "@/lib/scheduling";
import type { Coroinha, Escala } from "@/types";

interface EscalaMesCronologicoProps {
  dias: DiaEscalas[];
  mes: number;
  ano: number;
  podeEditar: boolean;
  kanbanMode?: boolean;
  coroinhas: Coroinha[];
  editandoMembrosId: number | null;
  editandoFuncoesId: number | null;
  membrosEdicao: number[];
  funcoesEdicao: FuncoesEscalaState;
  notificandoId: number | null;
  excluindoEscalaId: number | null;
  onAbrirEdicaoMembros: (escala: Escala) => void;
  onAbrirEdicaoFuncoes: (escala: Escala) => void;
  onFecharEdicaoMembros: () => void;
  onFecharEdicaoFuncoes: () => void;
  onToggleMembro: (id: number) => void;
  onSalvarMembros: (escalaId: number) => void;
  onMarcarTodosCoroinhas: (escalaId: number) => void;
  onRemoverTodosCoroinhas: (escalaId: number) => void;
  onSalvarFuncoes: (escalaId: number) => void;
  onNotificar: (escalaId: number) => void;
  onExcluir: (escalaId: number) => void;
  onFuncoesChange: (valores: FuncoesEscalaState) => void;
}

function BadgeTag({ escala }: { escala: Escala }) {
  if (escala.data?.slice(5, 10) === "12-25") {
    return (
      <span className="inline-flex text-[10px] font-semibold uppercase tracking-wide rounded px-1.5 py-0.5 bg-emerald-600/15 text-emerald-900 dark:text-emerald-300">
        Natal
      </span>
    );
  }
  if (escala.todos_coroinhas) {
    return (
      <span className="inline-flex text-[10px] font-semibold uppercase tracking-wide rounded px-1.5 py-0.5 bg-slate-500/15 text-slate-800 dark:text-slate-200">
        Todos
      </span>
    );
  }
  if (escala.voluntarios) {
    return (
      <span className="inline-flex text-[10px] font-semibold uppercase tracking-wide rounded px-1.5 py-0.5 bg-amber-500/15 text-amber-800 dark:text-amber-300">
        Novena
      </span>
    );
  }
  if (escala.missa_tipo_slot === "ComunidadeDomingo") {
    return (
      <span className="inline-flex text-[10px] font-semibold uppercase tracking-wide rounded px-1.5 py-0.5 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300">
        S. Antônio
      </span>
    );
  }
  if (escala.missa_tipo_slot === "Dia13") {
    return null;
  }
  if (escala.grupo_numero != null) {
    return (
      <span className="inline-flex text-[10px] font-semibold uppercase tracking-wide rounded px-1.5 py-0.5 bg-burgundy/10 text-burgundy">
        Grupo {escala.grupo_numero}
      </span>
    );
  }
  return null;
}

function DraggableCoroinhaLinha({
  escala,
  coroinhaId,
  coroinhaNome,
  linha,
  funcao,
  funcoes,
}: {
  escala: Escala;
  coroinhaId: number;
  coroinhaNome: string;
  linha: string;
  funcao?: string | null;
  funcoes?: string[] | null;
}) {
  const item: KanbanDragItem = {
    coroinhaId,
    coroinhaNome,
    source: { kind: "escala", escalaId: escala.id },
  };
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: kanbanDragId(item),
    data: item,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.5 : 1 }}
      className="text-sm text-foreground font-mono tabular-nums flex items-center gap-1.5"
    >
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-burgundy touch-none shrink-0"
        aria-label={`Arrastar ${coroinhaNome}`}
        {...listeners}
        {...attributes}
      >
        <GripVertical className="size-3.5" aria-hidden />
      </button>
      {linha}
      <FuncaoEscalaTags funcao={funcao} funcoes={funcoes} />
    </li>
  );
}

function CelebracaoDropZone({
  escala,
  kanbanMode,
  children,
}: {
  escala: Escala;
  kanbanMode?: boolean;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: kanbanDropId({ kind: "escala", escalaId: escala.id }),
    disabled: !kanbanMode,
  });

  return (
    <div
      ref={kanbanMode ? setNodeRef : undefined}
      className={`min-w-0 flex-1 rounded-lg transition-colors ${
        kanbanMode && isOver ? "ring-2 ring-burgundy/30 bg-burgundy/5" : ""
      }`}
    >
      {children}
    </div>
  );
}

function EscalaCelebracaoCard({
  escala,
  mostrarDia,
  mostrarSolenidade,
  mostrarNatal,
  dia,
  diaSemana,
  kanbanMode,
  podeEditar,
  coroinhas,
  editandoMembros,
  editandoFuncoes,
  membrosEdicao,
  funcoesEdicao,
  notificandoId,
  excluindoEscalaId,
  onAbrirEdicaoMembros,
  onAbrirEdicaoFuncoes,
  onFecharEdicaoMembros,
  onFecharEdicaoFuncoes,
  onToggleMembro,
  onSalvarMembros,
  onMarcarTodosCoroinhas,
  onRemoverTodosCoroinhas,
  onSalvarFuncoes,
  onNotificar,
  onExcluir,
  onFuncoesChange,
}: {
  escala: Escala;
  mostrarDia: boolean;
  mostrarSolenidade?: boolean;
  mostrarNatal?: boolean;
  dia: string;
  diaSemana: string;
  kanbanMode?: boolean;
  editandoMembros: boolean;
  editandoFuncoes: boolean;
} & Omit<
  EscalaMesCronologicoProps,
  "dias" | "mes" | "ano" | "kanbanMode" | "editandoMembrosId" | "editandoFuncoesId"
>) {
  const nomes = linhasCoroinhasV6(escala);
  const destaqueVermelho = escalaTodosDestaqueVermelho(escala);
  const itensDestaque = itensComFuncaoNaEscala(escala);
  const listaSomenteFuncao = escalaExibeApenasComFuncao(escala);
  const itensArrastaveis =
    !escala.voluntarios && !listaSomenteFuncao && escala.itens.length > 0;

  return (
    <div
      className={`flex gap-3 sm:gap-4 border-b border-border/60 last:border-b-0 py-4 first:pt-0 ${
        destaqueVermelho ? "rounded-lg border border-red-500/60 bg-red-500/5 px-2 sm:px-3 -mx-2 sm:-mx-3 my-1" : ""
      }`}
    >
      <div className="w-12 sm:w-14 shrink-0 text-center">
        {mostrarDia ? (
          <>
            <div className="font-display text-2xl sm:text-3xl font-bold text-burgundy leading-none">{dia}</div>
            <div className="text-[10px] sm:text-xs font-semibold text-muted-foreground mt-1 uppercase tracking-wide">
              {diaSemana}
            </div>
          </>
        ) : (
          <span className="sr-only">{escala.data}</span>
        )}
      </div>

      <CelebracaoDropZone escala={escala} kanbanMode={kanbanMode}>
        {mostrarSolenidade && (
          <p className="text-sm font-display font-semibold text-burgundy mb-2">{TITULO_SOLENIDADE_DIA_13}</p>
        )}
        {mostrarNatal && (
          <p className="text-sm font-display font-semibold text-emerald-800 dark:text-emerald-400 mb-2">
            {TITULO_NATAL}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4
                className={`font-display font-semibold text-sm sm:text-base leading-snug ${
                  destaqueVermelho ? "text-red-700 dark:text-red-400" : "text-burgundy"
                }`}
              >
                {linhaTituloV6(escala)}
              </h4>
              <BadgeTag escala={escala} />
              {escala.notificacao_enviada && (
                <span className="inline-flex items-center gap-1 text-xs rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5">
                  <Send className="size-3" aria-hidden />
                  Notificado
                </span>
              )}
            </div>
            {exibirObservacaoOfertorioAssessor(escala) || observacaoCelebracao(escala) ? (
              <div className="text-xs text-muted-foreground italic mt-1 space-y-0.5">
                {exibirObservacaoOfertorioAssessor(escala) ? (
                  <p>{OBS_OFERTORIO_ASSESSOR}</p>
                ) : null}
                {observacaoCelebracao(escala) ? (
                  <p>{observacaoCelebracao(escala)}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          {podeEditar && (
            <div className="flex items-center gap-1.5 shrink-0 self-start">
              <button
                type="button"
                onClick={() => (editandoMembros ? onFecharEdicaoMembros() : onAbrirEdicaoMembros(escala))}
                aria-pressed={editandoMembros}
                title="Editar coroinhas"
                aria-label="Editar coroinhas"
                className={`p-2 rounded-lg border transition-colors ${
                  editandoMembros
                    ? "border-burgundy/40 bg-burgundy/5 text-burgundy"
                    : "border-border text-muted-foreground hover:bg-muted hover:text-burgundy"
                }`}
              >
                <Users className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => (editandoFuncoes ? onFecharEdicaoFuncoes() : onAbrirEdicaoFuncoes(escala))}
                aria-pressed={editandoFuncoes}
                title="Editar funções"
                aria-label="Editar funções"
                className={`p-2 rounded-lg border transition-colors ${
                  editandoFuncoes
                    ? "border-burgundy/40 bg-burgundy/5 text-burgundy"
                    : "border-border text-muted-foreground hover:bg-muted hover:text-burgundy"
                }`}
              >
                <UserCog className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onNotificar(escala.id)}
                disabled={notificandoId === escala.id}
                title="Notificar escalados"
                aria-label="Notificar escalados"
                className="p-2 rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-burgundy transition-colors disabled:opacity-50"
              >
                <Send className={`size-4 ${notificandoId === escala.id ? "animate-pulse" : ""}`} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onExcluir(escala.id)}
                disabled={excluindoEscalaId === escala.id}
                title="Excluir escala"
                aria-label="Excluir escala"
                className="p-2 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </div>

        <ul className="mt-2 space-y-0.5">
          {kanbanMode && itensArrastaveis
            ? escala.itens.map((item, idx) => (
                <DraggableCoroinhaLinha
                  key={item.id}
                  escala={escala}
                  coroinhaId={item.coroinha_id}
                  coroinhaNome={item.coroinha_nome}
                  linha={linhaCoroinhaV6(item, idx)}
                  funcao={item.funcao}
                  funcoes={item.funcoes}
                />
              ))
            : escala.voluntarios || escala.itens.length === 0
              ? nomes.map((linha) => (
                  <li key={linha} className="text-sm text-foreground font-mono tabular-nums">
                    {linha}
                  </li>
                ))
              : listaSomenteFuncao
                ? (
                    <>
                      {escalaMostraLinhaTodos(escala) ? (
                        <li className="text-sm text-muted-foreground font-mono tabular-nums font-semibold uppercase tracking-wide">
                          01 TODOS OS COROINHAS
                        </li>
                      ) : null}
                      {itensDestaque.map((item, idx) => (
                        <li
                          key={item.id}
                          className="text-sm text-foreground font-mono tabular-nums flex items-center gap-1.5 font-semibold"
                        >
                          {linhaCoroinhaV6(
                            item,
                            escalaMostraLinhaTodos(escala) ? idx + 1 : idx,
                          )}
                          <FuncaoEscalaTags funcao={item.funcao} funcoes={item.funcoes} />
                        </li>
                      ))}
                      {itensDestaque.length === 0 && destaqueVermelho ? (
                        <li className="text-xs text-red-600 dark:text-red-400 italic">
                          Defina as funções litúrgicas desta celebração.
                        </li>
                      ) : null}
                    </>
                  )
                : escala.itens.map((item, idx) => (
                    <li
                      key={item.id}
                      className={`text-sm font-mono tabular-nums flex items-center gap-1.5 ${
                        funcoesDoItem(item).length ? "text-foreground font-semibold" : "text-foreground"
                      }`}
                    >
                      {linhaCoroinhaV6(item, idx)}
                      <FuncaoEscalaTags funcao={item.funcao} funcoes={item.funcoes} />
                    </li>
                  ))}
        </ul>

        {editandoMembros && (
          <div className="mt-4 rounded-lg border border-border bg-muted/20 p-4">
            <p className="text-sm font-medium mb-2">Selecione os coroinhas desta escala</p>
            <CoroinhaSelecaoLista
              coroinhas={coroinhas}
              selecionados={membrosEdicao}
              onToggle={onToggleMembro}
            />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => onMarcarTodosCoroinhas(escala.id)}
                className="text-sm text-burgundy hover:underline font-medium"
              >
                Adicionar todos os coroinhas
              </button>
              <button
                type="button"
                onClick={() => onRemoverTodosCoroinhas(escala.id)}
                className="text-sm text-destructive hover:underline font-medium"
              >
                Remover todos
              </button>
            </div>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => onSalvarMembros(escala.id)} className="btn-primary text-sm">
                Salvar coroinhas
              </button>
              <button type="button" onClick={onFecharEdicaoMembros} className="btn-outline text-sm">
                Cancelar
              </button>
            </div>
          </div>
        )}

        {editandoFuncoes && (
          <div className="mt-4 rounded-lg border border-border bg-muted/20 p-4">
            <FuncoesEscalaForm
              coroinhas={coroinhas}
              valores={funcoesEdicao}
              onChange={onFuncoesChange}
              compact
            />
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => onSalvarFuncoes(escala.id)} className="btn-primary text-sm">
                Salvar funções
              </button>
              <button type="button" onClick={onFecharEdicaoFuncoes} className="btn-outline text-sm">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </CelebracaoDropZone>
    </div>
  );
}

export function EscalaMesCronologico(props: EscalaMesCronologicoProps) {
  const { dias, mes, ano, kanbanMode } = props;

  return (
    <div className="space-y-6">
      {!kanbanMode && (
        <>
          <div className="text-center">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-burgundy">Escala de Coroinhas</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {nomeMes(mes)} de {ano} · Santuário de Fátima
            </p>
          </div>

          <p className="text-xs text-center text-muted-foreground px-2">
            Legenda: S. Antônio = comunidade · Solenidade = dia 13 · Novena = quarta · Todos = participação geral (vermelho = funções pendentes)
          </p>
        </>
      )}

      {kanbanMode && (
        <div className="flex items-center gap-2 pb-1 border-b border-border">
          <h2 className="font-display text-lg font-semibold text-burgundy">Cronograma do mês</h2>
          <span className="text-xs text-muted-foreground">
            Arraste coroinhas para outra celebração ou para remover
          </span>
        </div>
      )}

      <div className="card-liturgical p-4 sm:p-6">
        {dias.map((dia) => (
          <div key={dia.id}>
            {dia.escalas.map((escala, idx) => (
              <EscalaCelebracaoCard
                key={escala.id}
                escala={escala}
                mostrarDia={idx === 0}
                mostrarSolenidade={idx === 0 && diaTemSolenidade(dia.escalas)}
                mostrarNatal={idx === 0 && diaTemNatal(dia.escalas) && !diaTemSolenidade(dia.escalas)}
                dia={dia.dia}
                diaSemana={dia.diaSemana}
                kanbanMode={props.kanbanMode}
                {...props}
                editandoMembros={props.editandoMembrosId === escala.id}
                editandoFuncoes={props.editandoFuncoesId === escala.id}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="card-liturgical p-4 sm:p-5">
        <h3 className="font-display font-semibold text-burgundy mb-3">Orientações gerais</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc list-inside">
          {ORIENTACOES_GERAIS_V6.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
