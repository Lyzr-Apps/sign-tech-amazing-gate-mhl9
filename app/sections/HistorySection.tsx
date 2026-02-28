'use client'

import { useState, useEffect, useCallback } from 'react'
import { FiClock, FiTrash2, FiChevronDown, FiChevronUp, FiArrowRight } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Screen } from './Sidebar'

interface HistoryItem {
  id: string
  type: 'sign-to-text' | 'text-to-sign'
  language: string
  input: string
  output: string
  timestamp: string
}

interface HistorySectionProps {
  onNavigate: (screen: Screen) => void
}

export default function HistorySection({ onNavigate }: HistorySectionProps) {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [typeFilter, setTypeFilter] = useState<'all' | 'sign-to-text' | 'text-to-sign'>('all')
  const [langFilter, setLangFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const loadHistory = useCallback(() => {
    try {
      const stored = localStorage.getItem('signlingo_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const handleClearHistory = useCallback(() => {
    try {
      localStorage.removeItem('signlingo_history')
      setHistory([])
    } catch {
      // ignore
    }
  }, [])

  const filteredHistory = history.filter((item) => {
    if (typeFilter !== 'all' && item.type !== typeFilter) return false
    if (langFilter !== 'all' && item.language !== langFilter) return false
    return true
  })

  const uniqueLanguages = Array.from(new Set(history.map((h) => h.language).filter(Boolean)))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-wide text-foreground leading-relaxed">Translation History</h2>
          <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed mt-1">
            {history.length} translation{history.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        {history.length > 0 && (
          <Button
            variant="outline"
            onClick={handleClearHistory}
            className="min-h-[44px] px-4 font-medium tracking-wide border-2 text-destructive hover:bg-destructive hover:text-destructive-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2"
            aria-label="Clear all history"
          >
            <FiTrash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {/* Filters */}
      {history.length > 0 && (
        <Card className="border-2 border-border shadow-sm">
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex gap-2">
                {(['all', 'sign-to-text', 'text-to-sign'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={typeFilter === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTypeFilter(type)}
                    className="min-h-[44px] font-medium tracking-wide border-2 focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    aria-label={`Filter by ${type === 'all' ? 'all types' : type}`}
                    aria-pressed={typeFilter === type}
                  >
                    {type === 'all' ? 'All' : type === 'sign-to-text' ? 'Sign-to-Text' : 'Text-to-Sign'}
                  </Button>
                ))}
              </div>
              <Select value={langFilter} onValueChange={setLangFilter}>
                <SelectTrigger className="w-36 border-2 h-11 font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2" aria-label="Filter by language">
                  <SelectValue placeholder="All Languages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {uniqueLanguages.map((lang) => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* History list */}
      {filteredHistory.length === 0 ? (
        <Card className="border-2 border-border shadow-sm">
          <CardContent className="py-16 text-center">
            <FiClock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-bold tracking-wide text-foreground leading-relaxed mb-2">
              {history.length === 0 ? 'No translations yet' : 'No matching translations'}
            </h3>
            <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed mb-6">
              {history.length === 0
                ? 'Your translation history will appear here once you start translating.'
                : 'Try adjusting your filters to find what you are looking for.'}
            </p>
            {history.length === 0 && (
              <Button
                onClick={() => onNavigate('live-translator')}
                className="min-h-[44px] px-6 font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Start your first translation"
              >
                <FiArrowRight className="w-4 h-4 mr-2" />
                Start Your First Translation
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-3">
            {filteredHistory.map((item, idx) => {
              const isExpanded = expandedId === item.id
              return (
                <Card key={item.id || idx} className="border-2 border-border shadow-sm">
                  <CardContent className="py-4">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="w-full text-left focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-md"
                      aria-expanded={isExpanded}
                      aria-label={`Toggle details for translation ${idx + 1}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex gap-2 mb-2 flex-wrap">
                            <Badge variant={item.type === 'sign-to-text' ? 'default' : 'secondary'} className="text-xs font-medium tracking-wide">
                              {item.type === 'sign-to-text' ? 'Sign-to-Text' : 'Text-to-Sign'}
                            </Badge>
                            <Badge variant="outline" className="text-xs font-medium tracking-wide border-2">
                              {item.language ?? 'ASL'}
                            </Badge>
                          </div>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed truncate">
                            {item.input ?? ''}
                          </p>
                          {!isExpanded && (
                            <p className="text-xs font-medium tracking-wide text-muted-foreground leading-relaxed truncate mt-1">
                              {item.output ?? ''}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs font-medium tracking-wide text-muted-foreground">
                            {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                          </span>
                          {isExpanded ? <FiChevronUp className="w-4 h-4 text-muted-foreground" /> : <FiChevronDown className="w-4 h-4 text-muted-foreground" />}
                        </div>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 pt-3 border-t-2 border-border space-y-3">
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-1">Input</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{item.input ?? ''}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-1">Output</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{item.output ?? ''}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-1">Timestamp</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">
                            {item.timestamp ? new Date(item.timestamp).toLocaleString() : 'Unknown'}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  )
}
