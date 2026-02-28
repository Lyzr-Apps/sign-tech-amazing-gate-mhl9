'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { FiMessageCircle, FiX, FiSend, FiHelpCircle } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { callAIAgent } from '@/lib/aiAgent'

const HELP_AGENT = '69a298d9a96eb35aa78a9d28'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  relatedTopics?: string[]
  category?: string
}

interface HelpChatWidgetProps {
  onActiveAgent: (id: string | null) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-bold text-xs mt-2 mb-0.5">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-bold text-sm mt-2 mb-0.5">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-base mt-2 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) {
          const parts = line.slice(2).split(/\*\*(.*?)\*\*/g)
          return (
            <li key={i} className="ml-3 list-disc text-xs leading-relaxed">
              {parts.length === 1 ? line.slice(2) : parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-bold">{p}</strong> : p)}
            </li>
          )
        }
        if (!line.trim()) return <div key={i} className="h-0.5" />
        const parts = line.split(/\*\*(.*?)\*\*/g)
        return (
          <p key={i} className="text-xs leading-relaxed">
            {parts.length === 1 ? line : parts.map((p, j) => j % 2 === 1 ? <strong key={j} className="font-bold">{p}</strong> : p)}
          </p>
        )
      })}
    </div>
  )
}

export default function HelpChatWidget({ onActiveAgent }: HelpChatWidgetProps) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleSend = useCallback(async (text?: string) => {
    const msgText = (text || inputValue).trim()
    if (!msgText || loading) return

    setInputValue('')
    const userMsg: ChatMessage = { role: 'user', content: msgText }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)
    onActiveAgent(HELP_AGENT)

    try {
      const res = await callAIAgent(msgText, HELP_AGENT)
      if (res.success) {
        const data = res.response?.result || {}
        const answer = typeof data.answer === 'string' ? data.answer : (typeof data.text === 'string' ? data.text : 'I could not generate a response. Please try again.')
        const relatedTopics = Array.isArray(data.related_topics) ? data.related_topics.filter((t: unknown) => typeof t === 'string') : []
        const category = typeof data.category === 'string' ? data.category : ''
        const assistantMsg: ChatMessage = { role: 'assistant', content: answer, relatedTopics, category }
        setMessages((prev) => [...prev, assistantMsg])
      } else {
        const errMsg: ChatMessage = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }
        setMessages((prev) => [...prev, errMsg])
      }
    } catch {
      const errMsg: ChatMessage = { role: 'assistant', content: 'Network error. Please check your connection and try again.' }
      setMessages((prev) => [...prev, errMsg])
    } finally {
      setLoading(false)
      onActiveAgent(null)
    }
  }, [inputValue, loading, onActiveAgent])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }, [handleSend])

  return (
    <>
      {/* Chat panel */}
      {open && (
        <Card className="fixed bottom-20 right-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] border-2 border-border shadow-lg flex flex-col" style={{ height: '480px' }}>
          <CardHeader className="py-3 px-4 border-b-2 border-border flex-shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold tracking-wide leading-relaxed flex items-center gap-2">
                <FiHelpCircle className="w-4 h-4 text-primary" />
                SignLingo Help
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                className="h-9 w-9 focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Close help chat"
              >
                <FiX className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div ref={scrollRef} className="p-4 space-y-3">
                {messages.length === 0 && !loading && (
                  <div className="text-center py-8">
                    <FiHelpCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-xs font-medium tracking-wide text-muted-foreground leading-relaxed">
                      Ask me anything about sign language or how to use SignLingo!
                    </p>
                  </div>
                )}

                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-lg px-3 py-2 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground border-2 border-border'}`}>
                      {msg.role === 'assistant' ? renderMarkdown(msg.content) : (
                        <p className="text-xs font-medium tracking-wide leading-relaxed">{msg.content}</p>
                      )}
                      {msg.role === 'assistant' && msg.category && (
                        <Badge variant="outline" className="text-[10px] font-medium tracking-wide border mt-2">
                          {msg.category}
                        </Badge>
                      )}
                      {msg.role === 'assistant' && Array.isArray(msg.relatedTopics) && msg.relatedTopics.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {msg.relatedTopics.map((topic, ti) => (
                            <button
                              key={ti}
                              onClick={() => handleSend(topic)}
                              className="text-[10px] font-medium tracking-wide px-2 py-1 rounded-md bg-secondary text-secondary-foreground border border-border hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                              aria-label={`Ask about ${topic}`}
                            >
                              {topic}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] rounded-lg px-3 py-2 bg-muted border-2 border-border space-y-1.5">
                      <Skeleton className="h-3 w-40" />
                      <Skeleton className="h-3 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>

          <div className="p-3 border-t-2 border-border flex-shrink-0">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question..."
                className="flex-1 border-2 h-11 font-medium tracking-wide text-sm focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Type your help question"
                disabled={loading}
              />
              <Button
                onClick={() => handleSend()}
                disabled={loading || !inputValue.trim()}
                className="h-11 w-11 p-0 flex-shrink-0 focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Send message"
              >
                <FiSend className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* FAB */}
      <Button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 h-14 w-14 rounded-full shadow-lg p-0 focus:ring-2 focus:ring-ring focus:ring-offset-2"
        aria-label={open ? 'Close help chat' : 'Open help chat'}
      >
        {open ? <FiX className="w-6 h-6" /> : <FiMessageCircle className="w-6 h-6" />}
      </Button>
    </>
  )
}
