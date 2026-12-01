import { useRef } from 'react';
import { Icon } from '../../icons.jsx';

export function SearchInput({
  value = '',
  onChange,
  onClear,
  onSearch,
  placeholder = 'Search...',
  ariaLabel,
  className = '',
  autoFocus = false,
  id,
  name,
  disabled = false,
  wrapperStyle,
  style,
  ...props
}) {
  const inputRef = useRef(null);

  const handleClear = () => {
    if (onChange) {
      onChange({ target: { value: '' } });
    }
    if (onClear) {
      onClear();
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSearchClick = () => {
    if (onSearch) {
      onSearch(value);
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && value) {
      e.stopPropagation();
      handleClear();
    } else if (e.key === 'Enter') {
      if (onSearch) {
        onSearch(value);
      }
    }
  };

  const hasValue = Boolean(value && String(value).length > 0);

  return (
    <div
      className={`search-box ${hasValue ? 'has-value' : ''} ${className}`.trim()}
      style={wrapperStyle}
    >
      <input
        ref={inputRef}
        type="search"
        id={id}
        name={name}
        className="search-box-input"
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        autoFocus={autoFocus}
        disabled={disabled}
        style={style}
        {...props}
      />
      <div className="search-box-actions">
        {hasValue && (
          <button
            type="button"
            className="search-box-clear"
            onClick={handleClear}
            title="Clear search"
            aria-label="Clear search"
            tabIndex={0}
          >
            <Icon name="clear" size={13} />
          </button>
        )}
        <button
          type="button"
          className="search-box-btn"
          onClick={handleSearchClick}
          title="Search"
          aria-label="Search"
          tabIndex={-1}
        >
          <Icon name="search" size={17} />
        </button>
      </div>
    </div>
  );
}

export default SearchInput;
