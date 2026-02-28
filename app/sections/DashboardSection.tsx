'use client'

import { useEffect, useState } from 'react'
import { FiVideo, FiType, FiClock, FiArrowRight } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import type { Screen } from './Sidebar'

interface HistoryItem {
  id: string
  type: 'sign-to-text' | 'text-to-sign'
  language: string
  input: string
  output: string
  timestamp: string
}

interface DashboardSectionProps {
  onNavigate: (screen: Screen) => void
}

const FEATURE_CARDS = [
  {
    id: 'live-translator' as Screen,
    title: 'Live Translator',
    description: 'Convert sign language gestures into natural text with AI-powered refinement.',
    icon: <FiVideo className="w-7 h-7" />,
    color: 'bg-primary text-primary-foreground',
  },
  {
    id: 'text-to-sign' as Screen,
    title: 'Text to Sign',
    description: 'Get step-by-step sign language instructions for any text you want to communicate.',
    icon: <FiType className="w-7 h-7" />,
    color: 'bg-accent text-accent-foreground',
  },
  {
    id: 'history' as Screen,
    title: 'History',
    description: 'Review your past translations and revisit sign language guides at any time.',
    icon: <FiClock className="w-7 h-7" />,
    color: 'bg-secondary text-secondary-foreground',
  },
]

export default function DashboardSection({ onNavigate }: DashboardSectionProps) {
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('signlingo_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setRecentHistory(parsed.slice(0, 5))
        }
      }
    } catch {
      // ignore localStorage errors
    }
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-wide text-foreground leading-relaxed">Welcome to SignLingo</h2>
        <p className="text-base font-medium tracking-wide text-muted-foreground leading-relaxed mt-1">
          Bridge the communication gap with AI-powered sign language translation
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FEATURE_CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className="text-left focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg group"
            aria-label={`Go to ${card.title}`}
          >
            <Card className="border-2 border-border shadow-sm h-full transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-1">
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-lg ${card.color} flex items-center justify-center mb-3`}>
                  {card.icon}
                </div>
                <CardTitle className="text-lg font-bold tracking-wide leading-relaxed flex items-center justify-between">
                  {card.title}
                  <FiArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed">
                  {card.description}
                </p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Recent Translations */}
      <Card className="border-2 border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold tracking-wide leading-relaxed">Recent Translations</CardTitle>
        </CardHeader>
        <CardContent>
          {recentHistory.length === 0 ? (
            <div className="text-center py-10">
              <FiClock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed">
                No translations yet. Start your first translation!
              </p>
            </div>
          ) : (
            <ScrollArea className="max-h-80">
              <div className="space-y-3">
                {recentHistory.map((item, idx) => (
                  <div key={item.id || idx}>
                    <div className="flex items-start gap-3 py-2">
                      <div className="flex gap-2 flex-shrink-0 mt-0.5">
                        <Badge variant={item.type === 'sign-to-text' ? 'default' : 'secondary'} className="text-xs font-medium tracking-wide">
                          {item.type === 'sign-to-text' ? 'Sign-to-Text' : 'Text-to-Sign'}
                        </Badge>
                        <Badge variant="outline" className="text-xs font-medium tracking-wide border-2">
                          {item.language ?? 'ASL'}
                        </Badge>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium tracking-wide text-foreground truncate leading-relaxed">
                          {item.input ?? ''}
                        </p>
                        <p className="text-xs font-medium tracking-wide text-muted-foreground truncate leading-relaxed mt-0.5">
                          {item.output ?? ''}
                        </p>
                      </div>
                      <span className="text-xs font-medium tracking-wide text-muted-foreground flex-shrink-0">
                        {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                      </span>
                    </div>
                    {idx < recentHistory.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
