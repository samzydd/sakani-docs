import { Avatar, Badge, Button } from "@sakaniui/react";
import { DataGridSparkline, type DataGridColumn, type DataGridGroup } from "@sakaniui/react/blocks";

/** The people the Data Grid's task demos know: the same portraits as the Share block. */
const PEOPLE = {
  amara: { name: "Amara Okafor", email: "amara@acme.com", src: "/blocks/avatars/share-owner.jpg" },
  chloe: { name: "Chloe Wu", email: "chloe.wu@acme.com", src: "/blocks/avatars/share-chloe-wu.jpg" },
  marco: { name: "Marco Diaz", email: "marco.diaz@acme.com", src: "/blocks/avatars/share-marco-diaz.jpg" },
};

const person = (p: { name: string; email: string; src: string }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
    <Avatar size="sm" src={p.src} alt="" />
    <span style={{ display: "flex", flexDirection: "column", lineHeight: "16px" }}>
      <span>{p.name}</span>
      <span style={{ fontSize: 12, color: "var(--color-fg-muted)" }}>{p.email}</span>
    </span>
  </span>
);

export const LAUNCH_COLUMNS: DataGridColumn[] = [
  { key: "owner", header: "Owner", width: 220 },
  { key: "status", header: "Status", width: 140 },
  { key: "priority", header: "Priority", width: 120 },
  { key: "progress", header: "Progress", width: 160, align: "right" },
  { key: "due", header: "Due", width: 110 },
  { key: "action", header: "", width: 100, align: "right" },
];

type Status = [React.ComponentProps<typeof Badge>["variant"], string];

const task = (label: string, description: string, who: keyof typeof PEOPLE, status: Status, priority: string, trend: number[], due: string) => ({
  label,
  description,
  cells: {
    owner: person(PEOPLE[who]),
    status: <Badge variant={status[0]} emphasis="subtle">{status[1]}</Badge>,
    priority: <Badge variant="neutral" emphasis="subtle">{priority}</Badge>,
    progress: <DataGridSparkline data={trend} aria-label={`Progress: ${trend[trend.length - 1]}%`} />,
    due,
    action: <Button variant="secondary" size="sm">Open</Button>,
  },
});

/** The "Q3 launch plan": tasks by team, with an owner, a status, a trend and a button in each row. */
export const LAUNCH_GROUPS: DataGridGroup[] = [
  { label: "Design", tone: "green", rows: [
    task("Landing page", "Final copy and visuals", "amara", ["success", "Done"], "High", [10, 30, 25, 60, 70, 100], "Jul 4"),
    task("Pricing table", "Three plans, annual toggle", "chloe", ["warning", "In review"], "Medium", [5, 20, 40, 35, 70, 80], "Jul 11"),
  ] },
  { label: "Engineering", tone: "purple", rows: [
    task("Billing webhooks", "Retries and alerts", "marco", ["accent", "In progress"], "High", [0, 10, 15, 30, 45, 55], "Jul 18"),
    task("Usage export", "CSV and API", "marco", ["neutral", "Not started"], "Low", [0, 0, 0, 5, 5, 10], "Aug 1"),
  ] },
  { label: "Marketing", tone: "orange", rows: [
    task("Launch email", "Two-step sequence", "chloe", ["danger", "Blocked"], "Medium", [20, 40, 40, 40, 38, 40], "Jul 25"),
  ] },
];

/** What every launch-plan demo on the page passes besides its own behaviour. */
export const LAUNCH_DEMO = {
  title: "Q3 launch plan",
  labelHeader: "Task",
  searchPlaceholder: "Search tasks",
  scenario: "All teams",
  columns: LAUNCH_COLUMNS,
  groups: LAUNCH_GROUPS,
};
