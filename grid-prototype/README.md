# DHGrid: a Handsontable-free grid prototype for DataHarmonizer

A React grid with a Handsontable-compatible adapter (`HotShim`) so that
`lib/DataHarmonizer.js` can swap `new Handsontable(root, settings)` for
`new HotShim(root, settings)` with few other changes. Scope: one schema, one
tab, one class.

## Layout

- `src/GridModel.js` raw record rows plus a derived view (hidden rows removed,
  sort applied). Every public API uses physical (record) row numbers.
- `src/HotShim.jsx` the subset of the Handsontable API that DataHarmonizer calls
  (settings, hooks, getData/setDataAtCell, alter, hiddenRows/hiddenColumns
  plugins, selection, undo/redo, context menu).
- `src/DHGrid.jsx` React view: virtual rows, sticky nested header, frozen
  columns, keyboard, TSV copy/paste, column resize, header-click sort.
- `src/PagedModel.js` the same model over a paged source (count/fetch/save),
  for very large tables or a database API.
- `src/editors.jsx` text, key-value select (shows label, stores value),
  multi-select, date/datetime/time editors (Flatpickr). Menus of more than
  100 items draw only the rows in view, so a picklist of thousands opens and
  filters quickly.
- `src/FilterMenu.jsx` a column's header filter menu, as in Handsontable:
  a condition (is empty, is equal to, begins with, contains...) and a tick
  list of the column's values with counts, picklists by label, applied with
  OK. It is off unless a column has `filter: true`. It reads and writes the
  `filters` plugin's conditions (`setColumnFilter`, `getColumnFilter`,
  `valueList`), so filters set or cleared in code show in the menu too.
  Filtered rows leave the visual rows; hidden rows stay separate. In paged
  mode the conditions go to the source as its filter, and the value list
  comes from the source's optional `distinct()`.
- `src/columns.js` column definitions from DataHarmonizer's getColumns() output.
- `demo/` the Influenza class with a toolbar; `demo/validator.js` is a
  stand-in for DataHarmonizer's Validator, kept outside the grid. The grid
  gives it rows (`hot.rowsIn('shown' | 'all')`) and steps through its invalid
  cells with the same code as search (`hot.stepThrough(cells, dir, {scope})`,
  where scope 'all' shows a hidden row before selecting it). Both center the
  cell they step to when it is off screen, and scroll smoothly with
  `{smooth: true}`; `hot.scrollToCell(row, col, {align, smooth})` does the
  same for any cell;
  `demo/validationTip.js` shows the selected cell's message below it, or
  above it when there is no room, using `hot.getCell()`,
  `hot.getActiveEditor().getBoxes()` and `hot.getViewportRect()`;
  `demo/simServer.js` a simulated million-record server.
- `scripts/export_class.py` exports one class of a schema.json for the demo.

## Commands

    npm install
    npm run dev      # demo at http://localhost:5173
    npm test         # Vitest + jsdom
    npm run build    # static demo in dist/ (serve it; Chrome won't load
                     # its module script from file://)
    npm run build:single  # one self-contained dist-single/index.html
                          # that opens from disk, no web server

`build:single` uses vite-plugin-singlefile (MIT) to inline all JavaScript
and CSS, including React and the schema JSON, into index.html. The same
approach works for the full DataHarmonizer as long as schemas are bundled
or loaded as a plain script, since fetch() of a local file is blocked too.
