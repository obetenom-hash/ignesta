import {
  LayoutDashboard,
  CalendarCheck,
  Package,
  Users,
  Contact,
  Sparkles,
  MessageSquareQuote,
  Mail,
  Clock,
  FileBarChart,
} from "lucide-react";

export const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/dashboard/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/dashboard/orders", label: "Orders", icon: Package },
  { href: "/admin/dashboard/customers", label: "Customers", icon: Contact },
  { href: "/admin/dashboard/staff", label: "Staff", icon: Users },
  { href: "/admin/dashboard/catalog", label: "Services & Products", icon: Sparkles },
  { href: "/admin/dashboard/reviews", label: "Reviews", icon: MessageSquareQuote },
  { href: "/admin/dashboard/messages", label: "Messages", icon: Mail },
  { href: "/admin/dashboard/hours", label: "Business Hours", icon: Clock },
  { href: "/admin/dashboard/reports", label: "Reports", icon: FileBarChart },
] as const;
