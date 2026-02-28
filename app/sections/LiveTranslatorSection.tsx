'use client'

import { useState, useCallback } from 'react'
import { FiVideo, FiRefreshCw, FiVolume2, FiTrash2, FiCheck, FiAlertCircle } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/lib/aiAgent'

const SIGN_TO_TEXT_AGENT = '69a298d8bb857be96e3e20f4'

interface RefinedResult {
  refined_text: string
  confidence: string
  sign_language: string
  notes: string
}

interface LiveTranslatorSectionProps {
  onActiveAgent: (id: string | null) => void
  sampleMode: boolean
}

const SAMPLE_RAW = 'HELLO WORLD GOOD MORNING HOW YOU TODAY'
const SAMPLE_RESULT: RefinedResult = {
  refined_text: 'Hello world! Good morning, how are you today?',
  confidence: 'high',
  sign_language: 'ASL',
  notes: 'The sign sequence was clear. "YOU" in ASL context was interpreted as "are you" based on the grammatical flow.',
}

export default function LiveTranslatorSection({ onActiveAgent, sampleMode }: LiveTranslatorSectionProps) {
  const [rawText, setRawText] = useState('')
  const [language, setLanguage] = useState('ASL')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<RefinedResult | null>(null)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const displayRaw = sampleMode && !rawText ? SAMPLE_RAW : rawText
  const displayResult = sampleMode && !result ? SAMPLE_RESULT : result

  const handleRefine = useCallback(async () => {
    const text = rawText.trim()
    if (!text) return
    setLoading(true)
    setError('')
    setStatusMsg('')
    setResult(null)
    onActiveAgent(SIGN_TO_TEXT_AGENT)

    try {
      const res = await callAIAgent(
        `Refine the following raw sign language gesture predictions into natural language. Sign language: ${language}. Raw predictions: ${text}`,
        SIGN_TO_TEXT_AGENT
      )

      if (res.success) {
        const data = res.response?.result || {}
        const refined: RefinedResult = {
          refined_text: typeof data.refined_text === 'string' ? data.refined_text : '',
          confidence: typeof data.confidence === 'string' ? data.confidence : 'unknown',
          sign_language: typeof data.sign_language === 'string' ? data.sign_language : language,
          notes: typeof data.notes === 'string' ? data.notes : '',
        }
        setResult(refined)
        setStatusMsg('Translation refined successfully')

        // Save to history
        try {
          const stored = localStorage.getItem('signlingo_history')
          const history = stored ? JSON.parse(stored) : []
          const newItem = {
            id: Date.now().toString(),
            type: 'sign-to-text' as const,
            language: refined.sign_language,
            input: text,
            output: refined.refined_text,
            timestamp: new Date().toISOString(),
          }
          const updated = [newItem, ...(Array.isArray(history) ? history : [])].slice(0, 50)
          localStorage.setItem('signlingo_history', JSON.stringify(updated))
        } catch {
          // ignore localStorage errors
        }
      } else {
        setError(res.error || 'Failed to refine translation')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onActiveAgent(null)
    }
  }, [rawText, language, onActiveAgent])

  const handleReadAloud = useCallback(() => {
    const textToRead = displayResult?.refined_text
    if (!textToRead || typeof window === 'undefined') return
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(textToRead)
      utterance.rate = 0.9
      utterance.pitch = 1
      window.speechSynthesis.speak(utterance)
    }
  }, [displayResult])

  const handleClear = useCallback(() => {
    setRawText('')
    setResult(null)
    setError('')
    setStatusMsg('')
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }, [])

  const confidenceColor = (c: string) => {
    if (c === 'high') return 'bg-accent text-accent-foreground'
    if (c === 'medium') return 'bg-yellow-600 text-white'
    return 'bg-destructive text-destructive-foreground'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide text-foreground leading-relaxed">Live Translator</h2>
        <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed mt-1">
          Enter raw gesture predictions to refine into natural language
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* LEFT: Input area (3/5) */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="border-2 border-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold tracking-wide leading-relaxed flex items-center gap-2">
                  <FiVideo className="w-5 h-5 text-primary" />
                  Gesture Input
                </CardTitle>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-28 border-2 h-11 font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2" aria-label="Select sign language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ASL">ASL</SelectItem>
                    <SelectItem value="BSL">BSL</SelectItem>
                    <SelectItem value="ISL">ISL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Simulated webcam area */}
              <div className="bg-muted rounded-lg p-4 border-2 border-border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-full bg-accent animate-pulse" />
                  <span className="text-xs font-medium tracking-wide text-muted-foreground">
                    Simulated Gesture Input
                  </span>
                </div>
                <Label htmlFor="raw-gesture" className="text-sm font-medium tracking-wide leading-relaxed">
                  Raw Gesture Predictions
                </Label>
                <Textarea
                  id="raw-gesture"
                  placeholder="Type raw gesture predictions here, e.g. HELLO WORLD GOOD MORNING"
                  value={sampleMode && !rawText ? SAMPLE_RAW : rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  className="mt-2 min-h-[120px] border-2 font-medium tracking-wide text-base focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Enter raw gesture predictions"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={handleRefine}
                  disabled={loading || (!rawText.trim() && !sampleMode)}
                  className="min-h-[44px] px-6 font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Refine translation"
                >
                  {loading ? (
                    <>
                      <FiRefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Refining...
                    </>
                  ) : (
                    <>
                      <FiRefreshCw className="w-4 h-4 mr-2" />
                      Refine Translation
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleReadAloud}
                  disabled={!displayResult?.refined_text}
                  className="min-h-[44px] px-4 font-medium tracking-wide border-2 focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Read aloud refined text"
                >
                  <FiVolume2 className="w-4 h-4 mr-2" />
                  Read Aloud
                </Button>
                <Button
                  variant="outline"
                  onClick={handleClear}
                  className="min-h-[44px] px-4 font-medium tracking-wide border-2 focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Clear all fields"
                >
                  <FiTrash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: Results (2/5) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Status messages */}
          {error && (
            <Card className="border-2 border-destructive shadow-sm">
              <CardContent className="py-3 flex items-center gap-2">
                <FiAlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                <p className="text-sm font-medium tracking-wide text-destructive leading-relaxed">{error}</p>
              </CardContent>
            </Card>
          )}
          {statusMsg && !error && (
            <Card className="border-2 border-accent shadow-sm">
              <CardContent className="py-3 flex items-center gap-2">
                <FiCheck className="w-4 h-4 text-accent flex-shrink-0" />
                <p className="text-sm font-medium tracking-wide leading-relaxed">{statusMsg}</p>
              </CardContent>
            </Card>
          )}

          {/* Loading skeleton */}
          {loading && (
            <Card className="border-2 border-border shadow-sm">
              <CardHeader><CardTitle className="text-base font-bold tracking-wide">Processing...</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-20 mt-4" />
              </CardContent>
            </Card>
          )}

          {/* Result card */}
          {!loading && displayResult && (
            <Card className="border-2 border-border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold tracking-wide leading-relaxed">Refined Output</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ScrollArea className="max-h-48">
                  <p className="text-base font-medium tracking-wide text-foreground leading-relaxed">
                    {displayResult.refined_text}
                  </p>
                </ScrollArea>

                <Separator />

                <div className="flex flex-wrap gap-2">
                  <Badge className={`text-xs font-medium tracking-wide ${confidenceColor(displayResult.confidence)}`}>
                    Confidence: {displayResult.confidence}
                  </Badge>
                  <Badge variant="outline" className="text-xs font-medium tracking-wide border-2">
                    {displayResult.sign_language}
                  </Badge>
                </div>

                {displayResult.notes && (
                  <div className="bg-muted rounded-lg p-3 border-2 border-border">
                    <p className="text-xs font-bold tracking-wide text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">
                      {displayResult.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {!loading && !displayResult && !error && (
            <Card className="border-2 border-border shadow-sm">
              <CardContent className="py-10 text-center">
                <FiVideo className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed">
                  Enter gesture predictions and click &quot;Refine Translation&quot; to get started
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
