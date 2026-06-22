import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, ClipboardList } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: '仪表盘', icon: LayoutDashboard },
  { to: '/schedule', label: '排班日历', icon: CalendarDays },
  { to: '/leave', label: '请假管理', icon: ClipboardList },
]

export default function Sidebar() {
  return (
    <aside className="flex w-60 flex-col bg-primary text-white">
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-white/10 text-white shadow-inner'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white/90">
          <div className="h-8 w-8 rounded-md bg-white/10 flex items-center justify-center">
            <CalendarDays className="h-4 w-4" strokeWidth={2} />
          </div>
          ShiftPilot
        </div>
      </div>
    </aside>
  )
}
