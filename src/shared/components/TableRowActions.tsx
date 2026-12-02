import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './TableRowActions.css';

export type TableRowAction = {
  key: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
};

export function TableRowActions({
  actions,
}: {
  actions: TableRowAction[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const visibleActions = actions.length > 3 ? actions.slice(0, 2) : actions;
  const overflowActions = actions.length > 3 ? actions.slice(2) : [];

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setMenuOpen(false);
      setMenuPosition(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setMenuPosition(null);
      menuTriggerRef.current?.focus();
    };
    const closeOnViewportChange = () => {
      setMenuOpen(false);
      setMenuPosition(null);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('scroll', closeOnViewportChange, true);
    window.addEventListener('resize', closeOnViewportChange);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', closeOnViewportChange, true);
      window.removeEventListener('resize', closeOnViewportChange);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!tooltip) return undefined;
    const dismissTooltip = () => setTooltip(null);
    window.addEventListener('scroll', dismissTooltip, true);
    window.addEventListener('resize', dismissTooltip);
    return () => {
      window.removeEventListener('scroll', dismissTooltip, true);
      window.removeEventListener('resize', dismissTooltip);
    };
  }, [tooltip]);

  function showTooltip(target: HTMLButtonElement, label: string) {
    const bounds = target.getBoundingClientRect();
    setTooltip({ label, x: bounds.left + bounds.width / 2, y: bounds.top - 8 });
  }

  function selectAction(action: TableRowAction) {
    setMenuOpen(false);
    setMenuPosition(null);
    action.onSelect();
  }

  function toggleMenu() {
    if (menuOpen) {
      setMenuOpen(false);
      setMenuPosition(null);
      return;
    }

    const trigger = menuTriggerRef.current;
    if (!trigger) return;
    const bounds = trigger.getBoundingClientRect();
    const menuHeight = overflowActions.length * 38 + 10;
    const above = bounds.bottom + menuHeight + 4 > window.innerHeight;
    const width = Math.min(200, window.innerWidth - 16);
    const left = Math.max(8, Math.min(bounds.right - width, window.innerWidth - width - 8));
    setMenuPosition({ left, top: above ? bounds.top - 4 : bounds.bottom + 4, above });
    setTooltip(null);
    setMenuOpen(true);
  }

  return (
    <>
    <div className="table-row-actions" ref={containerRef}>
      {visibleActions.map((action) => (
        <button
          aria-label={action.label}
          className="table-row-actions__button"
          disabled={action.disabled}
          key={action.key}
          onClick={() => selectAction(action)}
          onBlur={() => setTooltip(null)}
          onFocus={(event) => showTooltip(event.currentTarget, action.label)}
          onMouseEnter={(event) => showTooltip(event.currentTarget, action.label)}
          onMouseLeave={() => setTooltip(null)}
          type="button"
        >
          {action.icon}
        </button>
      ))}
      {overflowActions.length > 0 && (
        <div className="table-row-actions__overflow">
          <button
            ref={menuTriggerRef}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Thêm thao tác"
            className="table-row-actions__button"
            onClick={toggleMenu}
            onBlur={() => setTooltip(null)}
            onFocus={() => setTooltip(null)}
            onMouseEnter={() => setTooltip(null)}
            onMouseLeave={() => setTooltip(null)}
            type="button"
          >
            <i className="fa-regular fa-ellipsis" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
    {tooltip && createPortal(
      <div
        className="table-row-actions__tooltip"
        role="tooltip"
        style={{ left: tooltip.x, top: tooltip.y }}
      >
        {tooltip.label}
      </div>,
      document.body,
    )}
    {menuOpen && menuPosition && createPortal(
      <div
        className={`table-row-actions__menu${menuPosition.above ? ' table-row-actions__menu--above' : ''}`}
        ref={menuRef}
        role="menu"
        style={{ left: menuPosition.left, top: menuPosition.top }}
      >
        {overflowActions.map((action) => (
          <button
            className="table-row-actions__menu-item"
            disabled={action.disabled}
            key={action.key}
            onClick={() => selectAction(action)}
            role="menuitem"
            type="button"
          >
            <span className="table-row-actions__menu-icon" aria-hidden="true">{action.icon}</span>
            <span>{action.label}</span>
          </button>
        ))}
      </div>,
      document.body,
    )}
    </>
  );
}
