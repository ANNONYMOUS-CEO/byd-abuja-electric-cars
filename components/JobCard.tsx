"use client";
import Icon from "./Icon";
import { NEXT_LABEL, ago, when } from "@/lib/format";

export default function JobCard({ b, onNext, onOpen, big }: { b: any; onNext?: () => void; onOpen?: () => void; big?: boolean }) {
  return (
    <div className={`job ${b.status === "booked" ? "ringing" : ""}`} style={{ padding: big ? 16 : 12 }}>
      <div className="row between" onClick={onOpen} style={{ cursor: onOpen ? "pointer" : undefined, alignItems: "flex-start" }}>
        <div>
          <b style={{ fontSize: big ? 17 : 14 }}>{b.serviceLabel}</b> <span className="muted small">· {b.customerName}</span>
          <div className="small muted">{b.vehicle?.model}{b.vehicle?.plate ? ` · ${b.vehicle.plate}` : ""}{b.ownerId ? ` · ${b.ownerId}` : ""}</div>
          <div className="row wrap-row" style={{ gap: 6, marginTop: 6 }}>
            {b.mode === "come_to_me" ? <span className="chip red">{b.service === "roadside" ? "Roadside: go to customer" : "Pick up car"}</span>
              : b.mode === "now" ? <span className="chip amber">Coming now</span> : <span className="chip">{when(b.scheduledAt)}</span>}
            {b.coverage?.covered && <span className="chip green">Package</span>}
            {b.guest && !b.matchedOwnerId && <span className="chip blue">New from website</span>}
            {b.matchedOwnerId && !b.customerId && <span className="chip amber">Phone matches {b.matchedOwnerId}</span>}
            <span className="small muted">{ago(b.createdAt)}</span>
          </div>
        </div>
        {b.customerPhone && <a className="btn sm ghost" href={`tel:${b.customerPhone}`} onClick={(e) => e.stopPropagation()} aria-label="Call customer"><Icon name="phone" size={16} /></a>}
      </div>
      {onNext && NEXT_LABEL[b.status] && <button className={`btn block ${big ? "" : "sm"}`} style={{ marginTop: 10 }} onClick={onNext}>{NEXT_LABEL[b.status]}</button>}
    </div>
  );
}
