// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file columnReorderPreview.ts
 * @input The header cell of the column a drag picks up, and the Table's
 *   scroll area
 * @output `createColumnPreview`: the drag's preview of a column, a copy of
 *   its cells in the rows in view that follows the pointer along the inline
 *   axis, while the column's own cells dim in place. Both take the reduced
 *   emphasis of a moving item, as a List row's drag shows them
 * @position Internal to columnDrag.ts. It reads the cells once, as the drag
 *   begins, and each pointer move only writes the copy's offset. The cells'
 *   copies are List's preview copies (`inertClone`)
 */

/** The reduced emphasis the dragged column and its preview share. */
const MOVING_OPACITY = '0.6';

import {
  inertClone,
  paintedBackground,
} from '@astryxdesign/core/internal/reorder-mode';

/** A drag's preview of a column. */
export interface ColumnPreview {
  /** Moves the preview `distance` px along the inline axis from its start. */
  move(distance: number): void;
  /** Removes the preview and restores the column's cells. */
  remove(): void;
}

/** A table, section or row without its children, under the preview's copy. */
function shellOf<E extends HTMLElement>(element: E): E {
  const shell = element.cloneNode(false) as E;
  shell.removeAttribute('id');
  shell.removeAttribute('data-testid');
  return shell;
}

/**
 * Makes the preview of the column whose header cell is `header`, in the
 * scroll area `area`, and dims the column's cells. It copies the rows that
 * are in view only. Returns null when the header is not in a table.
 */
export function createColumnPreview(
  header: HTMLTableCellElement,
  area: HTMLElement,
): ColumnPreview | null {
  const table = header.closest('table');
  const layer = table?.parentElement;
  if (table == null || layer == null) {
    return null;
  }
  const index = header.cellIndex;
  const areaBox = area.getBoundingClientRect();
  // In view: inside the scroll area and the window, since a table without
  // a height of its own scrolls with the page.
  const top = Math.max(areaBox.top, 0);
  const bottom = Math.min(
    areaBox.bottom,
    area.ownerDocument.defaultView?.innerHeight ?? areaBox.bottom,
  );
  const rows = Array.from(table.rows).filter(row => {
    const box = row.getBoundingClientRect();
    return box.bottom > top && box.top < bottom;
  });
  // A cell that spans several columns, such as a group row's, is no cell
  // of this column.
  const cells = rows.flatMap(row => {
    const cell = row.cells[index];
    return cell == null || cell.colSpan !== 1 ? [] : [{row, cell}];
  });
  if (cells.length === 0) {
    return null;
  }

  // The copy keeps the table's, its sections' and its rows' own classes, so
  // the cells draw as they do in place.
  const copy = shellOf(table);
  const sections = new Map<Element, HTMLElement>();
  for (const {row, cell} of cells) {
    const section = row.parentElement;
    if (section == null) {
      continue;
    }
    let sectionCopy = sections.get(section);
    if (sectionCopy == null) {
      sectionCopy = shellOf(section as HTMLElement);
      sections.set(section, sectionCopy);
      copy.append(sectionCopy);
    }
    const cellCopy = inertClone(cell);
    if (cellCopy == null) {
      // A cell whose canvas reads back empty: the drag shows no preview.
      return null;
    }
    const rowCopy = shellOf(row);
    rowCopy.style.blockSize = `${row.getBoundingClientRect().height}px`;
    // A pinned cell sticks in place; its copy moves with the preview, and
    // still holds the handle it positions.
    Object.assign(cellCopy.style, {
      position: 'relative',
      insetInlineStart: '',
      insetInlineEnd: '',
      // A windowed row's cell caps its width at 0 to truncate; the copy
      // keeps the cell's own width.
      boxSizing: 'border-box',
      inlineSize: `${cell.getBoundingClientRect().width}px`,
      maxInlineSize: 'none',
    });
    rowCopy.append(cellCopy);
    sectionCopy.append(rowCopy);
  }

  const headerBox = header.getBoundingClientRect();
  const firstBox = cells[0].row.getBoundingClientRect();
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  Object.assign(copy.style, {
    position: 'absolute',
    left: `${headerBox.left - areaBox.left + area.scrollLeft - area.clientLeft}px`,
    top: `${firstBox.top - areaBox.top + area.scrollTop - area.clientTop}px`,
    inlineSize: `${headerBox.width}px`,
    minInlineSize: '0',
    tableLayout: 'fixed',
    margin: '0',
    pointerEvents: 'none',
    zIndex: '3',
    opacity: MOVING_OPACITY,
    translate: '0px 0px',
    willChange: 'translate',
  });
  copy.style.backgroundColor = paintedBackground(table);
  layer.append(copy);

  const dimmed = cells.map(({cell}) => [cell, cell.style.opacity] as const);
  for (const [cell] of dimmed) {
    cell.style.opacity = MOVING_OPACITY;
  }

  return {
    move: distance => {
      copy.style.translate = `${distance}px 0px`;
    },
    remove: () => {
      copy.remove();
      for (const [cell, opacity] of dimmed) {
        cell.style.opacity = opacity;
      }
    },
  };
}
