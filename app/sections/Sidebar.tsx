'use client'

import { FiHome, FiVideo, FiType, FiClock, FiMenu, FiX } from 'react-icons/fi'
import { HiHandRaised } from 'react-icons/hi2'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type Screen = 'dashboard' | 'live-translator' | 'text-to-sign' | 'history'

interface SidebarProps {
  activeScreen: Screen
  onNavigate: (screen: Screen) => void
  mobileOpen: boolean
  onToggleMobile: () => void
}

const NAV_ITEMS: { id: Screen; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiHome className="w-5 h-5" /> },
  { id: 'live-translator', label: 'Live Translator', icon: <FiVideo className="w-5 h-5" /> },
  { id: 'text-to-sign', label: 'Text to Sign', icon: <FiType className="w-5 h-5" /> },
  { id: 'history', label: 'History', icon: <FiClock className="w-5 h-5" /> },
]

export default function Sidebar({ activeScreen, onNavigate, mobileOpen, onToggleMobile }: SidebarProps) {
  return (
    <>
      {/* Mobile hamburger */}
      <Button
        variant="outline"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden border-2 h-11 w-11 focus:ring-2 focus:ring-ring focus:ring-offset-2"
        onClick={onToggleMobile}
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
      </Button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onToggleMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-full w-64 border-r-2 border-border bg-secondary flex flex-col transition-transform duration-200',
          'md:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b-2 border-border">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
            <HiHandRaised className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-foreground">SignLingo</h1>
            <p className="text-xs font-medium tracking-wide text-muted-foreground">Sign Language Converter</p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id)
                if (mobileOpen) onToggleMobile()
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium tracking-wide transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                'min-h-[44px]',
                activeScreen === item.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground hover:bg-muted'
              )}
              aria-label={`Navigate to ${item.label}`}
              aria-current={activeScreen === item.id ? 'page' : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t-2 border-border">
          <p className="text-xs font-medium tracking-wide text-muted-foreground leading-relaxed">
            Accessible sign language translation powered by AI
          </p>
        </div>
      </aside>
    </>
  )
}
