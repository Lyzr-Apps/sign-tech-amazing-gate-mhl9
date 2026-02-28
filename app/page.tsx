'use client'

import React, { useState, useCallback } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { FiActivity, FiVideo, FiType, FiHelpCircle } from 'react-icons/fi'

import Sidebar from './sections/Sidebar'
import DashboardSection from './sections/DashboardSection'
import LiveTranslatorSection from './sections/LiveTranslatorSection'
import TextToSignSection from './sections/TextToSignSection'
import HistorySection from './sections/HistorySection'
import HelpChatWidget from './sections/HelpChatWidget'
import type { Screen } from './sections/Sidebar'

// Agent info
const AGENTS = [
  { id: '69a298d8bb857be96e3e20f4', name: 'Sign-to-Text Refinement', purpose: 'Refines raw gesture predictions into natural language', icon: <FiVideo className="w-4 h-4" /> },
  { id: '69a298d9b465805dc60ec981', name: 'Text-to-Sign Guide', purpose: 'Generates step-by-step sign language instructions', icon: <FiType className="w-4 h-4" /> },
  { id: '69a298d9a96eb35aa78a9d28', name: 'SignLingo Help', purpose: 'Answers questions about sign language and the app', icon: <FiHelpCircle className="w-4 h-4" /> },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleNavigate = useCallback((screen: Screen) => {
    setActiveScreen(screen)
  }, [])

  const handleToggleMobile = useCallback(() => {
    setMobileOpen((prev) => !prev)
  }, [])

  const handleActiveAgent = useCallback((id: string | null) => {
    setActiveAgentId(id)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Sidebar */}
        <Sidebar
          activeScreen={activeScreen}
          onNavigate={handleNavigate}
          mobileOpen={mobileOpen}
          onToggleMobile={handleToggleMobile}
        />

        {/* Main content */}
        <main className="md:ml-64 min-h-screen">
          {/* Top bar */}
          <div className="sticky top-0 z-30 bg-background border-b-2 border-border px-4 md:px-8 py-3">
            <div className="flex items-center justify-between">
              <div className="md:hidden w-11" />
              <div className="flex items-center gap-3 ml-auto">
                <div className="flex items-center gap-2">
                  <Switch
                    id="sample-toggle"
                    checked={sampleMode}
                    onCheckedChange={setSampleMode}
                    aria-label="Toggle sample data"
                  />
                  <Label htmlFor="sample-toggle" className="text-sm font-medium tracking-wide cursor-pointer">
                    Sample Data
                  </Label>
                </div>
              </div>
            </div>
          </div>

          {/* Content area */}
          <div className="p-4 md:p-8 pb-32">
            {activeScreen === 'dashboard' && (
              <DashboardSection onNavigate={handleNavigate} />
            )}
            {activeScreen === 'live-translator' && (
              <LiveTranslatorSection onActiveAgent={handleActiveAgent} sampleMode={sampleMode} />
            )}
            {activeScreen === 'text-to-sign' && (
              <TextToSignSection onActiveAgent={handleActiveAgent} sampleMode={sampleMode} />
            )}
            {activeScreen === 'history' && (
              <HistorySection onNavigate={handleNavigate} />
            )}

            {/* Agent Info Section */}
            <div className="mt-12">
              <Separator className="mb-6" />
              <Card className="border-2 border-border shadow-sm">
                <CardContent className="py-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FiActivity className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-bold tracking-wide leading-relaxed">AI Agents</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {AGENTS.map((agent) => {
                      const isActive = activeAgentId === agent.id
                      return (
                        <div
                          key={agent.id}
                          className="flex items-start gap-2 p-2 rounded-lg border border-border"
                        >
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${isActive ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30'}`} />
                          <div className="min-w-0">
                            <p className="text-xs font-bold tracking-wide text-foreground leading-relaxed flex items-center gap-1.5">
                              {agent.icon}
                              {agent.name}
                              {isActive && (
                                <Badge variant="default" className="text-[9px] px-1.5 py-0 font-medium">
                                  Active
                                </Badge>
                              )}
                            </p>
                            <p className="text-[11px] font-medium tracking-wide text-muted-foreground leading-relaxed">
                              {agent.purpose}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Help Chat Widget — visible on all screens */}
        <HelpChatWidget onActiveAgent={handleActiveAgent} />
      </div>
    </ErrorBoundary>
  )
}
