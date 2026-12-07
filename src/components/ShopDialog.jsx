import { useId, useLayoutEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import '../styles/components/ShopDialog.css';

export default function ShopDialog({ title, onDismiss, className = '', onKeyDown, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      queueMicrotask(() => {
        if (!dialog.isConnected && document.activeElement === document.body && opener?.isConnected) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, []);

  return (
    <dialog ref={dialogRef} className={`shop-dialog ${className}`} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onDismiss(); }}
      onKeyDown={onKeyDown}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className="shop-dialog__panel">
        <header className="shop-dialog__header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="shop-dialog__close" aria-label="Cerrar" onClick={onDismiss}>
            <FiX aria-hidden="true" />
          </button>
        </header>
        <div className="shop-dialog__body">{children}</div>
      </div>
    </dialog>
  );
}
