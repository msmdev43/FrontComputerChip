import { useCallback, useEffect, useRef, useState } from 'react';
import '../../styles/components/UI/MessageBox.css';

// This hook is intentionally exported alongside the component to preserve the public API.
// eslint-disable-next-line react-refresh/only-export-components
export const useMessageBox = () => {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const openDialog = useCallback((options) => new Promise((resolve) => {
    resolverRef.current = resolve;
    setDialog(options);
  }), []);

  const alertMessage = useCallback((message, options = {}) => {
    return openDialog({
      type: options.type || 'info',
      title: options.title || titleForType(options.type || 'info'),
      message: String(message ?? ''),
      confirmText: options.confirmText || 'Aceptar',
      cancelText: null
    });
  }, [openDialog]);

  const confirmMessage = useCallback((message, options = {}) => {
    return openDialog({
      type: 'confirm',
      title: options.title || 'Confirmar acción',
      message: String(message ?? ''),
      confirmText: options.confirmText || 'Confirmar',
      cancelText: options.cancelText || 'Cancelar'
    });
  }, [openDialog]);

  const closeDialog = useCallback((result) => {
    setDialog(null);
    const resolver = resolverRef.current;
    resolverRef.current = null;
    resolver?.(result);
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeDialog(false);
      if (event.key === 'Enter' && dialog.type !== 'confirm') closeDialog(true);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog, closeDialog]);

  const MessageBox = useCallback(() => dialog ? (
    <div className="cc-messagebox-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) closeDialog(false);
    }}>
      <section
        className={`cc-messagebox cc-messagebox-${dialog.type}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cc-messagebox-title"
        aria-describedby="cc-messagebox-message"
      >
        <div className="cc-messagebox-icon" aria-hidden="true">
          {dialog.type === 'success' ? '✓' :
            dialog.type === 'error' ? '!' :
              dialog.type === 'confirm' ? '?' : 'i'}
        </div>
        <div className="cc-messagebox-content">
          <h3 id="cc-messagebox-title">{dialog.title}</h3>
          <p id="cc-messagebox-message">{dialog.message}</p>
        </div>
        <div className="cc-messagebox-actions">
          {dialog.cancelText && (
            <button
              type="button"
              className="cc-messagebox-button cc-messagebox-cancel"
              onClick={() => closeDialog(false)}
            >
              {dialog.cancelText}
            </button>
          )}
          <button
            type="button"
            className={`cc-messagebox-button cc-messagebox-accept ${dialog.type === 'confirm' ? 'danger' : ''}`}
            autoFocus
            onClick={() => closeDialog(true)}
          >
            {dialog.confirmText}
          </button>
        </div>
      </section>
    </div>
  ) : null, [dialog, closeDialog]);

  return { alertMessage, confirmMessage, MessageBox };
};

const titleForType = (type) => ({
  success: 'Operación exitosa',
  error: 'Ocurrió un error',
  warning: 'Atención',
  info: 'Información'
}[type] || 'Información');

export default function MessageBox({ open, type = 'info', title, message, onConfirm, onCancel, confirmText = 'Aceptar', cancelText = 'Cancelar' }) {
  if (!open) return null;
  return (
    <div className="cc-messagebox-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel?.();
    }}>
      <section className={`cc-messagebox cc-messagebox-${type}`} role="alertdialog" aria-modal="true">
        <div className="cc-messagebox-icon" aria-hidden="true">
          {type === 'success' ? '✓' : type === 'error' ? '!' : type === 'confirm' ? '?' : 'i'}
        </div>
        <div className="cc-messagebox-content">
          <h3>{title || titleForType(type)}</h3>
          <p>{message}</p>
        </div>
        <div className="cc-messagebox-actions">
          {onCancel && <button type="button" className="cc-messagebox-button cc-messagebox-cancel" onClick={onCancel}>{cancelText}</button>}
          <button type="button" className={`cc-messagebox-button cc-messagebox-accept ${type === 'confirm' ? 'danger' : ''}`} onClick={onConfirm}>{confirmText}</button>
        </div>
      </section>
    </div>
  );
}