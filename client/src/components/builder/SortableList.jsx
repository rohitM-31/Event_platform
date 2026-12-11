import { useDragSort } from '../../hooks/useDragSort';
import { moveItem } from '../../utils/list';

/**
 * A reorderable list of rows (drag handle + up/down buttons + custom content and actions).
 * Used for landing page sections and registration form fields.
 */
export function SortableList({ items, onReorder, selectedIndex, onSelect, renderRow, renderActions }) {
  const { getItemProps } = useDragSort(items, (next, newIndex) => {
    onReorder(next);
    onSelect?.(newIndex);
  });

  const move = (from, to) => {
    onReorder(moveItem(items, from, to));
    if (selectedIndex === from) onSelect?.(to);
    else if (selectedIndex === to) onSelect?.(from);
  };

  return (
    <ul className="sortable">
      {items.map((item, index) => (
        <li
          key={item._id}
          className={`sortable__row ${selectedIndex === index ? 'is-selected' : ''}`}
          {...getItemProps(index)}
        >
          <span className="sortable__handle" title="Drag to reorder" aria-hidden>
            ⠿
          </span>
          <button type="button" className="sortable__main" onClick={() => onSelect?.(index)}>
            {renderRow(item, index)}
          </button>
          <div className="sortable__actions">
            {renderActions?.(item, index)}
            <button type="button" className="icon-btn" aria-label="Move up" disabled={index === 0} onClick={() => move(index, index - 1)}>
              ↑
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Move down"
              disabled={index === items.length - 1}
              onClick={() => move(index, index + 1)}
            >
              ↓
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
