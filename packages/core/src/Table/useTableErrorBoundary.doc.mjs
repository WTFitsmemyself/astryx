// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file useTableErrorBoundary.doc.mjs
 * @input Error content and an error reporter for Table rows
 * @output Consumer documentation for useTableErrorBoundary
 * @position Discoverable Table plugin documentation
 */

/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export const docs = {
  name: 'useTableErrorBoundary',
  displayName: 'useTableErrorBoundary',
  subComponentOf: 'Table',
  description:
    'Keep a Table usable when one row cannot render. A row whose cell throws shows one error cell across its columns, with an error icon and a short message, and every other row renders. The failed row keeps its place and its row state, and renders its cells again when its item or the columns change.',
  usage: {
    description:
      'Call useTableErrorBoundary<T>({renderError, onError}) and pass the result to <Table plugins={{errors}} />. Both options are optional. renderError(error, item) replaces the default error content with whatever it returns, so null leaves the error cell empty; if it throws, the row shows the default. onError(error, item) runs once for each failure, after the failed row shows, so you can report it; Table calls the function of the last committed render. Keep renderError, your columns and your row objects stable while they do not change: a new renderError re-renders the rows, and new column objects or a new object for a failed row retry that row, which reports it again. The boundary covers rendering the cells of a row, including a cell that suspends and then fails; it does not cover event handlers, requests or an expanded row detail panel. With row windowing, a failed row that scrolls out and back in renders its cells again, and reports again if it fails again. With column windowing, the error cell spans the row as a row gap does. A failed row is not announced; its message is part of the table content. Combine it with useTableCellPlaceholder to show placeholders for cells that are still loading. In children mode the plugin does nothing and warns in development.',
  },
  props: [
    {
      name: 'renderError',
      type: '(error: unknown, item: T) => ReactNode',
      required: false,
      description:
        'Content a failed row shows across its columns, whatever it returns (null leaves the cell empty). Without it, an error icon and a short message. If it throws, the default shows.',
    },
    {
      name: 'onError',
      type: '(error: unknown, item: T) => void',
      required: false,
      description:
        'Called once for each row failure, after the failed row shows. Table calls the function of the last committed render.',
    },
  ],
};

/** @type {import('@astryxdesign/cli/authoring').ComponentTranslationDoc} */
export const docsDense = {
  description:
    'TablePlugin<T>: a row whose cell throws shows one error cell across its columns; other rows render. Retries when the item or columns change. Not announced.',
  propDescriptions: {
    renderError:
      '(error, item) => ReactNode replacing the default icon and message. Keep it stable.',
    onError:
      '(error, item) => void, once per failure, after the failed row shows.',
  },
};
