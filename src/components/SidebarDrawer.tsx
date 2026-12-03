import { useEffect, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Sidebar, type SectionId, type SidebarProps } from './Sidebar';
import '../styles/sidebar.css';

interface SidebarDrawerProps extends Omit<SidebarProps, 'className'> {
  open: boolean;
  onClose(): void;
  /** Burger button; focus returns here if the opener left the DOM. */
  returnFocusTo: HTMLElement | null;
}

/** Left slide-in dialog wrapping the Sidebar (shown below 1024px only, via CSS). */
export function SidebarDrawer({ open, ...rest }: SidebarDrawerProps) {
  if (!open) return null;
  return <DrawerBody {...rest} />;
}

function DrawerBody({
  onClose,
  returnFocusTo,
  onNavigate,
  ...sidebarProps
}: Omit<SidebarDrawerProps, 'open'>) {
  const panelRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLElement | null>(returnFocusTo);
  fallbackRef.current = returnFocusTo;

  useFocusTrap(panelRef, true, fallbackRef);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleNavigate(id: SectionId) {
    onNavigate(id);
    onClose();
  }

  return (
    <div className="sidebar-drawer">
      <div className="sidebar-drawer__backdrop" data-testid="sidebar-backdrop" onClick={onClose} />
      <div
        ref={panelRef}
        className="sidebar-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <Sidebar {...sidebarProps} onNavigate={handleNavigate} />
      </div>
    </div>
  );
}
