'use client'

import { useState, useCallback } from 'react'
import { FiType, FiArrowRight, FiAlertCircle, FiCheck } from 'react-icons/fi'
import { HiHandRaised } from 'react-icons/hi2'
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

const TEXT_TO_SIGN_AGENT = '69a298d9b465805dc60ec981'

interface SignStep {
  step_number: number
  sign_word: string
  hand_shape: string
  position: string
  movement: string
  facial_expression: string
  tip: string
}

interface TextToSignResult {
  original_text: string
  sign_language: string
  total_steps: number
  steps: SignStep[]
  grammar_note: string
}

interface TextToSignSectionProps {
  onActiveAgent: (id: string | null) => void
  sampleMode: boolean
}

const SAMPLE_RESULT: TextToSignResult = {
  original_text: 'Hello, how are you?',
  sign_language: 'ASL',
  total_steps: 3,
  steps: [
    {
      step_number: 1,
      sign_word: 'HELLO',
      hand_shape: 'Open hand, fingers together',
      position: 'Start at forehead, right side',
      movement: 'Move hand outward in a small wave motion',
      facial_expression: 'Friendly, slightly raised eyebrows',
      tip: 'Keep fingers together and wave naturally',
    },
    {
      step_number: 2,
      sign_word: 'HOW',
      hand_shape: 'Both hands in fists, thumbs up, knuckles touching',
      position: 'In front of chest',
      movement: 'Roll hands forward while opening fingers',
      facial_expression: 'Questioning look',
      tip: 'The rolling motion is key to distinguishing HOW from similar signs',
    },
    {
      step_number: 3,
      sign_word: 'YOU',
      hand_shape: 'Index finger pointing',
      position: 'In front of body',
      movement: 'Point toward the person you are addressing',
      facial_expression: 'Maintain questioning expression',
      tip: 'Direct eye contact while pointing is important in ASL',
    },
  ],
  grammar_note: 'In ASL, the question word can come at the end. Facial expressions for questions (raised eyebrows for yes/no, furrowed for wh-questions) are grammatically required.',
}

export default function TextToSignSection({ onActiveAgent, sampleMode }: TextToSignSectionProps) {
  const [inputText, setInputText] = useState('')
  const [language, setLanguage] = useState('ASL')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TextToSignResult | null>(null)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const displayResult = sampleMode && !result ? SAMPLE_RESULT : result
  const charCount = inputText.length

  const handleConvert = useCallback(async () => {
    const text = inputText.trim()
    if (!text) return
    setLoading(true)
    setError('')
    setStatusMsg('')
    setResult(null)
    onActiveAgent(TEXT_TO_SIGN_AGENT)

    try {
      const res = await callAIAgent(
        `Convert the following text into step-by-step ${language} sign language instructions: "${text}"`,
        TEXT_TO_SIGN_AGENT
      )

      if (res.success) {
        const data = res.response?.result || {}
        const steps = Array.isArray(data.steps) ? data.steps : []
        const parsed: TextToSignResult = {
          original_text: typeof data.original_text === 'string' ? data.original_text : text,
          sign_language: typeof data.sign_language === 'string' ? data.sign_language : language,
          total_steps: typeof data.total_steps === 'number' ? data.total_steps : steps.length,
          steps: steps.map((s: Record<string, unknown>, i: number) => ({
            step_number: typeof s?.step_number === 'number' ? s.step_number : i + 1,
            sign_word: typeof s?.sign_word === 'string' ? s.sign_word : '',
            hand_shape: typeof s?.hand_shape === 'string' ? s.hand_shape : '',
            position: typeof s?.position === 'string' ? s.position : '',
            movement: typeof s?.movement === 'string' ? s.movement : '',
            facial_expression: typeof s?.facial_expression === 'string' ? s.facial_expression : '',
            tip: typeof s?.tip === 'string' ? s.tip : '',
          })),
          grammar_note: typeof data.grammar_note === 'string' ? data.grammar_note : '',
        }
        setResult(parsed)
        setStatusMsg('Sign language guide generated successfully')

        // Save to history
        try {
          const stored = localStorage.getItem('signlingo_history')
          const history = stored ? JSON.parse(stored) : []
          const newItem = {
            id: Date.now().toString(),
            type: 'text-to-sign' as const,
            language: parsed.sign_language,
            input: text,
            output: `${parsed.total_steps} steps generated`,
            timestamp: new Date().toISOString(),
          }
          const updated = [newItem, ...(Array.isArray(history) ? history : [])].slice(0, 50)
          localStorage.setItem('signlingo_history', JSON.stringify(updated))
        } catch {
          // ignore
        }
      } else {
        setError(res.error || 'Failed to generate sign language guide')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      onActiveAgent(null)
    }
  }, [inputText, language, onActiveAgent])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-wide text-foreground leading-relaxed">Text to Sign</h2>
        <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed mt-1">
          Convert any text into detailed sign language instructions
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Input card */}
        <Card className="border-2 border-border shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-bold tracking-wide leading-relaxed flex items-center gap-2">
                <FiType className="w-5 h-5 text-primary" />
                Enter Text
              </CardTitle>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-28 border-2 h-11 font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2" aria-label="Select target sign language">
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
            <div>
              <Label htmlFor="text-input" className="sr-only">Text to convert</Label>
              <Textarea
                id="text-input"
                placeholder="Type the text you want to convert to sign language..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[100px] border-2 font-medium tracking-wide text-base focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-label="Text to convert to sign language"
              />
              <p className="text-xs font-medium tracking-wide text-muted-foreground mt-1 text-right">
                {charCount} characters
              </p>
            </div>
            <Button
              onClick={handleConvert}
              disabled={loading || !inputText.trim()}
              className="w-full min-h-[44px] font-medium tracking-wide focus:ring-2 focus:ring-ring focus:ring-offset-2"
              aria-label="Convert text to sign language"
            >
              {loading ? (
                <>
                  <FiArrowRight className="w-4 h-4 mr-2 animate-spin" />
                  Converting...
                </>
              ) : (
                <>
                  <HiHandRaised className="w-4 h-4 mr-2" />
                  Convert to Sign
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Status */}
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

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="border-2 border-border shadow-sm">
                <CardContent className="py-4 space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && displayResult && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Badge variant="outline" className="text-xs font-medium tracking-wide border-2">
                {displayResult.sign_language}
              </Badge>
              <Badge variant="secondary" className="text-xs font-medium tracking-wide">
                {displayResult.total_steps} steps
              </Badge>
              <span className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed">
                &quot;{displayResult.original_text}&quot;
              </span>
            </div>

            <ScrollArea className="max-h-[500px]">
              <div className="space-y-4">
                {Array.isArray(displayResult.steps) && displayResult.steps.map((step, idx) => (
                  <Card key={idx} className="border-2 border-border shadow-sm">
                    <CardContent className="py-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {step.step_number}
                        </div>
                        <h3 className="text-base font-bold tracking-wide text-foreground leading-relaxed">
                          {step.sign_word}
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-11">
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-0.5">Hand Shape</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{step.hand_shape}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-0.5">Position</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{step.position}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-0.5">Movement</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{step.movement}</p>
                        </div>
                        <div>
                          <p className="text-xs font-bold tracking-wide text-muted-foreground mb-0.5">Facial Expression</p>
                          <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">{step.facial_expression}</p>
                        </div>
                      </div>
                      {step.tip && (
                        <div className="pl-11 mt-1">
                          <p className="text-xs font-medium tracking-wide text-muted-foreground leading-relaxed italic">
                            Tip: {step.tip}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            {displayResult.grammar_note && (
              <>
                <Separator />
                <Card className="border-2 border-border bg-muted shadow-sm">
                  <CardContent className="py-4">
                    <p className="text-xs font-bold tracking-wide text-muted-foreground mb-1">Grammar Note</p>
                    <p className="text-sm font-medium tracking-wide text-foreground leading-relaxed">
                      {displayResult.grammar_note}
                    </p>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {!loading && !displayResult && !error && (
          <Card className="border-2 border-border shadow-sm">
            <CardContent className="py-10 text-center">
              <HiHandRaised className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium tracking-wide text-muted-foreground leading-relaxed">
                Enter some text above and click &quot;Convert to Sign&quot; to see step-by-step instructions
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
