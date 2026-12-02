import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './TableControls.css';

type PopoverProps = {
  label: string;
  icon: string;
  className: string;
  panelWidth: number;
  estimatedHeight: number;
  children: (close: () => void) => ReactNode;
};

type PopoverPosition = { left: number; top: number; above: boolean };

function TablePopover({ label, icon, className, panelWidth, estimatedHeight, children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerContainerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;

    const close = () => {
      setOpen(false);
      setPosition(null);
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerContainerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      close();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      triggerRef.current?.focus();
    };
    const closeOnViewportChange = (event: Event) => {
      if (event.target instanceof Node && panelRef.current?.contains(event.target)) return;
      close();
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('scroll', closeOnViewportChange, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', closeOnViewportChange, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  function toggle() {
    if (open) {
      setOpen(false);
      setPosition(null);
      return;
    }
    const bounds = triggerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const width = Math.min(panelWidth, window.innerWidth - 16);
    const left = Math.max(8, Math.min(bounds.right - width, window.innerWidth - width - 8));
    const above = bounds.bottom + estimatedHeight + 8 > window.innerHeight;
    setPosition({ left, top: above ? bounds.top - 8 : bounds.bottom + 8, above });
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setPosition(null);
  }

  return (
    <>
      <div className="table-control-popover-trigger" ref={triggerContainerRef}>
        <button aria-expanded={open} aria-haspopup="dialog" className="table-control-button" onClick={toggle} ref={triggerRef} type="button">
          <i className={icon} aria-hidden="true" />
          <span>{label}</span>
        </button>
      </div>
      {open && position && createPortal(
        <div
          className={`table-control-popover ${className}${position.above ? ' table-control-popover--above' : ''}`}
          ref={panelRef}
          role="dialog"
          style={{ left: position.left, top: position.top }}
        >
          {children(close)}
        </div>,
        document.body,
      )}
    </>
  );
}

export function TableFilterPopover({ children }: { children: ReactNode }) {
  return (
    <TablePopover className="table-filter-popover" estimatedHeight={230} icon="fa-solid fa-filter" label="Bộ lọc" panelWidth={440}>
      {() => children}
    </TablePopover>
  );
}

export type TableColumnOption = { key: string; label: string };
export type TableColumnSettings = { order: string[]; visibleKeys: string[] };

export function ColumnSettingsPopover({
  columns,
  order,
  visibleKeys,
  onSave,
}: {
  columns: TableColumnOption[];
  order: string[];
  visibleKeys: string[];
  onSave: (settings: TableColumnSettings) => void;
}) {
  return (
    <TablePopover className="column-settings-popover" estimatedHeight={390} icon="fa-solid fa-objects-column" label="Thiết lập cột" panelWidth={350}>
      {(close) => (
        <ColumnSettingsEditor
          columns={columns}
          initialOrder={order}
          initialVisibleKeys={visibleKeys}
          onSave={(settings) => { onSave(settings); close(); }}
        />
      )}
    </TablePopover>
  );
}

function ColumnSettingsEditor({
  columns,
  initialOrder,
  initialVisibleKeys,
  onSave,
}: {
  columns: TableColumnOption[];
  initialOrder: string[];
  initialVisibleKeys: string[];
  onSave: (settings: TableColumnSettings) => void;
}) {
  const allKeys = columns.map((column) => column.key);
  const [draftOrder, setDraftOrder] = useState(() => [...initialOrder.filter((key) => allKeys.includes(key)), ...allKeys.filter((key) => !initialOrder.includes(key))]);
  const [draftVisibleKeys, setDraftVisibleKeys] = useState(() => new Set(initialVisibleKeys.filter((key) => allKeys.includes(key))));
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const allChecked = allKeys.length > 0 && allKeys.every((key) => draftVisibleKeys.has(key));
  const allIndeterminate = draftVisibleKeys.size > 0 && !allChecked;
  const allCheckboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (allCheckboxRef.current) allCheckboxRef.current.indeterminate = allIndeterminate;
  }, [allIndeterminate]);

  function toggleColumn(key: string) {
    setDraftVisibleKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function moveColumn(event: DragEvent<HTMLLabelElement>, targetKey: string) {
    event.preventDefault();
    if (!draggedKey || draggedKey === targetKey) return;
    setDraftOrder((current) => {
      const next = current.filter((key) => key !== draggedKey);
      const targetIndex = next.indexOf(targetKey);
      next.splice(targetIndex, 0, draggedKey);
      return next;
    });
    setDraggedKey(null);
  }

  function reset() {
    setDraftOrder(allKeys);
    setDraftVisibleKeys(new Set(allKeys));
  }

  return (
    <>
      <div className="column-settings__list">
        <label className="column-settings__row column-settings__row--all">
          <span aria-hidden="true" className="column-settings__handle"><i className="fa-solid fa-bars" /></span>
          <span className="column-settings__checkbox-cell">
            <input checked={allChecked} onChange={() => setDraftVisibleKeys(allChecked ? new Set() : new Set(allKeys))} ref={allCheckboxRef} type="checkbox" />
            <span>Tất cả</span>
          </span>
        </label>
        {draftOrder.map((key) => {
          const column = columns.find((item) => item.key === key);
          if (!column) return null;
          return (
            <label
              className={`column-settings__row${draggedKey === key ? ' column-settings__row--dragging' : ''}`}
              draggable
              key={key}
              onDragEnd={() => setDraggedKey(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => moveColumn(event, key)}
              onDragStart={(event) => { setDraggedKey(key); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', key); }}
            >
              <span aria-hidden="true" className="column-settings__handle"><i className="fa-solid fa-bars" /></span>
              <span className="column-settings__checkbox-cell">
                <input checked={draftVisibleKeys.has(key)} onChange={() => toggleColumn(key)} type="checkbox" />
                <span>{column.label}</span>
              </span>
            </label>
          );
        })}
      </div>
      <footer className="column-settings__footer">
        <button className="column-settings__reset" onClick={reset} type="button">Đặt lại mặc định</button>
        <button className="column-settings__save" onClick={() => onSave({ order: draftOrder, visibleKeys: [...draftVisibleKeys] })} type="button">Lưu lại</button>
      </footer>
    </>
  );
}
