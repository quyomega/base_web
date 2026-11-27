import { useEffect, type ReactNode } from 'react';
import './Modal.css';

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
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
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section aria-label={title} aria-modal="true" className="modal" role="dialog">
        <header className="modal-heading">
          <h2>{title}</h2>
          <button aria-label="Đóng" className="modal-close" onClick={onClose} type="button"><i className="fa-solid fa-xmark" aria-hidden="true" /></button>
        </header>
        {children}
      </section>
    </div>
  );
}
