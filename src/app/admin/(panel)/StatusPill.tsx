import { STATUS_LABEL, type Status } from "@/lib/admin-data";

const TONE: Record<Status, string> = {
  new: "bg-clay/15 text-clay",
  accepted: "bg-[#1a2e1a]/10 text-[#1a2e1a]",
  waitlist: "bg-earth/10 text-earth/70",
  declined: "bg-earth/5 text-earth/40",
};

export default function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${TONE[status]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}