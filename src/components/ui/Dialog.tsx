import { useContext, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type Ref } from 'react';
import { Icon } from './Icon';
import { InlinePanelContext } from './panel-context';

interface Props {
  id: string; titleId: string; title: string; subtitle?: string;
  panelClass: string; closeId: string; closeLabel: string;
  onClose: () => void; children: ReactNode;
  leading?: ReactNode; headerExtra?: ReactNode; footer?: ReactNode; bodyRef?: Ref<HTMLDivElement>; sheetSize?: 'compact' | 'expanded';
}
const CLOSE_FALLBACK_MS = 330;
export function Dialog({ id, titleId, title, subtitle, panelClass, closeId, closeLabel, onClose, children, leading, headerExtra, footer, bodyRef, sheetSize }: Props) {
  const inline = useContext(InlinePanelContext);
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const pending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;
  const drag = useRef<{ id: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    setClosing(false);
    pending.current = false;
    if (inline || !dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      clearTimeout(timer.current);
      pending.current = false;
      drag.current = null;
      if (dialog.open) dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [inline]);

  function finishClose() {
    if (!pending.current) return;
    pending.current = false;
    clearTimeout(timer.current);
    latestClose.current();
  }
  function requestClose() {
    if (pending.current) return;
    if (inline || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      latestClose.current();
      return;
    }
    pending.current = true;
    setClosing(true);
    // Animation completion normally dismisses the panel. Cleanup cancels this
    // bounded fallback if a route or breakpoint changes during the animation.
    timer.current = setTimeout(finishClose, CLOSE_FALLBACK_MS);
  }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (pending.current || !event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    ref.current?.setAttribute('data-dragging', '');
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = Math.max(0, event.clientY - start.y);
    ref.current?.style.setProperty('--sheet-drag-y', Math.min(240, distance) + 'px');
    ref.current?.style.setProperty('--sheet-backdrop-opacity', String(Math.max(.2, 1 - distance / 280)));
  }
  function endDrag(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    ref.current?.removeAttribute('data-dragging');
    if (!cancelled && event.clientY - start.y >= 64) requestClose();
    else ref.current?.style.removeProperty('--sheet-drag-y');
    ref.current?.style.removeProperty('--sheet-backdrop-opacity');
  }

  const content = <>
    {!inline && <div className="sheet-handle" aria-hidden="true" onPointerDown={startDrag} onPointerMove={moveDrag}
      onPointerUp={endDragEvent => endDrag(endDragEvent)} onPointerCancel={event => endDrag(event, true)}
      onLostPointerCapture={event => endDrag(event, true)}><span /></div>}
    <header className="dialog-header">
      {leading}
      <div className="dialog-heading">{subtitle && <p className="ui-kicker">{subtitle}</p>}<h2 id={titleId} className="ui-title">{title}</h2></div>
      <button id={closeId} type="button" className="ui-icon-button public-dialog-close" aria-label={closeLabel} onClick={requestClose}><Icon name="close" /></button>
    </header>
    {headerExtra}
    <div className="dialog-body" ref={bodyRef}>{children}</div>
    {footer}
  </>;
  if (inline) return <section id={id} className={`inline-panel ${panelClass}`} aria-labelledby={titleId}>{content}</section>;
  return <dialog ref={ref} id={id} className={`public-dialog ${panelClass}`} aria-labelledby={titleId}
    data-sheet-size={sheetSize}
    data-closing={closing ? 'true' : undefined}
    onAnimationEnd={event => { if (event.target === event.currentTarget && (event.animationName === 'panel-exit' || event.animationName === 'sheet-exit')) finishClose(); }}
    onCancel={event => { event.preventDefault(); requestClose(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestClose();
    }}>{content}</dialog>;
}
