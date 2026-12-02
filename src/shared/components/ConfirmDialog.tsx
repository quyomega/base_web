import type { ReactNode } from 'react';
import { imageAssets } from '../ui/image';
import { Button } from './Buttons';
import { Modal } from './Modal';
import './ConfirmDialog.css';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Xóa',
  cancelLabel = 'Bỏ qua',
  confirmVariant = 'primary',
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'primary' | 'danger';
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const closeIfIdle = () => {
    if (!loading) onClose();
  };

  return (
    <Modal className="confirm-dialog" onClose={closeIfIdle} open={open} title={title}>
      <div className="confirm-dialog__body">
        <div className="confirm-dialog__main">
          <img alt="" aria-hidden="true" className="confirm-dialog__illustration" src={imageAssets.deleteIllustration} />
          <div className="confirm-dialog__copy">
            <div className="confirm-dialog__copy-title text16_600">{title}</div>
            <div className="confirm-dialog__message text14_400">{message}</div>
          </div>
        </div>
        <div className="confirm-dialog__footer">
        <footer className="confirm-dialog__actions">
          <Button className="confirm-dialog__cancel-button" disabled={loading} onClick={closeIfIdle} size="small" type="button">
            {cancelLabel}
          </Button>
          <Button
            className={confirmVariant === 'danger' ? 'confirm-dialog__danger-button' : ''}
            disabled={loading}
            onClick={() => void onConfirm()}
            size="small"
            type="button"
            variant="primary"
          >
            {loading ? 'Đang xử lý...' : confirmLabel}
          </Button>
        </footer>
        </div>
      </div>
    </Modal>
  );
}
