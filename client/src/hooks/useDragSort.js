import { useRef, useState } from 'react';
import { moveItem } from '../utils/list';

/**
 * Drag-and-drop reordering with the browser's built-in HTML5 drag events (no library).
 * Spread `getItemProps(index)` on each row. Up/down buttons remain as a keyboard-friendly fallback.
 */
export function useDragSort(items, onReorder) {
  const dragIndex = useRef(null);
  const [overIndex, setOverIndex] = useState(null);

  const getItemProps = (index) => ({
    draggable: true,
    onDragStart: (e) => {
      dragIndex.current = index;
      e.dataTransfer.effectAllowed = 'move';
    },
    onDragOver: (e) => {
      e.preventDefault(); // required to allow dropping
      if (overIndex !== index) setOverIndex(index);
    },
    onDrop: (e) => {
      e.preventDefault();
      if (dragIndex.current !== null) onReorder(moveItem(items, dragIndex.current, index), index);
      dragIndex.current = null;
      setOverIndex(null);
    },
    onDragEnd: () => {
      dragIndex.current = null;
      setOverIndex(null);
    },
    'data-drag-over': overIndex === index && dragIndex.current !== index ? 'true' : undefined,
  });

  return { getItemProps };
}
