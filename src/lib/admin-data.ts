export const STATUSES = ["new", "accepted", "waitlist", "declined"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<Status, string> = {
  new: "New",
  accepted: "Accepted",
  waitlist: "Waitlist",
  declined: "Declined",
};

export type SubType = "guest" | "member" | "recommend" | "newsletter";
type FieldKey = "name" | "contact" | "email" | "age" | "lga" | "build" | "why";

export type Submission = {
  id: string;
  type: SubType;
  name: string | null;
  contact: string | null;
  email: string | null;
  age: number | null;
  lga: string | null;
  build: string | null;
  why: string | null;
  status: Status;
  notes: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
};

/* Labels match the questions on the public forms */
export const TYPES: { key: SubType; label: string; fields: { key: FieldKey; label: string }[] }[] = [
  {
    key: "guest",
    label: "Guests",
    fields: [
      { key: "name", label: "Name" },
      { key: "contact", label: "Email or WhatsApp" },
      { key: "build", label: "What do you build?" },
      { key: "why", label: "Why do you want to share?" },
    ],
  },
  {
    key: "member",
    label: "Invitations",
    fields: [
      { key: "name", label: "Name" },
      { key: "age", label: "Age" },
      { key: "lga", label: "LGA in Oke Ogun" },
      { key: "contact", label: "Email or WhatsApp" },
      { key: "build", label: "What are you working on?" },
      { key: "why", label: "What do you hope to learn?" },
    ],
  },
  {
    key: "recommend",
    label: "Recommendations",
    fields: [
      { key: "name", label: "Recommended by" },
      { key: "contact", label: "Recommender's email or WhatsApp" },
      { key: "build", label: "Who should be in the room, and what are they working on?" },
      { key: "why", label: "Why should they be there?" },
    ],
  },
  {
    key: "newsletter",
    label: "Newsletter",
    fields: [{ key: "email", label: "Email" }],
  },
];

export function typeOf(key?: string | null) {
  return TYPES.find((t) => t.key === key) ?? TYPES[0];
}

export function primary(r: Submission) {
  return (r.type === "newsletter" ? r.email : r.name) || "—";
}

export function secondary(r: Submission) {
  return [r.contact, r.age ? `${r.age}` : null, r.lga].filter(Boolean).join(" · ");
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

/* Email → mailto, phone number → WhatsApp (080… becomes 23480…) */
export function contactHref(v: string | null) {
  if (!v) return null;
  const s = v.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  let d = s.replace(/\D/g, "");
  if (d.length < 10) return null;
  if (d.startsWith("0")) d = "234" + d.slice(1);
  return `https://wa.me/${d}`;
}

/* ---- Team roles ---- */
export const ROLES = ["superadmin", "admin", "editor", "viewer"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

export const ROLE_NOTE: Record<Role, string> = {
  superadmin: "Everything, including managing the team",
  admin: "Full inbox: decide, write notes, export and delete",
  editor: "Read, decide and write notes",
  viewer: "Read only",
};

export const MAX_SUPERADMINS = 3;

export type Permission = "decide" | "notes" | "export" | "delete" | "team";
const PERMS: Record<Role, Permission[]> = {
  superadmin: ["decide", "notes", "export", "delete", "team"],
  admin: ["decide", "notes", "export", "delete"],
  editor: ["decide", "notes"],
  viewer: [],
};
export const can = (role: Role, p: Permission) => PERMS[role].includes(p);

export const isUuid = (s: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);