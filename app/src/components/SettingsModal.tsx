import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Moon,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { StudyState } from '../types';
import type { ImportResult } from '../hooks/useStudyStore';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: StudyState;
  onSetWeeklyGoalHours: (hours: number) => void;
  onToggleTheme: () => void;
  exportStateJson: () => string;
  importStateJson: (raw: string) => ImportResult;
  onResetState: () => void;
  canInstall?: boolean;
  isInstalled?: boolean;
  isIos?: boolean;
  onInstall?: () => void;
}

const WEEKLY_GOAL_OPTIONS = [3, 4, 5];

export function SettingsModal({
  isOpen,
  onClose,
  state,
  onSetWeeklyGoalHours,
  onToggleTheme,
  exportStateJson,
  importStateJson,
  onResetState,
  canInstall = false,
  isInstalled = false,
  isIos = false,
  onInstall,
}: SettingsModalProps) {
  const [jsonBuffer, setJsonBuffer] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setStatusMessage(null);
    setConfirmReset(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleDownloadBackup = () => {
    const payload = exportStateJson();
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `road-to-senior-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'Backup JSON exportado com sucesso.',
    });
  };

  const handleCopyJson = async () => {
    const payload = exportStateJson();
    setJsonBuffer(payload);
    try {
      await navigator.clipboard.writeText(payload);
      setStatusMessage({
        type: 'success',
        text: 'JSON copiado para a área de transferência.',
      });
    } catch {
      setStatusMessage({
        type: 'success',
        text: 'JSON carregado no campo abaixo — copie manualmente.',
      });
    }
  };

  const handleImportFromText = () => {
    const result = importStateJson(jsonBuffer);
    if (result.ok) {
      setStatusMessage({
        type: 'success',
        text: 'Progresso importado e restaurado com sucesso!',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: result.error ?? 'Falha ao importar JSON.',
      });
    }
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importStateJson(content);
      if (result.ok) {
        setJsonBuffer(content);
        setStatusMessage({
          type: 'success',
          text: `Backup "${file.name}" importado com sucesso!`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: result.error ?? 'Arquivo JSON inválido.',
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleConfirmReset = () => {
    onResetState();
    setConfirmReset(false);
    setJsonBuffer('');
    setStatusMessage({
      type: 'success',
      text: 'Todo o progresso local foi resetado.',
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="settings-modal-title" className="card-title">
              Configurações, Sincronização &amp; PWA
            </h2>
            <p className="card-subtitle">
              Meta semanal, tema, backup JSON (PC ↔ celular) e instalação offline.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Fechar configurações"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          {/* Meta semanal & Tema */}
          <div className="grid-2">
            <div className="card-elevated stack-sm">
              <div className="label">Meta semanal de estudos</div>
              <div className="row" role="group" aria-label="Meta em horas por semana">
                {WEEKLY_GOAL_OPTIONS.map((hours) => {
                  const active = state.weeklyGoalHours === hours;
                  return (
                    <button
                      key={hours}
                      type="button"
                      className={`btn btn-sm ${
                        active ? 'btn-primary' : 'btn-secondary'
                      }`}
                      style={{ flex: 1 }}
                      onClick={() => onSetWeeklyGoalHours(hours)}
                    >
                      {hours}h/sem
                    </button>
                  );
                })}
              </div>
              <p className="text-xs muted">
                Recomendado: 4h/semana (~18 meses para concluir as 72 semanas).
              </p>
            </div>

            <div className="card-elevated stack-sm">
              <div className="label">Aparência da interface</div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onToggleTheme}
              >
                {state.theme === 'dark' ? (
                  <>
                    <Sun size={16} aria-hidden="true" />
                    <span>Mudar para Tema Claro</span>
                  </>
                ) : (
                  <>
                    <Moon size={16} aria-hidden="true" />
                    <span>Mudar para Tema Escuro</span>
                  </>
                )}
              </button>
              <p className="text-xs muted">
                Tema atual: <span className="mono">{state.theme}</span>
              </p>
            </div>
          </div>

          {/* Instalacao PWA */}
          <div className="card-elevated stack-sm">
            <div className="row-between">
              <div className="row">
                <Smartphone size={16} color="var(--accent)" aria-hidden="true" />
                <span className="text-sm" style={{ fontWeight: 600 }}>
                  Instalar no Celular / Desktop (PWA)
                </span>
              </div>
              {isInstalled && (
                <span className="badge badge-success">
                  <Check size={12} aria-hidden="true" />
                  Instalado
                </span>
              )}
            </div>

            {canInstall && onInstall && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onInstall}
              >
                <Download size={15} aria-hidden="true" />
                <span>Instalar aplicativo agora</span>
              </button>
            )}

            <div className="text-xs muted stack-xs">
              <p>
                <strong>Android (Chrome/Edge):</strong> toque no ícone{' '}
                <em>Instalar App</em> no topo ou abra o menu <code>⋮</code> →{' '}
                <strong>Instalar aplicativo</strong>.
              </p>
              <p>
                <strong>iPhone / iPad (Safari{isIos ? ' — detectado' : ''}):</strong>{' '}
                toque no botão <strong>Compartilhar</strong> (quadrado com seta) →{' '}
                <strong>Adicionar à Tela de Início</strong>.
              </p>
            </div>
          </div>

          {/* Exportar / Importar JSON */}
          <div className="card-elevated stack-sm">
            <div className="label">Backup &amp; Sincronização JSON</div>
            <p className="text-xs muted">
              Seus dados ficam no navegador (<code className="mono">localStorage</code>).
              Exporte como arquivo ou copie o JSON para transferir entre PC e celular.
            </p>

            <div className="row-wrap">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleDownloadBackup}
              >
                <Download size={15} aria-hidden="true" />
                <span>Baixar .json</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={15} aria-hidden="true" />
                <span>Enviar .json</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCopyJson}
              >
                <Copy size={15} aria-hidden="true" />
                <span>Copiar JSON</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </div>

            <div className="field">
              <label htmlFor="json-sync-textarea" className="text-xs muted">
                Colar JSON de backup para restaurar:
              </label>
              <textarea
                id="json-sync-textarea"
                className="textarea mono"
                style={{ fontSize: '0.75rem', minHeight: '96px' }}
                placeholder='{"schemaVersion": 1, ...}'
                value={jsonBuffer}
                onChange={(e) => setJsonBuffer(e.target.value)}
              />
            </div>

            <div className="row-between">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={jsonBuffer.trim().length === 0}
                onClick={handleImportFromText}
              >
                <Upload size={15} aria-hidden="true" />
                <span>Importar Texto JSON</span>
              </button>

              <span className="text-xs muted mono">
                Schema v{state.schemaVersion}
              </span>
            </div>

            {statusMessage && (
              <div
                className={`callout ${
                  statusMessage.type === 'success'
                    ? 'callout-success'
                    : 'callout-warning'
                }`}
                role="status"
              >
                <span className="text-sm">{statusMessage.text}</span>
              </div>
            )}
          </div>

          {/* Zona de perigo */}
          <div className="card-elevated stack-sm">
            <div className="row">
              <AlertTriangle size={16} color="var(--danger)" aria-hidden="true" />
              <span className="text-sm" style={{ fontWeight: 600 }}>
                Zona de Perigo
              </span>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setConfirmReset(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Resetar todo o progresso</span>
              </button>
            ) : (
              <div className="row-wrap">
                <span className="text-xs" style={{ color: 'var(--danger)' }}>
                  Tem certeza? Isso apaga semanas, notas, sessões, Brag Doc e ADRs.
                </span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleConfirmReset}
                >
                  Confirmar Reset Definitivo
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
