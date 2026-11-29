// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * @file useTableErrorBoundary.ts
 * @input The caller's error content and error reporter
 * @output Exports useTableErrorBoundary and its config type
 * @position Row error-boundary plugin; Table places the boundary inside each
 *   product row it declares
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/core/src/Table/index.ts (exports)
 * - /packages/core/src/Table/useTableErrorBoundary.doc.mjs
 * - /packages/core/src/Table/plugins/errorBoundary/useTableErrorBoundary.test.tsx
 * - /packages/core/src/Table/plugins/errorBoundary/TableRowBoundary.tsx
 * - /packages/cli/assets/templates/blocks/components/Table/ErrorBoundaryHookUsage.tsx
 */

import {useMemo, type ReactNode} from 'react';
import {useCommittedRef} from '../../../hooks/useCommittedRef';
import {
  declareTableFallback,
  type TableRowFallback,
} from '../../tableFallbacks';
import type {TablePlugin} from '../../types';
import {TableFallbackWarning} from '../fallbacks/TableFallbackWarning';
import {TableRowBoundary} from './TableRowBoundary';

export interface UseTableErrorBoundaryConfig<
  T extends Record<string, unknown> = Record<string, unknown>,
> {
  /**
   * The content a failed row shows in place of its cells, whatever it returns;
   * `null` leaves the error cell empty. Without it, the row shows an error icon
   * and a short message. If it throws, the row shows that default.
   */
  renderError?: (error: unknown, item: T) => ReactNode;
  /** Called once for each row failure, after the failed row shows. */
  onError?: (error: unknown, item: T) => void;
}

/**
 * Keeps a Table usable when one row cannot render. A row whose cell throws
 * shows one error cell across its columns, and every other row renders. The
 * row renders its cells again when its item or the columns change.
 *
 * @example
 * ```
 * const errors = useTableErrorBoundary<Order>({
 *   onError: (error, order) => reportError(error, order.id),
 * });
 * <Table data={orders} columns={columns} plugins={{errors}} />
 * ```
 */
export function useTableErrorBoundary<
  T extends Record<string, unknown> = Record<string, unknown>,
>({renderError, onError}: UseTableErrorBoundaryConfig<T> = {}): TablePlugin<T> {
  // A failure reports to the onError of the last committed render, without a
  // new plugin each time the caller passes a new function.
  const onErrorRef = useCommittedRef(onError);
  return useMemo(
    () =>
      declareTableFallback<T>({
        kind: 'row',
        renderError: renderError as TableRowFallback['renderError'],
        report: (error, item) => onErrorRef.current?.(error, item as T),
        Boundary: TableRowBoundary,
        Warning: TableFallbackWarning,
      }),
    [renderError, onErrorRef],
  );
}
