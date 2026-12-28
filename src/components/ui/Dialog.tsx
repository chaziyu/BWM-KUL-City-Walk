import { useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { InlinePanelContext } from './panel-context';

interface Props {
  id: string; titleId: string; title: string; subtitle?: string;
  panelClass: string; closeId: string; closeLabel: string;
  onClose: () => void; children: ReactNode;
}
export function Dialog({ id, titleId, title, subtitle, panelClass, closeId, closeLabel, onClose, children }: Props) {
  const inline = useContext(InlinePanelContext);
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (inline || !dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [inline]);
  if (inline) return <section id={id} className={`inline-panel ${panelClass}`} aria-labelledby={titleId}>
    <header className="dialog-header"><div>{subtitle && <p className="ui-kicker">{subtitle}</p>}<h2 id={titleId} className="ui-title">{title}</h2></div><button id={closeId} type="button" className="ui-icon-button public-dialog-close" aria-label={closeLabel} onClick={onClose}><Icon name="close" /></button></header>
    <div className="dialog-body">{children}</div>
  </section>;
  return <dialog ref={ref} id={id} className={`public-dialog ${panelClass}`} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
    }}>
    <header className="dialog-header">
      <div>{subtitle && <p className="ui-kicker">{subtitle}</p>}<h2 id={titleId} className="ui-title">{title}</h2></div>
      <button id={closeId} type="button" className="ui-icon-button public-dialog-close" aria-label={closeLabel} onClick={onClose}><Icon name="close" /></button>
    </header>
    <div className="dialog-body">{children}</div>
  </dialog>;
}
