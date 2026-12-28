import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props {
  id: string;
  titleId: string;
  panelClass: string;
  closeId: string;
  closeLabel: string;
  closeClass?: string;
  onClose: () => void;
  children: ReactNode;
}
export function Dialog({ id, titleId, panelClass, closeId, closeLabel, closeClass, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={ref} id={id} className={`public-dialog ${panelClass}`} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }}>
    <button id={closeId} type="button" className={`ui-icon-button public-dialog-close ${closeClass || ''}`} aria-label={closeLabel} onClick={onClose}>×</button>
    {children}
  </dialog>;
}
