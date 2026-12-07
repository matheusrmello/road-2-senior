import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  DollarSign,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  Layers,
  Map,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AdrRecord, PhaseId, PortfolioProject } from '../types';

export interface ProjectsViewProps {
  projects: PortfolioProject[];
  mandates: string[];
  completedProjectChecks: Record<string, boolean>;
  projectRepoUrls: Record<string, string>;
  adrs: AdrRecord[];
  onToggleProjectCheck: (criterionId: string) => void;
  onSetProjectRepoUrl: (projectId: string, url: string) => void;
  onCreateAdrForProject: (projectId: string, suggestedTitle?: string) => void;
  onNavigatePhase: (phaseId: PhaseId) => void;
}

const PHASE_LABEL_MAP: Record<PhaseId, string> = {
  'fase-1': 'Fase 1',
  'fase-2': 'Fase 2',
  'fase-3': 'Fase 3',
  'fase-4': 'Fase 4',
};

function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  return /^https?:\/\/.+/i.test(trimmed);
}

export function ProjectsView({
  projects,
  mandates,
  completedProjectChecks,
  projectRepoUrls,
  adrs,
  onToggleProjectCheck,
  onSetProjectRepoUrl,
  onCreateAdrForProject,
  onNavigatePhase,
}: ProjectsViewProps) {
  const [expandedScopes, setExpandedScopes] = useState<Record<string, boolean>>({
    'proj-1': true,
  });

  const overallMetrics = useMemo(() => {
    let totalCriteria = 0;
    let doneCriteria = 0;
    let doneProjects = 0;
    let reposCount = 0;

    for (const project of projects) {
      if (projectRepoUrls[project.id]?.trim()) {
        reposCount += 1;
      }
      let projectDone = 0;
      for (const criterion of project.criteria) {
        totalCriteria += 1;
        if (completedProjectChecks[criterion.id]) {
          doneCriteria += 1;
          projectDone += 1;
        }
      }
      if (project.criteria.length > 0 && projectDone === project.criteria.length) {
        doneProjects += 1;
      }
    }

    return {
      totalCriteria,
      doneCriteria,
      doneProjects,
      reposCount,
      pct: totalCriteria > 0 ? Math.round((doneCriteria / totalCriteria) * 100) : 0,
    };
  }, [projects, completedProjectChecks, projectRepoUrls]);

  const toggleScope = (projectId: string) => {
    setExpandedScopes((prev) => ({
      ...prev,
      [projectId]: !prev[projectId],
    }));
  };

  return (
    <div className="stack-lg">
      {/* Banner Mandatos Nivel Senior + FinOps */}
      <section className="grid-2" aria-label="Requisitos Nível Sênior e FinOps">
        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <ShieldCheck size={18} color="var(--accent)" aria-hidden="true" />
              <h2 className="card-title">4 Mandatos Obrigatórios "Nível Sênior"</h2>
            </div>
            <span className="badge badge-accent mono">
              {overallMetrics.doneCriteria}/{overallMetrics.totalCriteria} critérios
            </span>
          </div>
          <p className="text-xs muted">
            Todo projeto de portfólio só é considerado pronto quando entrega estes 4 pilares:
          </p>
          <ul
            className="text-xs muted stack-xs"
            style={{ margin: 0, paddingLeft: '1.15rem' }}
          >
            {mandates.map((mandate) => (
              <li key={mandate}>{mandate}</li>
            ))}
          </ul>
          <div className="progress-track" style={{ marginTop: 'auto' }}>
            <div
              className={`progress-fill ${
                overallMetrics.pct === 100 ? 'progress-fill-success' : ''
              }`}
              style={{ width: `${overallMetrics.pct}%` }}
            />
          </div>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <div className="row">
              <DollarSign size={18} color="var(--amber)" aria-hidden="true" />
              <h2 className="card-title">FinOps AWS &amp; Disciplina de Custos</h2>
            </div>
            <span className="badge badge-warning">
              <ShieldAlert size={12} aria-hidden="true" />
              Alerta US$ 5
            </span>
          </div>
          <div className="callout callout-warning">
            <div className="stack-xs text-xs">
              <strong>Orçamento-alvo: &lt; US$ 10–15/ano nos 4 projetos</strong>
              <p className="muted">
                Configure um alarme no <strong>AWS Budgets para US$ 5,00</strong> antes de
                provisionar VPCs, NAT Gateways ou EKS. Desenvolva localmente com{' '}
                <code className="mono">kind</code> e Docker, valide na AWS por 1–2 horas e
                execute <code className="mono">terraform destroy</code> imediatamente.
              </p>
            </div>
          </div>
          <div className="row-wrap text-xs" style={{ marginTop: 'auto' }}>
            <span className="badge badge-neutral mono">
              Projetos finalizados: {overallMetrics.doneProjects}/{projects.length}
            </span>
            <span className="badge badge-neutral mono">
              Repos GitHub: {overallMetrics.reposCount}/{projects.length}
            </span>
            <span className="badge badge-neutral mono">
              ADRs criadas: {adrs.length}
            </span>
          </div>
        </div>
      </section>

      {/* Cards dos 4 Projetos */}
      <section className="stack-md" aria-label="Projetos de portfólio">
        {projects.map((project) => {
          const totalCount = project.criteria.length;
          const doneCount = project.criteria.filter(
            (c) => completedProjectChecks[c.id]
          ).length;
          const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

          const adrCriteria = project.criteria.filter((c) => c.isAdr);
          const adrDoneCount = adrCriteria.filter(
            (c) => completedProjectChecks[c.id]
          ).length;

          const projectAdrs = adrs.filter((a) => a.projectId === project.id);
          const repoUrl = projectRepoUrls[project.id] ?? '';
          const hasValidRepo = isSafeHttpUrl(repoUrl);
          const isScopeOpen = Boolean(expandedScopes[project.id]);

          return (
            <article key={project.id} className="card stack-md">
              {/* Header do Projeto */}
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                <div className="stack-xs" style={{ flex: '1 1 300px', minWidth: 0 }}>
                  <div className="row-wrap">
                    <span className="badge badge-accent mono">
                      Projeto {project.number}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ minHeight: '26px', padding: '0 0.5rem', fontSize: '0.74rem' }}
                      onClick={() => onNavigatePhase(project.phaseId)}
                    >
                      <Map size={12} aria-hidden="true" />
                      <span>{PHASE_LABEL_MAP[project.phaseId]}</span>
                    </button>
                    {pct === 100 && (
                      <span className="badge badge-success">Critérios concluídos</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    {project.title}
                  </h3>
                  <p className="text-sm muted">{project.objective}</p>
                </div>

                <div className="stack-xs" style={{ minWidth: '185px' }}>
                  <div className="row-between text-xs">
                    <span className="muted">Critérios de pronto</span>
                    <span className="mono" style={{ fontWeight: 700 }}>
                      {pct}% ({doneCount}/{totalCount})
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        pct === 100 ? 'progress-fill-success' : ''
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="row-wrap text-xs">
                    <span
                      className={`badge mono ${
                        adrDoneCount >= 2 || projectAdrs.length >= 2
                          ? 'badge-success'
                          : 'badge-warning'
                      }`}
                    >
                      <FileText size={11} aria-hidden="true" />
                      ADRs: {Math.max(adrDoneCount, projectAdrs.length)}/{adrCriteria.length}
                    </span>
                    <span
                      className={`badge ${
                        hasValidRepo ? 'badge-success' : 'badge-neutral'
                      }`}
                    >
                      <GitBranch size={11} aria-hidden="true" />
                      {hasValidRepo ? 'Repo linkado' : 'Sem repo'}
                    </span>
                  </div>
                </div>
              </div>

              {/* URL do Repositorio GitHub */}
              <div className="card-elevated stack-xs">
                <label htmlFor={`repo-url-${project.id}`} className="label">
                  Repositório GitHub do Projeto {project.number}
                </label>
                <div className="row" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                    <input
                      id={`repo-url-${project.id}`}
                      type="url"
                      className="input mono"
                      style={{ fontSize: '0.82rem' }}
                      placeholder={`https://github.com/matheusrmello/projeto-${project.number}-...`}
                      value={repoUrl}
                      onChange={(e) => onSetProjectRepoUrl(project.id, e.target.value)}
                    />
                  </div>
                  {hasValidRepo && (
                    <a
                      href={repoUrl.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <FolderGit2 size={15} aria-hidden="true" />
                      <span>Abrir GitHub</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {/* Escopo Tecnico (Expansivel) */}
              <div className="card-elevated stack-sm">
                <button
                  type="button"
                  className="row-between"
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  aria-expanded={isScopeOpen}
                  onClick={() => toggleScope(project.id)}
                >
                  <span className="row text-sm" style={{ fontWeight: 600 }}>
                    <Layers size={15} color="var(--accent)" aria-hidden="true" />
                    <span>Escopo Técnico &amp; Arquitetura ({project.scopeGroups.length} blocos)</span>
                  </span>
                  {isScopeOpen ? (
                    <ChevronUp size={16} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} aria-hidden="true" />
                  )}
                </button>

                {isScopeOpen && (
                  <div className="grid-2" style={{ marginTop: '0.25rem' }}>
                    {project.scopeGroups.map((group) => (
                      <div key={group.title} className="card stack-xs">
                        <div className="text-xs" style={{ fontWeight: 700, color: 'var(--accent)' }}>
                          {group.title}
                        </div>
                        <ul
                          className="text-xs muted stack-xs"
                          style={{ margin: 0, paddingLeft: '1.1rem' }}
                        >
                          {group.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Checklist de Criterios de Pronto */}
              <div className="stack-sm">
                <div className="label">Critérios de Pronto (Checklist Nível Sênior)</div>
                <div className="stack-xs">
                  {project.criteria.map((criterion) => {
                    const checked = Boolean(completedProjectChecks[criterion.id]);
                    return (
                      <button
                        key={criterion.id}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        className="card-elevated card-interactive row"
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          cursor: 'pointer',
                          padding: '0.65rem 0.85rem',
                          borderColor: checked ? 'var(--emerald-border)' : undefined,
                        }}
                        onClick={() => onToggleProjectCheck(criterion.id)}
                      >
                        <span
                          style={{
                            color: checked ? 'var(--emerald)' : 'var(--text-muted)',
                            display: 'inline-flex',
                            flexShrink: 0,
                          }}
                        >
                          {checked ? (
                            <CheckCircle2 size={18} aria-hidden="true" />
                          ) : (
                            <Circle size={18} aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className="text-sm"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            textDecoration: checked ? 'line-through' : 'none',
                            opacity: checked ? 0.8 : 1,
                          }}
                        >
                          {criterion.label}
                        </span>
                        {criterion.isAdr && (
                          <span className="badge badge-accent mono">ADR</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ADRs Sugeridas & Atalho para ADR Studio */}
              <div className="card-elevated stack-sm">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div className="row">
                    <FileText size={16} color="var(--accent)" aria-hidden="true" />
                    <span className="text-sm" style={{ fontWeight: 600 }}>
                      ADRs Obrigatórias do Projeto
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      onCreateAdrForProject(project.id, project.adrs[0])
                    }
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>Criar ADR para este projeto</span>
                  </button>
                </div>

                <div className="stack-xs">
                  {project.adrs.map((adrTitle) => (
                    <div
                      key={adrTitle}
                      className="row-between"
                      style={{ flexWrap: 'wrap', gap: '0.5rem' }}
                    >
                      <span className="text-xs muted">{adrTitle}</span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ minHeight: '30px', fontSize: '0.75rem' }}
                        onClick={() => onCreateAdrForProject(project.id, adrTitle)}
                      >
                        <Plus size={13} aria-hidden="true" />
                        <span>Redigir no Studio</span>
                      </button>
                    </div>
                  ))}
                </div>

                {projectAdrs.length > 0 && (
                  <div className="stack-xs" style={{ marginTop: '0.25rem' }}>
                    <div className="text-xs" style={{ fontWeight: 600, color: 'var(--emerald)' }}>
                      ADRs registradas no seu ADR Studio ({projectAdrs.length}):
                    </div>
                    <div className="row-wrap">
                      {projectAdrs.map((savedAdr) => (
                        <span key={savedAdr.id} className="badge badge-success mono">
                          ADR-{savedAdr.number}: {savedAdr.title} ({savedAdr.status})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Nota de Custo FinOps do Projeto */}
              <div className="callout callout-warning">
                <DollarSign
                  size={16}
                  color="var(--amber)"
                  style={{ flexShrink: 0, marginTop: '2px' }}
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <strong>FinOps Projeto {project.number}:</strong> {project.costNote}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
