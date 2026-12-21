'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, CalendarDays, Database, FileText, Inbox, LayoutDashboard, LogOut, PanelsTopLeft, Tags } from 'lucide-react'
import { logout } from '@/app/actions/auth'
import brand from '@/app/components/Nav.module.css'
import s from './admin.module.css'

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/bookings', label: 'Bookings', icon: CalendarDays },
  { href: '/admin/invoices', label: 'Invoices', icon: FileText },
  { href: '/admin/feedback', label: 'Inbox', icon: Inbox },
  { href: '/admin/pricing', label: 'Pricing', icon: Tags },
  { href: '/admin/content', label: 'Content', icon: PanelsTopLeft },
]

export default function AdminNav() {
  const path = usePathname()
  return (
    <aside className={s.sidebar}>
      <Link className={brand.logo} href="/admin">202<span>One</span><small>STUDIO</small></Link>
      <div className={s.sidebarMeta}>Studio admin</div>
      <nav className={s.sidebarNav} aria-label="Studio admin">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={path === href || (href !== '/admin' && path.startsWith(href + '/')) ? 'page' : undefined}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>
      <div className={s.sidebarFooter}>
        <span><Database size={16} /> Local database</span>
        <Link href="/" target="_blank"><ArrowUpRight size={17} /> View site</Link>
        <form action={logout}><button type="submit"><LogOut size={17} /> Sign out</button></form>
      </div>
    </aside>
  )
}
