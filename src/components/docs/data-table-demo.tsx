"use client";

/**
 * The Data Table block with portrait photos, for the docs preview only.
 *
 * The published DataTableBlock ships initials-only sample rows (it is a copy-and-edit
 * composition), so this is a copy of its source with `avatarSrc` added to the sample
 * data. Keep it in step with src/blocks/DataTableBlock/DataTableBlock.tsx in the library.
 */

import React from "react";
import {
  Avatar, Badge, Button, EmptyState, FilterChip, Input, Pagination, Skeleton, Table,
  type TableColumn,
} from "@sakaniui/react";
import {
  IconColumns3 as Columns3, IconDots as MoreHorizontal, IconDownload as Download,
  IconPlus as Plus, IconSearch as Search, IconTrash as Trash, IconUserPlus as UserPlus,
} from "@sakaniui/react/icons";
import styles from "./data-table-demo.module.css";

type DataTableBlockState =
  | 'default' | 'filtered' | 'bulk' | 'loading' | 'empty' | 'error';

/* ------------------------------------------------------------------ *
 * Sample data — replace with your own
 * ------------------------------------------------------------------ */
interface Member {
  name: string;
  email: string;
  status: 'Active' | 'Pending' | 'Failed';
  role: string;
  amount: string;
  /** Portrait shown in the Name column; initials when missing. */
  avatarSrc?: string;
  /** Presentational column — no underlying value. */
  actions?: never;
}

const MEMBERS: Member[] = [
  { name: 'Olivia Rhye',  email: 'olivia@sakani.com',  status: 'Active',  role: 'Admin',  amount: '$10.00', avatarSrc: '/blocks/avatars/activity-chidi-duru.jpg' },
  { name: 'Daniel Osei',  email: 'daniel@sakani.com',  status: 'Pending', role: 'Viewer', amount: '$20.00', avatarSrc: '/blocks/avatars/activity-amara-kalu.jpg' },
  { name: 'Amara Chen',   email: 'amara@sakani.com',   status: 'Active',  role: 'Member', amount: '$10.00', avatarSrc: '/blocks/avatars/share-chloe-wu.jpg' },
  { name: 'Priya Raman',  email: 'priya@sakani.com',   status: 'Failed',  role: 'Viewer', amount: '$0.00', avatarSrc: '/blocks/avatars/activity-ravi-menon.jpg' },
  { name: 'Marcus Reid',  email: 'marcus@sakani.com',  status: 'Active',  role: 'Admin',  amount: '$32.00', avatarSrc: '/blocks/avatars/activity-jade-silva.jpg' },
  { name: 'Zara Ali',     email: 'zara@sakani.com',    status: 'Active',  role: 'Member', amount: '$18.00', avatarSrc: '/blocks/avatars/share-owner.jpg' },
  { name: 'Tom Whitfield',email: 'tom@sakani.com',     status: 'Pending', role: 'Viewer', amount: '$12.00', avatarSrc: '/blocks/avatars/share-marco-diaz.jpg' },
  { name: 'Ada Obi',      email: 'ada@sakani.com',     status: 'Active',  role: 'Member', amount: '$24.00' },
];

const STATUS_VARIANT: Record<Member['status'], 'success' | 'warning' | 'danger'> = {
  Active: 'success', Pending: 'warning', Failed: 'danger',
};

/* ------------------------------------------------------------------ *
 * Columns — edit freely
 * ------------------------------------------------------------------ */
const columns: TableColumn<Member>[] = [
  {
    key: 'name', header: 'Name', width: '24%',
    render: (row) => (
      <span className={styles.cellUser}>
        <Avatar size="sm" src={row.avatarSrc} alt={row.name} initials={row.name.split(' ').map((p) => p[0]).join('')} />
        <span className={styles.cellUser__text}>
          <span className={styles.cellUser__name}>{row.name}</span>
          <span className={styles.cellUser__sub}>{row.role}</span>
        </span>
      </span>
    ),
  },
  { key: 'email',  header: 'Email',  width: '24%' },
  {
    key: 'status', header: 'Status', width: '14%',
    render: (row) => <Badge variant={STATUS_VARIANT[row.status]} emphasis="subtle">{row.status}</Badge>,
  },
  { key: 'role',   header: 'Role',   width: '14%' },
  { key: 'amount', header: 'Amount', width: '14%', align: 'right' },
  {
    key: 'actions', header: '', width: '10%', align: 'right',
    // Pair with Popover + Menu for the open dropdown.
    render: () => (
      <button type="button" className={styles.rowAction} aria-label="Row actions">
        <MoreHorizontal size={16} />
      </button>
    ),
  },
];

/* ------------------------------------------------------------------ *
 * The block
 * ------------------------------------------------------------------ */
interface DataTableBlockProps {
  state?: DataTableBlockState;
  className?: string;
  /** When the block is stretched taller than its real content (e.g. embedded
   * in a fixed-height demo frame), extends the table with faint placeholder
   * row dividers down to the bottom instead of leaving blank canvas below
   * the footer. No-op at the block's natural height. */
  fillPlaceholders?: boolean;
}

export const DataTableWithPhotos: React.FC<DataTableBlockProps> = ({
  state = 'default',
  className,
  fillPlaceholders,
}) => {
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<number[]>(state === 'bulk' ? [0, 1, 2] : []);
  const [orderedRows, setOrderedRows] = React.useState<Member[]>(MEMBERS);
  // Applied filter chips really go away when removed (a no-op onRemove
  // faded them out and then put them straight back).
  const [activeFilters, setActiveFilters] = React.useState(['Status: Active', 'Role: Admin']);

  const rows =
    state === 'filtered' ? MEMBERS.filter((m) => m.role === 'Admin' && m.status === 'Active')
    : state === 'empty' || state === 'error' ? []
    : MEMBERS;

  const showBulkBar = selected.length > 0;

  return (
    <div className={[styles.block, className ?? ''].filter(Boolean).join(' ')}>
      {/* ---- Toolbar (or bulk-actions bar when rows are selected) ---- */}
      {showBulkBar ? (
        <div className={styles.bulkBar}>
          <span className={styles.bulkBar__count}>{selected.length} selected</span>
          <span className={styles.spacer} />
          <Button variant="secondary" size="sm" leftIcon={<Download size={16} />}>Export</Button>
          <Button variant="secondary" size="sm" leftIcon={<UserPlus size={16} />}>Assign</Button>
          <Button variant="destructive" size="sm" leftIcon={<Trash size={16} />}>Delete</Button>
        </div>
      ) : (
        <div className={styles.toolbar}>
          <div className={styles.toolbar__left}>
            <div className={styles.search}>
              <Input
                size="md"
                leadingIcon={<Search size={16} />}
                placeholder={state === 'filtered' ? 'admin' : 'Search members…'}
                defaultValue={state === 'filtered' ? 'admin' : undefined}
              />
            </div>
            {state === 'filtered' || state === 'empty' ? (
              <>
                {activeFilters.map((label) => (
                  <FilterChip
                    key={label}
                    type="active"
                    onRemove={() => setActiveFilters((f) => f.filter((x) => x !== label))}
                  >
                    {label}
                  </FilterChip>
                ))}
                <FilterChip type="add">Add filter</FilterChip>
              </>
            ) : (
              <>
                <FilterChip type="default">Status</FilterChip>
                <FilterChip type="add">Add filter</FilterChip>
              </>
            )}
          </div>
          <div className={styles.toolbar__right}>
            <Button variant="secondary" size="sm" leftIcon={<Columns3 size={16} />}>Columns</Button>
            <Button variant="primary" size="sm" leftIcon={<Plus size={16} />}>Add member</Button>
          </div>
        </div>
      )}

      {/* ---- Body ---- */}
      {state === 'loading' ? (
        <div className={styles.panel}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <Skeleton variant="rect" width={16} height={16} />
              <Skeleton variant="text" width={150} height={12} />
              <Skeleton variant="text" width={190} height={12} />
              <Skeleton variant="text" width={90} height={12} />
              <Skeleton variant="text" width={120} height={12} />
              <Skeleton variant="text" width={70} height={12} />
            </div>
          ))}
        </div>
      ) : state === 'empty' ? (
        <div className={styles.panel}><EmptyState type="no-results" /></div>
      ) : state === 'error' ? (
        <div className={styles.panel}>
          <EmptyState type="error" actionLabel="Try again" onAction={() => {}} />
        </div>
      ) : fillPlaceholders ? (
        <div className={styles.tableShell}>
          <Table<Member>
            columns={columns}
            rows={state === 'filtered' ? rows : orderedRows}
            selectable
            selectedRows={selected}
            onSelectionChange={setSelected}
            rowKey={(row) => row.email}
            reorderable={state === 'default'}
            onReorder={setOrderedRows}
            bordered={false}
          />
          <div className={styles.tableFiller} aria-hidden="true" />
        </div>
      ) : (
        <Table<Member>
          columns={columns}
          rows={state === 'filtered' ? rows : orderedRows}
          selectable
          selectedRows={selected}
          onSelectionChange={setSelected}
          rowKey={(row) => row.email}
          reorderable={state === 'default'}
          onReorder={setOrderedRows}
        />
      )}

      {/* ---- Footer ---- */}
      <div className={styles.footer}>
        <span className={styles.footer__count}>
          {state === 'loading' ? 'Loading members…'
            : state === 'error' ? '—'
            : rows.length === 0 ? `Showing 0 of ${MEMBERS.length} members`
            : showBulkBar ? `${selected.length} of ${MEMBERS.length} members selected`
            : `Showing 1–${rows.length} of ${MEMBERS.length} members`}
        </span>
        <Pagination total={state === 'filtered' ? 1 : 5} page={page} onPageChange={setPage} />
      </div>
    </div>
  );
};

