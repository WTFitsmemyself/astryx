// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file columnReorderPreview.test.ts
 * @input A table with a group row whose one cell spans every column, laid
 *   out in view
 * @output Proof that the preview of the first column copies and dims that
 *   column's own cells only, never a cell that spans several columns
 * @position Testing for columnReorderPreview.ts
 */

import {afterEach, describe, expect, it} from 'vitest';
import {createColumnPreview} from './columnReorderPreview';

const box = (top: number) =>
  DOMRect.fromRect({x: 0, y: top, width: 300, height: 40});

describe("a dragged column's preview", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("copies and dims the column's own cells, and skips a group row's spanning cell", () => {
    const area = document.createElement('div');
    area.innerHTML =
      '<table><thead><tr><th>Name</th><th>Owner</th></tr></thead><tbody>' +
      '<tr><td colspan="2">Group</td></tr>' +
      '<tr><td>Notes</td><td>Ava</td></tr></tbody></table>';
    document.body.append(area);
    area.getBoundingClientRect = () =>
      DOMRect.fromRect({x: 0, y: 0, width: 300, height: 400});
    const table = area.querySelector('table') as HTMLTableElement;
    Array.from(table.rows).forEach((row, index) => {
      row.getBoundingClientRect = () => box(index * 40);
      for (const cell of Array.from(row.cells)) {
        cell.getBoundingClientRect = () => box(index * 40);
      }
    });
    const header = table.tHead?.rows[0].cells[0] as HTMLTableCellElement;
    const preview = createColumnPreview(header, area);
    expect(preview).not.toBeNull();
    const [, copy] = Array.from(area.querySelectorAll('table'));
    expect(
      Array.from(copy.querySelectorAll('th, td'), cell => cell.textContent),
    ).toEqual(['Name', 'Notes']);
    const group = table.tBodies[0].rows[0].cells[0];
    expect(group.style.opacity).toBe('');
    expect(table.tBodies[0].rows[1].cells[0].style.opacity).toBe('0.6');
    preview?.remove();
    expect(table.tBodies[0].rows[1].cells[0].style.opacity).toBe('');
  });
});
