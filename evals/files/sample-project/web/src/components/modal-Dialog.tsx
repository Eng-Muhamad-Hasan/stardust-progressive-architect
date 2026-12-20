'use client';

import type { ReactNode } from 'react';
import IconButton from '@/components/ICON_button';

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function ModalDialog({ open, title, onClose, children }: ModalDialogProps) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">{title}</h2>
        <IconButton icon="×" label="Close" className="modal__close" onClick={onClose} />
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
}
