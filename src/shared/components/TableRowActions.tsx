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
  const [tooltip, setTooltip] = useState<{ label: string; x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const visibleActions = actions.length > 3 ? actions.slice(0, 2) : actions;
  const overflowActions = actions.length > 3 ? actions.slice(2) : [];

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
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
    action.onSelect();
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
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Thêm thao tác"
            className="table-row-actions__button"
            onClick={() => setMenuOpen((open) => !open)}
            onBlur={() => setTooltip(null)}
            onFocus={(event) => showTooltip(event.currentTarget, 'Thêm thao tác')}
            onMouseEnter={(event) => showTooltip(event.currentTarget, 'Thêm thao tác')}
            onMouseLeave={() => setTooltip(null)}
            type="button"
          >
            <i className="fa-regular fa-ellipsis" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div className="table-row-actions__menu" role="menu">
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
            </div>
          )}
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
    </>
  );
}
