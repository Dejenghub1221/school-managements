import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../../icons.jsx';

export function ActionSelectMenu({
  items = [],
  header = 'Actions',
  placeholder = '--- Select ---',
  ariaLabel = 'Select action'
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, dropUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 212;
    const estimatedHeight = Math.min(340, items.length * 40 + 44);
    const spaceBelow = window.innerHeight - rect.bottom;
    const dropUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    const top = dropUp ? rect.top - 6 : rect.bottom + 6;
    setCoords({ top, left, dropUp });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = e => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKey = e => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  return (
    <div className="action-select-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`action-select-trigger ${open ? 'open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen(prev => !prev)}
      >
        <span className="action-select-placeholder">{placeholder}</span>
        <svg
          className="action-select-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={ariaLabel}
            className={`action-select-menu ${coords.dropUp ? 'drop-up' : ''}`}
            style={{
              top: coords.top,
              left: coords.left,
              transform: coords.dropUp ? 'translateY(-100%)' : 'none'
            }}
          >
            {header && <div className="action-select-menu-head">{header}</div>}
            {items.map((item, idx) => {
              if (item.divider) {
                return <div key={`div-${idx}`} className="action-select-divider" role="separator" />;
              }
              const toneClass = item.tone ? `tone-${item.tone}` : 'tone-neutral';
              return (
                <button
                  key={item.key || item.label}
                  type="button"
                  role="menuitem"
                  className={`action-select-option ${toneClass}`}
                  disabled={item.disabled}
                  title={item.title || item.label}
                  onClick={() => {
                    if (item.disabled) return;
                    setOpen(false);
                    item.onClick?.();
                  }}
                >
                  {item.icon && (
                    <span className="action-select-option-icon" aria-hidden="true">
                      <Icon name={item.icon} />
                    </span>
                  )}
                  <span className="action-select-option-label">{item.label}</span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
