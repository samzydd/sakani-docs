"use client";

import { useState } from "react";
import { DataGridBlock, type DataGridGroup } from "@sakaniui/react/blocks";
import { PageHeader } from "@/components/docs/page-header";
import { ComponentPreview } from "@/components/docs/component-preview";
import { PropsTable } from "@/components/docs/props-table";
import { BlockSource } from "@/components/docs/block-source";
import { Pager } from "@/components/docs/pager";
import { LAUNCH_DEMO, LAUNCH_GROUPS } from "@/lib/data-grid-demo";

const PERIODS = `import { DataGridBlock } from '@sakaniui/react/blocks';

<DataGridBlock
  title="SaaS Revenue"
  periods={["Jan '25", "Feb '25", "Mar '25"]}
  groups={[
    {
      label: 'Inbound',
      tone: 'green',
      rows: [
        { label: 'Inbound leads (initial)', formula: '100', values: ['100', '103', '106'] },
        { label: 'Inbound lead growth', type: 'percent', formula: '3%', values: ['3%', '3%', '3%'] },
      ],
    },
    {
      label: 'Sales assumptions',
      rows: [{ label: 'ACV', type: 'currency', formula: '$15,000', values: ['$15,000', '$15,000', '$15,000'] }],
    },
  ]}
/>`;

const SELECTABLE = `<DataGridBlock
  selectable
  defaultSelected={['Meeting demo', 'ACV']}   // row ids (a row's id defaults to its label)
  onSelectionChange={(ids) => setSelected(ids)}
/>`;

const STEPPER = `<DataGridBlock periodStepper defaultVisiblePeriods={4} />`;

const COLUMNS = `import { Avatar, Badge, Button } from '@sakaniui/react';
import { DataGridBlock, DataGridSparkline } from '@sakaniui/react/blocks';

<DataGridBlock
  title="Q3 launch plan"
  labelHeader="Task"
  selectable
  columns={[
    { key: 'owner', header: 'Owner', width: 220 },
    { key: 'status', header: 'Status', width: 140 },
    { key: 'progress', header: 'Progress', width: 160, align: 'right' },
    { key: 'action', header: '', width: 100, align: 'right' },
  ]}
  groups={[
    {
      label: 'Design',
      tone: 'green',
      rows: [
        {
          label: 'Landing page',
          description: 'Final copy and visuals',
          cells: {
            owner: <><Avatar size="sm" src="/amara.jpg" alt="" /> Amara Okafor</>,
            status: <Badge variant="success" emphasis="subtle">Done</Badge>,
            progress: <DataGridSparkline data={[10, 30, 25, 60, 70, 100]} aria-label="Progress: 100%" />,
            action: <Button variant="secondary" size="sm">Open</Button>,
          },
        },
      ],
    },
  ]}
/>`;

const REORDER = `const [groups, setGroups] = useState(initialGroups);

<DataGridBlock
  columns={columns}
  groups={groups}
  reorderable                      // a handle on every row: drag it, or Tab to it and press ↑ / ↓
  onReorder={setGroups}            // the new groups, rows moved inside or between them
  reorderableColumns               // a handle on each column header: drag it, or ← / →
  onColumnsReorder={(keys) => save(keys)}
/>`;

const WITHIN = `<DataGridBlock reorderable reorderAcrossGroups={false} />   // each row stays in its own group`;

const PROPS = [
  { name: "title", type: "string", description: "The title bar's heading." },
  { name: "groups", type: "DataGridGroup[]", description: "The groups, as { label, tone?, rows }. A row is { id?, label, description?, type?, formula?, values?, cells? }. Ships with a sample model; pass your own." },
  { name: "periods", type: "string[]", description: "Periods mode: the period columns, for example [\"Jan '25\", \"Feb '25\"]. Each row's values follow this order." },
  { name: "columns", type: "{ key, header, width?, align? }[]", description: "Columns mode: the columns after the label column. When set, rows use cells (keyed by column key) and there is no formula column." },
  { name: "labelHeader / formulaHeader", type: "string", default: "'Inputs' / 'Formula'", description: "The headers of the label column and, in periods mode, the formula column." },
  { name: "selectable", type: "boolean", default: "false", description: "Adds a checkbox column with select-all (indeterminate when only some rows are on). A click anywhere on a row toggles it; buttons, links and inputs inside a cell keep their own click." },
  { name: "defaultSelected / onSelectionChange", type: "string[] / (ids) => void", description: "The row ids selected at first, and a callback with the selected ids." },
  { name: "periodStepper", type: "boolean", default: "false", description: "Periods mode: a − / + control in the search row that shows fewer or more period columns." },
  { name: "defaultVisiblePeriods", type: "number", description: "Periods mode: how many periods show at first. Defaults to all of them." },
  { name: "reorderable", type: "boolean", default: "false", description: "Adds a drag handle to every row. Drag it, or focus it and press ↑ / ↓. Searching turns it off, because the visible rows are not the whole list." },
  { name: "reorderAcrossGroups", type: "boolean", default: "true", description: "With reorderable: whether a row can move into another group. Dropping on a group's header puts the row at the top of that group." },
  { name: "onReorder", type: "(groups) => void", description: "Called with the new groups after a row moves. The block keeps the order itself too; a new groups array starts again." },
  { name: "reorderableColumns", type: "boolean", default: "false", description: "Adds a drag handle to each value column header (periods or columns): drag it, or focus it and press ← / →. The label and formula columns stay put." },
  { name: "onColumnsReorder", type: "(keys) => void", description: "Called with the new column order: the period labels, or the column keys." },
  { name: "state", type: "'default' | 'loading' | 'empty'", default: "'default'", description: "The loading and empty states the Figma block ships with." },
  { name: "searchPlaceholder", type: "string", description: "The search row's placeholder. Typing filters the rows; a group with no match disappears." },
  { name: "scenario / onScenarioClick", type: "string | null / () => void", description: "The picker at the end of the search row. null hides it." },
  { name: "maxHeight", type: "string | number", description: "Caps the height: the rows scroll under a sticky header, and the periods scroll sideways under the sticky columns." },
];

/** The launch plan with its rows kept here, and a readout of the order the page would save. */
function ReorderDemo() {
  const [groups, setGroups] = useState<DataGridGroup[]>(LAUNCH_GROUPS);
  return (
    <div className="flex w-full flex-col gap-3 p-6">
      <DataGridBlock {...LAUNCH_DEMO} groups={groups} onReorder={setGroups} reorderable reorderableColumns />
      <p className="text-center font-mono text-xs text-ink-muted" aria-live="polite">
        {groups.map((g) => `${g.label}: ${g.rows.map((r) => r.label).join(", ") || "(empty)"}`).join(" · ")}
      </p>
    </div>
  );
}

export default function DataGridBlockPage() {
  return (
    <article>
      <PageHeader title="Data Grid" description="A spreadsheet-style table: groups, a formula beside every value, any node in a cell, and rows and columns you can drag." />
      <p className="mb-8 max-w-3xl text-sm text-ink-muted">
        Built from <code>Checkbox</code>, <code>Button</code>, <code>IconButton</code>, <code>EmptyState</code> and <code>Skeleton</code>. Use it for models,
        forecasts and scenarios (a label, a formula and one value per period), or, with <code>columns</code>, for anything else: tasks, accounts, people.
        Rows share the same gliding hover highlight as <code>Table</code> and the menus, drawn over the sticky columns too.
      </p>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Periods</h2>
          <p className="mb-3 max-w-3xl text-sm text-ink-muted">
            The default: a label, a formula and one value per period, in colour-coded groups. The label and formula columns stay put while the periods scroll
            sideways, and typing in the search row filters the rows (try <code>booked</code>). A group with no match disappears.
          </p>
          <ComponentPreview code={PERIODS} fullBleed>
            <div className="w-full p-6"><DataGridBlock /></div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Select rows</h2>
          <p className="mb-3 max-w-3xl text-sm text-ink-muted">
            <code>selectable</code> adds a checkbox column with select-all. Click anywhere on a row to toggle it: a button, a link or an input inside a cell keeps its own click,
            and dragging to select text does not toggle.
          </p>
          <ComponentPreview code={SELECTABLE} fullBleed>
            <div className="w-full p-6"><DataGridBlock selectable defaultSelected={["Meeting demo", "ACV"]} /></div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Period stepper</h2>
          <p className="mb-3 max-w-3xl text-sm text-ink-muted">
            <code>periodStepper</code> puts a − / + control in the search row. Press + to show another period, − to hide one.
          </p>
          <ComponentPreview code={STEPPER} fullBleed>
            <div className="w-full p-6"><DataGridBlock periodStepper defaultVisiblePeriods={4} /></div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Not only numbers</h2>
          <p className="mb-3 max-w-3xl text-sm text-ink-muted">
            Pass <code>columns</code> and give each row <code>cells</code>, one per column key. A cell is any node: text, a <code>Badge</code>, an <code>Avatar</code>, a{" "}
            <code>Button</code>, or <code>DataGridSparkline</code> for a small trend line. A row can carry a <code>description</code> under its label.
          </p>
          <ComponentPreview code={COLUMNS} fullBleed>
            <div className="w-full p-6"><DataGridBlock {...LAUNCH_DEMO} selectable /></div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Drag and drop</h2>
          <p className="mb-3 max-w-3xl text-sm text-ink-muted">
            <code>reorderable</code> adds a handle to every row (it shows on hover, and always on touch screens). Drag a row inside its group or into another one; a soft
            beam shows where it will land. It grows from its middle to both ends, with a flash and two sparks, and glides from gap to gap as you move. Dropping on a
            group&apos;s header puts the row at the top of that group, so an emptied group can be filled again. <code>reorderableColumns</code> does the same for the value columns,
            with a handle in each header. The line under the grid shows what <code>onReorder</code> would save.
          </p>
          <ComponentPreview code={REORDER} fullBleed>
            <ReorderDemo />
          </ComponentPreview>
          <p className="mb-3 mt-4 max-w-3xl text-sm text-ink-muted">
            To keep each row in its own group, turn off <code>reorderAcrossGroups</code>:
          </p>
          <ComponentPreview code={WITHIN} fullBleed>
            <div className="w-full p-6"><DataGridBlock reorderable reorderAcrossGroups={false} /></div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Accessibility</h2>
          <ul className="max-w-3xl list-disc space-y-1.5 pl-5 text-sm text-ink-muted">
            <li>The drag handle is also the keyboard path: <kbd>Tab</kbd> to it and press <kbd>↑</kbd> / <kbd>↓</kbd> to move the row one place (into the next group at the edge), or <kbd>←</kbd> / <kbd>→</kbd> on a column header. Focus stays on the handle.</li>
            <li>Every move is announced in a polite live region (for example &ldquo;Usage export moved to Design, position 2 of 3&rdquo;).</li>
            <li>The select-all checkbox is indeterminate when only some rows are on, and each row&apos;s checkbox is labelled with the row.</li>
            <li>With reduced motion the drop beam simply appears, with no growing, sparks or breathing, and the row you hold stays faded so you can still see it.</li>
            <li>The grid scrolls as a labelled region you can reach with the keyboard, and the header stays visible while the rows scroll.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Props</h2>
          <PropsTable rows={PROPS} />
        </section>

        <BlockSource blocks={["DataGridBlock"]} />
      </div>

      <Pager current="/docs/blocks/data-grid" />
    </article>
  );
}
