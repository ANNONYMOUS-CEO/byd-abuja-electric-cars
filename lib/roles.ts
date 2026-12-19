// What each role sees. Fewer, clearer screens per person = an app that feels made for their job.
export type NavItem = { href: string; label: string; icon: string; roles: string[] };

const ALL = ["md", "manager", "sales", "service", "technician", "frontdesk"];

export const NAV: NavItem[] = [
  { href: "/ops", label: "My day", icon: "grid", roles: ALL },
  { href: "/ops/bookings", label: "Service jobs", icon: "calendar", roles: ["md", "manager", "service", "technician", "frontdesk"] },
  { href: "/ops/leads", label: "Buyers", icon: "funnel", roles: ["md", "manager", "sales"] },
  { href: "/ops/customers", label: "Customers", icon: "users", roles: ["md", "manager", "sales", "service", "frontdesk"] },
  { href: "/ops/broadcast", label: "Broadcast", icon: "megaphone", roles: ["md", "manager", "sales", "service"] },
  { href: "/ops/inventory", label: "Showroom stock", icon: "car", roles: ["md", "manager", "sales"] },
  { href: "/ops/packages", label: "Packages", icon: "gift", roles: ["md", "manager", "sales", "service"] },
  { href: "/ops/staff", label: "Staff", icon: "id", roles: ["md", "manager"] },
];

// Bottom bar on phones: the 2 screens each role uses most, Scan in the middle, More for the rest.
export const BOTTOM: Record<string, [string, string, string][]> = {
  md: [["/ops", "Home", "grid"], ["/ops/bookings", "Jobs", "calendar"], ["/ops/leads", "Buyers", "funnel"]],
  manager: [["/ops", "Home", "grid"], ["/ops/bookings", "Jobs", "calendar"], ["/ops/leads", "Buyers", "funnel"]],
  sales: [["/ops", "Home", "grid"], ["/ops/leads", "Buyers", "funnel"], ["/ops/customers", "Customers", "users"]],
  service: [["/ops", "Home", "grid"], ["/ops/bookings", "Jobs", "calendar"], ["/ops/customers", "Customers", "users"]],
  technician: [["/ops", "My jobs", "grid"], ["/ops/bookings", "Board", "calendar"]],
  frontdesk: [["/ops", "Home", "grid"], ["/ops/bookings", "Jobs", "calendar"], ["/ops/customers", "Customers", "users"]],
};

export const navFor = (role: string) => NAV.filter((n) => n.roles.includes(role));
