"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SplitButton, MenuItem, MenuDivider, Spinner } from "@sakaniui/react";
import {
  IconSend as Send,
  IconCheck as Check,
  IconBell as Bell,
  IconClock as Clock,
  IconFileText as FileText,
  IconLink as LinkIcon,
  IconArrowBackUp as Undo,
  IconGitMerge as GitMerge,
  IconGitPullRequest as GitPullRequest,
  IconDownload as Download,
  IconArchive as Archive,
  IconTrash as Trash,
} from "@sakaniui/react/icons";
import { PageHeader } from "@/components/docs/page-header";
import { ComponentPreview } from "@/components/docs/component-preview";
import { PropsTable } from "@/components/docs/props-table";
import { DocTable } from "@/components/docs/doc-table";
import { Pager } from "@/components/docs/pager";

/* ------------------------------------------------------------------ */
/* Code shown under each preview                                        */
/* ------------------------------------------------------------------ */

const PUBLISH = `import { SplitButton, MenuItem, MenuDivider, Spinner } from '@sakaniui/react';
import { IconSend, IconCheck, IconBell, IconClock, IconFileText } from '@sakaniui/react/icons';

function PublishButton() {
  const [status, setStatus] = useState<'draft' | 'publishing' | 'live'>('draft');

  const publish = async (notify = false) => {
    if (status === 'publishing') return;
    setStatus('publishing');
    await api.publish(post.id, { notify });
    setStatus('live');
  };

  return (
    <SplitButton
      variant="secondary"
      aria-busy={status === 'publishing'}
      leftIcon={
        status === 'publishing' ? <Spinner size="sm" label="Publishing" />
        : status === 'live' ? <IconCheck size={18} />
        : <IconSend size={18} />
      }
      onClick={() => publish()}
      menuLabel="More publish options"
      menu={
        <>
          <MenuItem icon={<IconBell size={16} />} onSelect={() => publish(true)}>
            Publish and notify the team
          </MenuItem>
          <MenuItem icon={<IconClock size={16} />} onSelect={schedule}>
            Schedule for Monday, 9:00
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={<IconFileText size={16} />} onSelect={saveDraft}>
            Save as draft
          </MenuItem>
        </>
      }
    >
      {status === 'publishing' ? 'Publishing…' : status === 'live' ? 'Published' : 'Publish'}
    </SplitButton>
  );
}`;

const MERGE = `const STRATEGIES = {
  merge:  { label: 'Merge pull request', done: 'Merged 6 commits into main' },
  squash: { label: 'Squash and merge',   done: 'Squashed 6 commits into one' },
  rebase: { label: 'Rebase and merge',   done: 'Rebased 6 commits onto main' },
};

function MergeButton() {
  const [strategy, setStrategy] = useState<keyof typeof STRATEGIES>('squash');

  return (
    <SplitButton
      leftIcon={<IconGitMerge size={18} />}
      onClick={() => merge(strategy)}
      menuLabel="Choose a merge method"
      menu={Object.entries(STRATEGIES).map(([key, s]) => (
        <MenuItem
          key={key}
          state={key === strategy ? 'checked' : 'default'}
          onSelect={() => setStrategy(key)}   // picks the method, doesn't merge
        >
          {s.label}
        </MenuItem>
      ))}
    >
      {STRATEGIES[strategy].label}
    </SplitButton>
  );
}`;

const VARIANTS = `<SplitButton variant="primary" leftIcon={<IconSend size={18} />} menu={menu}>Publish</SplitButton>
<SplitButton variant="secondary" leftIcon={<IconSend size={18} />} menu={menu}>Publish</SplitButton>
<SplitButton variant="outline" leftIcon={<IconSend size={18} />} menu={menu}>Publish</SplitButton>
<SplitButton variant="destructive" leftIcon={<IconTrash size={18} />} menu={deleteMenu}>Delete</SplitButton>`;

const SIZES = `<SplitButton size="sm" leftIcon={<IconDownload size={16} />} menu={menu}>Export</SplitButton>
<SplitButton size="md" leftIcon={<IconDownload size={18} />} menu={menu}>Export</SplitButton>
<SplitButton size="lg" leftIcon={<IconDownload size={20} />} menu={menu}>Export</SplitButton>`;

const DESTRUCTIVE = `<SplitButton
  variant="destructive"
  leftIcon={<IconTrash size={18} />}
  onClick={deleteProject}
  menuPlacement="bottom-start"
  menuLabel="Other ways to remove this project"
  menu={
    <>
      <MenuItem icon={<IconArchive size={16} />} onSelect={archive}>Archive instead</MenuItem>
      <MenuItem icon={<IconDownload size={16} />} onSelect={exportThenDelete}>
        Export data, then delete
      </MenuItem>
    </>
  }
>
  Delete project
</SplitButton>`;

const PLAIN = `<SplitButton variant="outline" menu={menu}>Save</SplitButton>
<SplitButton variant="outline" menu={menu} disabled>Save</SplitButton>`;

const PROPS = [
  { name: "children", type: "ReactNode", description: "The main action's label." },
  { name: "menu", type: "ReactNode", description: "What the chevron opens: MenuItem children, optionally split into groups with MenuDivider. Choosing an item closes the menu and puts focus back on the chevron." },
  { name: "onClick", type: "(event) => void", description: "The main action. The main segment is a normal <button>, so every native button prop works on it." },
  { name: "variant", type: "'primary' | 'secondary' | 'outline' | 'destructive'", default: "'primary'", description: "Visual style, matching Button's variants of the same name." },
  { name: "size", type: "'sm' | 'md' | 'lg'", default: "'md'", description: "32, 36 or 44px tall, the same heights as Button." },
  { name: "leftIcon", type: "ReactNode", description: "Icon before the label. Size it 16 / 18 / 20 for sm / md / lg. Swap it for a Spinner while the action runs." },
  { name: "menuPlacement", type: "'bottom-end' | 'bottom-start'", default: "'bottom-end'", description: "Which edge of the button the menu lines up with." },
  { name: "menuLabel", type: "string", default: "'More options'", description: "Accessible name of the chevron button. Say what the menu holds: \"More publish options\"." },
  { name: "open", type: "boolean", description: "Controlled open state of the menu." },
  { name: "defaultOpen", type: "boolean", default: "false", description: "Initial open state when uncontrolled." },
  { name: "onOpenChange", type: "(open: boolean) => void", description: "Called whenever the menu opens or closes." },
  { name: "disabled", type: "boolean", default: "false", description: "Dims the whole pill and disables both segments." },
];

const KEYS = [
  ["Enter  Space", "On the main segment: runs the main action. On the chevron: opens or closes the menu."],
  ["↓", "On the chevron: opens the menu and focuses the first item."],
  ["↑  ↓", "In the menu: moves between items, wrapping at the ends and skipping disabled ones."],
  ["Enter", "In the menu: chooses the item, closes the menu and puts focus back on the chevron."],
  ["Esc", "Closes the menu and puts focus back on the chevron."],
  ["Tab", "Closes the menu and moves on."],
];

/* ------------------------------------------------------------------ */
/* Demo 1: publishing a post                                            */
/* ------------------------------------------------------------------ */

type PublishStatus = "draft" | "saved" | "publishing" | "live" | "scheduled";

const TEAM = [
  { initials: "AO", tint: "#F4B183" },
  { initials: "MD", tint: "#9DC3E6" },
  { initials: "CW", tint: "#C5B3E6" },
  { initials: "JK", tint: "#A9D18E" },
];

const swapIn: CSSProperties = { animation: "sb-swap-in 220ms var(--ease-out, cubic-bezier(.2,.8,.2,1)) both" };

function useTicker(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
}

function ago(from: number, now: number) {
  const s = Math.max(0, Math.round((now - from) / 1000));
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

function PublishDemo() {
  const [status, setStatus] = useState<PublishStatus>("draft");
  const [notified, setNotified] = useState(false);
  const [since, setSince] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [edits, setEdits] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const now = useTicker(status === "live" || status === "saved");

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const publish = (notify: boolean) => {
    if (status === "publishing") return;
    const wasLive = status === "live";
    setStatus("publishing");
    setNote(null);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus("live");
      setSince(Date.now());
      setNotified((n) => notify || (wasLive && n));
      setNote(wasLive ? "Republished with your latest edits" : null);
      setEdits(0);
    }, 1100);
  };

  const live = status === "live";
  const busy = status === "publishing";

  const icon = busy ? (
    <Spinner size="sm" label="Publishing" />
  ) : live ? (
    <Check size={18} />
  ) : status === "scheduled" ? (
    <Clock size={18} />
  ) : (
    <Send size={18} />
  );
  const label = busy ? "Publishing…" : live ? "Published" : status === "scheduled" ? "Scheduled" : "Publish";

  const caption = busy
    ? "Sending it to the site…"
    : live
      ? note ?? (notified ? "Live · team notified" : `Live · published ${ago(since, now)}`)
      : status === "scheduled"
        ? "Goes live Monday at 9:00"
        : status === "saved"
          ? `Draft saved ${ago(since, now)}`
          : edits > 0
            ? `${edits} unpublished ${edits === 1 ? "change" : "changes"}`
            : "Not published yet";

  const dot =
    live ? "var(--color-success-solid)" : busy || status === "scheduled" ? "var(--color-accent-default)" : "var(--color-fg-subtle)";

  return (
    <div style={{ paddingBottom: 150, width: "100%", display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border-subtle)",
          borderRadius: 16,
          boxShadow: "var(--shadow-sm)",
          color: "var(--color-fg-default)",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "16px 16px 14px" }}>
          <div
            style={{
              width: 40,
              height: 40,
              flex: "none",
              borderRadius: 10,
              display: "grid",
              placeItems: "center",
              background: "var(--color-bg-subtle)",
              color: "var(--color-fg-muted)",
            }}
          >
            <FileText size={20} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 600, lineHeight: "20px" }}>Winter release notes</div>
            <div style={{ fontSize: 13, lineHeight: "18px", color: "var(--color-fg-muted)", marginTop: 2 }}>
              Changelog · 1,240 words · 4 min read
            </div>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={() => {
                setEdits((e) => e + 1);
                if (status === "saved") setStatus("draft");
              }}
              style={{
                fontSize: 12,
                lineHeight: "16px",
                padding: "4px 8px",
                borderRadius: 999,
                border: "1px solid var(--color-border-subtle)",
                color: "var(--color-fg-muted)",
                background: "transparent",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              + Make an edit
            </button>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "12px 16px",
            borderTop: "1px solid var(--color-border-subtle)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <span
              aria-hidden
              style={{ width: 8, height: 8, borderRadius: 999, background: dot, flex: "none", transition: "background 200ms" }}
            />
            <span
              key={caption}
              aria-live="polite"
              style={{ ...swapIn, fontSize: 13, lineHeight: "18px", color: "var(--color-fg-muted)" }}
            >
              {caption}
            </span>
            {live && notified && (
              <span style={{ display: "flex", marginLeft: 2 }} aria-hidden>
                {TEAM.map((p, i) => (
                  <span
                    key={p.initials}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 999,
                      marginLeft: i ? -5 : 0,
                      background: p.tint,
                      color: "#1a1a1a",
                      fontSize: 9,
                      fontWeight: 600,
                      display: "grid",
                      placeItems: "center",
                      boxShadow: "0 0 0 2px var(--color-bg-surface)",
                      animation: `sb-pop 320ms cubic-bezier(.3,1.4,.5,1) ${120 + i * 70}ms both`,
                    }}
                  >
                    {p.initials}
                  </span>
                ))}
              </span>
            )}
          </div>

          <SplitButton
            variant="secondary"
            aria-busy={busy}
            leftIcon={<span key={label} style={{ display: "inline-flex", ...swapIn }}>{icon}</span>}
            onClick={() => publish(false)}
            menuLabel="More publish options"
            menu={
              <>
                <MenuItem icon={<Bell size={16} />} onSelect={() => publish(true)}>
                  {live ? "Republish and notify the team" : "Publish and notify the team"}
                </MenuItem>
                {live ? (
                  <MenuItem
                    icon={<LinkIcon size={16} />}
                    onSelect={() => setNote("Link copied: sakaniui.com/changelog/winter")}
                  >
                    Copy link
                  </MenuItem>
                ) : (
                  <MenuItem
                    icon={<Clock size={16} />}
                    onSelect={() => {
                      setStatus("scheduled");
                      setNote(null);
                    }}
                  >
                    Schedule for Monday, 9:00
                  </MenuItem>
                )}
                <MenuDivider />
                {live || status === "scheduled" ? (
                  <MenuItem
                    icon={<Undo size={16} />}
                    state="destructive"
                    onSelect={() => {
                      setStatus("draft");
                      setNotified(false);
                      setNote(null);
                    }}
                  >
                    {live ? "Unpublish" : "Cancel schedule"}
                  </MenuItem>
                ) : (
                  <MenuItem
                    icon={<FileText size={16} />}
                    onSelect={() => {
                      setStatus("saved");
                      setSince(Date.now());
                      setEdits(0);
                    }}
                  >
                    Save as draft
                  </MenuItem>
                )}
              </>
            }
          >
            <span key={label} style={{ display: "inline-block", ...swapIn }}>
              {label}
            </span>
          </SplitButton>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Demo 2: the menu chooses what the button does                        */
/* ------------------------------------------------------------------ */

const STRATEGIES = {
  merge: { label: "Merge pull request", done: "Merged 6 commits into main" },
  squash: { label: "Squash and merge", done: "Squashed 6 commits into one on main" },
  rebase: { label: "Rebase and merge", done: "Rebased 6 commits onto main" },
} as const;
type Strategy = keyof typeof STRATEGIES;

function Chip({ children }: { children: ReactNode }) {
  return (
    <code
      style={{
        fontSize: 12,
        lineHeight: "18px",
        padding: "1px 6px",
        borderRadius: 6,
        background: "var(--color-bg-subtle)",
        color: "var(--color-fg-default)",
      }}
    >
      {children}
    </code>
  );
}

function MergeDemo() {
  const [strategy, setStrategy] = useState<Strategy>("squash");
  const [phase, setPhase] = useState<"open" | "merging" | "merged">("open");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const merge = () => {
    if (phase !== "open") return;
    setPhase("merging");
    timer.current = window.setTimeout(() => setPhase("merged"), 1200);
  };

  const merged = phase === "merged";

  return (
    <div style={{ paddingBottom: 150, width: "100%", display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: "100%",
          maxWidth: 580,
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border-subtle)",
          borderRadius: 16,
          boxShadow: "var(--shadow-sm)",
          color: "var(--color-fg-default)",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <div
            style={{
              width: 32,
              height: 32,
              flex: "none",
              borderRadius: 999,
              display: "grid",
              placeItems: "center",
              transition: "background 250ms, color 250ms",
              background: merged ? "var(--color-accent-default)" : "var(--color-success-bg)",
              color: merged ? "var(--color-fg-on-accent)" : "var(--color-success-fg)",
            }}
          >
            {merged ? <GitMerge size={16} /> : <GitPullRequest size={16} />}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, lineHeight: "20px" }}>Add SplitButton to the Button family #482</div>
            <div
              style={{
                fontSize: 13,
                lineHeight: "18px",
                color: "var(--color-fg-muted)",
                marginTop: 4,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Chip>feat/split-button</Chip>
              <span>into</span>
              <Chip>main</Chip>
              <span>· 6 commits · checks passed</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
            paddingTop: 14,
            borderTop: "1px solid var(--color-border-subtle)",
          }}
        >
          <span
            key={`${phase}-${strategy}`}
            aria-live="polite"
            style={{ ...swapIn, fontSize: 13, lineHeight: "18px", color: "var(--color-fg-muted)" }}
          >
            {merged
              ? STRATEGIES[strategy].done
              : phase === "merging"
                ? "Merging…"
                : "Pick a method from the chevron, then merge"}
          </span>

          {merged ? (
            <button
              type="button"
              onClick={() => setPhase("open")}
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "var(--color-fg-default)",
                background: "transparent",
                border: 0,
                textDecoration: "underline",
                textUnderlineOffset: 3,
                cursor: "pointer",
              }}
            >
              Reopen to try again
            </button>
          ) : (
            <SplitButton
              aria-busy={phase === "merging"}
              leftIcon={phase === "merging" ? <Spinner size="sm" label="Merging" /> : <GitMerge size={18} />}
              onClick={merge}
              menuLabel="Choose a merge method"
              menu={(Object.keys(STRATEGIES) as Strategy[]).map((key) => (
                <MenuItem
                  key={key}
                  state={key === strategy ? "checked" : "default"}
                  onSelect={() => setStrategy(key)}
                >
                  {STRATEGIES[key].label}
                </MenuItem>
              ))}
            >
              <span key={strategy} style={{ display: "inline-block", ...swapIn }}>
                {STRATEGIES[strategy].label}
              </span>
            </SplitButton>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const publishMenu = (
  <>
    <MenuItem icon={<Bell size={16} />}>Publish and notify</MenuItem>
    <MenuItem icon={<Clock size={16} />}>Schedule…</MenuItem>
    <MenuItem icon={<FileText size={16} />}>Save as draft</MenuItem>
  </>
);

const exportMenu = (
  <>
    <MenuItem>Export as CSV</MenuItem>
    <MenuItem>Export as PDF</MenuItem>
    <MenuItem>Export as JSON</MenuItem>
  </>
);

const deleteMenu = (
  <>
    <MenuItem icon={<Archive size={16} />}>Archive instead</MenuItem>
    <MenuItem icon={<Download size={16} />}>Export data, then delete</MenuItem>
  </>
);

const saveMenu = (
  <>
    <MenuItem>Save as…</MenuItem>
    <MenuItem>Save a copy</MenuItem>
  </>
);

const roomForMenu: CSSProperties = { paddingBottom: 140 };

export default function SplitButtonPage() {
  return (
    <article>
      <style>{`
        @keyframes sb-swap-in { from { opacity: 0; transform: translateY(4px); filter: blur(2px); } to { opacity: 1; transform: none; filter: none; } }
        @keyframes sb-pop { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { [style*="sb-swap-in"], [style*="sb-pop"] { animation: none !important; } }
      `}</style>

      <PageHeader
        title="Split Button"
        description="One primary action, with a chevron beside it for the related ones. Publish, or publish and notify. Merge, or squash."
      />

      <div className="doc-prose mb-8">
        <p>
          Reach for it when one action is clearly the usual choice but a few
          close variations need a home. The common path stays one click; the
          rest are one more. If the options are equally likely, use a plain{" "}
          <a href="/docs/components/menu">Menu</a> behind a{" "}
          <a href="/docs/components/button">Button</a> instead, so nobody has
          to guess which half does what. Maps to the Figma{" "}
          <strong>Split Button</strong> set on the Button page.
        </p>
      </div>

      <div className="space-y-10">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Publishing a post</h2>
          <p className="mb-3 text-sm text-ink-muted">
            Try it: publish, make an edit and publish again, or open the
            chevron to notify the team, schedule it, or save a draft. The icon
            and label follow the post&apos;s state (a spinner while it
            publishes, a check once it&apos;s live), and the menu changes with
            it: once the post is live, scheduling gives way to copying the link
            and unpublishing.
          </p>
          <ComponentPreview code={PUBLISH}>
            <PublishDemo />
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">When the menu picks the action</h2>
          <p className="mb-3 text-sm text-ink-muted">
            The menu doesn&apos;t have to run anything itself. Here it chooses
            how the main button merges: the checked item is the current method,
            the label follows it, and nothing happens until you press the main
            segment. Good for choices people make once and repeat.
          </p>
          <ComponentPreview code={MERGE}>
            <MergeDemo />
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Variants</h2>
          <p className="mb-3 text-sm text-ink-muted">
            The same four as Button, minus ghost (a split button needs its
            edges to read as one control).
          </p>
          <ComponentPreview code={VARIANTS}>
            <div className="flex flex-wrap items-start gap-3" style={roomForMenu}>
              <SplitButton variant="primary" leftIcon={<Send size={18} />} menu={publishMenu}>
                Publish
              </SplitButton>
              <SplitButton variant="secondary" leftIcon={<Send size={18} />} menu={publishMenu}>
                Publish
              </SplitButton>
              <SplitButton variant="outline" leftIcon={<Send size={18} />} menu={publishMenu}>
                Publish
              </SplitButton>
              <SplitButton variant="destructive" leftIcon={<Trash size={18} />} menu={deleteMenu}>
                Delete
              </SplitButton>
            </div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Sizes</h2>
          <ComponentPreview code={SIZES}>
            <div className="flex flex-wrap items-start gap-3" style={roomForMenu}>
              <SplitButton size="sm" variant="outline" leftIcon={<Download size={16} />} menu={exportMenu}>
                Export
              </SplitButton>
              <SplitButton size="md" variant="outline" leftIcon={<Download size={18} />} menu={exportMenu}>
                Export
              </SplitButton>
              <SplitButton size="lg" variant="outline" leftIcon={<Download size={20} />} menu={exportMenu}>
                Export
              </SplitButton>
            </div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">A safer way out</h2>
          <p className="mb-3 text-sm text-ink-muted">
            On a destructive action the menu is a good place for the gentler
            alternatives. <code>menuPlacement=&quot;bottom-start&quot;</code>{" "}
            lines the menu up with the left edge, for a button that sits at the
            start of a row.
          </p>
          <ComponentPreview code={DESTRUCTIVE}>
            <div style={roomForMenu}>
              <SplitButton
                variant="destructive"
                leftIcon={<Trash size={18} />}
                menuPlacement="bottom-start"
                menuLabel="Other ways to remove this project"
                menu={deleteMenu}
              >
                Delete project
              </SplitButton>
            </div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Without an icon, and disabled</h2>
          <p className="mb-3 text-sm text-ink-muted">
            The label gets its full padding back when there&apos;s no icon.{" "}
            <code>disabled</code> dims the whole pill and turns off both halves.
          </p>
          <ComponentPreview code={PLAIN}>
            <div className="flex flex-wrap items-start gap-3" style={roomForMenu}>
              <SplitButton variant="outline" menu={saveMenu}>
                Save
              </SplitButton>
              <SplitButton variant="outline" menu={saveMenu} disabled>
                Save
              </SplitButton>
            </div>
          </ComponentPreview>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Keyboard</h2>
          <p className="mb-3 text-sm text-ink-muted">
            The two halves are separate tab stops. The chevron announces itself
            as a menu button (<code>aria-haspopup</code>,{" "}
            <code>aria-expanded</code>), named by <code>menuLabel</code>.
          </p>
          <DocTable headers={["Keys", "What happens"]} rows={KEYS} />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">Props</h2>
          <PropsTable rows={PROPS} />
        </section>
      </div>

      <Pager current="/docs/components/split-button" />
    </article>
  );
}
