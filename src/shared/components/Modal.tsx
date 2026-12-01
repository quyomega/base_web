import { useEffect, type ReactNode } from 'react';
import './Modal.css';

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

export function Modal({ open, title, onClose, children, className = '' }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="app-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section aria-label={title} aria-modal="true" className={`app-modal ${className}`.trim()} role="dialog">
        <header className="app-modal-heading">
          <h2>{title}</h2>
          <button aria-label="Đóng" className="app-modal-close" onClick={onClose} type="button"><i className="fa-solid fa-xmark" aria-hidden="true" /></button>
        </header>
        {children}
      </section>
    </div>
  );
}
