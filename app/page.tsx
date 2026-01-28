"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { StepIndicator } from "@/components/step-indicator"
import { ClassInfoForm } from "@/components/forms/class-info-form"
import { LessonConfigForm } from "@/components/forms/lesson-config-form"
import { ReviewStep } from "@/components/forms/review-step"
import { LessonResult } from "@/components/lesson-result"
import { ResultActions } from "@/components/result-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, ArrowRight, Sparkles, Loader2, Info } from "lucide-react"
import type { ClassInfo, LessonConfig, GeneratedLesson, FormData } from "@/lib/types"
import { generateLessonContent } from "@/lib/ai-generator"
import { Toaster } from "@/components/ui/toaster"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AccessibilityTab } from "@/components/accessibility-tab"
import { FileText, Eye } from "lucide-react"

const steps = [
  { id: 1, title: "Turma", description: "Informacoes da turma" },
  { id: 2, title: "Aula", description: "Configuracao da aula" },
  { id: 3, title: "Revisao", description: "Revisar e gerar" },
]

const initialClassInfo: ClassInfo = {
  schoolName: "",
  className: "",
  grade: "",
  numberOfStudents: 0,
  period: "morning",
}

const initialLessonConfig: LessonConfig = {
  subject: "",
  topic: "",
  duration: 50,
  learningObjectives: "",
  aiModel: "gemini",
  contentType: "theory-quiz",
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1)
  const [classInfo, setClassInfo] = useState<ClassInfo>(initialClassInfo)
  const [lessonConfig, setLessonConfig] = useState<LessonConfig>(initialLessonConfig)
  const [generatedLesson, setGeneratedLesson] = useState<GeneratedLesson | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const formData: FormData = { classInfo, lessonConfig }

  const validateStep = (step: number): boolean => {
    if (step === 1) {
      return !!(classInfo.schoolName && classInfo.className && classInfo.grade && classInfo.numberOfStudents > 0)
    }
    if (step === 2) {
      return !!(lessonConfig.subject && lessonConfig.topic && lessonConfig.duration > 0)
    }
    return true
  }

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    try {
      const lesson = await generateLessonContent(formData)
      setGeneratedLesson(lesson)
    } catch (err) {
      setError("Ocorreu um erro ao gerar o conteudo. Por favor, tente novamente.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleReset = () => {
    setGeneratedLesson(null)
    setCurrentStep(1)
    setClassInfo(initialClassInfo)
    setLessonConfig(initialLessonConfig)
  }

  const handleSaved = (lesson: GeneratedLesson) => {
    setGeneratedLesson(lesson)
  }

  // Show result screen if lesson is generated
  if (generatedLesson) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-4xl px-4 py-8">
          <ResultActions lesson={generatedLesson} onBack={handleReset} onSaved={handleSaved} />
          <div className="mt-6">
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="content" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Conteúdo da Aula
                </TabsTrigger>
                <TabsTrigger value="accessibility" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Acessibilidade
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="content">
                <LessonResult lesson={generatedLesson} />
              </TabsContent>
              
              <TabsContent value="accessibility">
                <AccessibilityTab lesson={generatedLesson} />
              </TabsContent>
            </Tabs>
          </div>
        </main>
        <Toaster />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-foreground">Criar Novo Plano de Aula</h2>
          <p className="mt-2 text-muted-foreground">
            Preencha as informacoes abaixo para gerar um plano de aula personalizado
          </p>
        </div>

        <StepIndicator steps={steps} currentStep={currentStep} />

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-6">
          {currentStep === 1 && <ClassInfoForm data={classInfo} onChange={setClassInfo} />}
          {currentStep === 2 && <LessonConfigForm data={lessonConfig} onChange={setLessonConfig} />}
          {currentStep === 3 && <ReviewStep data={formData} />}

          <Card>
            <CardContent className="flex items-center justify-between pt-6">
              <Button variant="outline" onClick={handleBack} disabled={currentStep === 1 || isGenerating}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>

              {currentStep < 3 ? (
                <Button onClick={handleNext} disabled={!validateStep(currentStep)}>
                  Proximo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleGenerate} disabled={isGenerating || !validateStep(1) || !validateStep(2)}>
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Gerar Plano de Aula
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>

          {currentStep === 1 && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                As informacoes da turma ajudam a IA a personalizar o conteudo para o nivel de aprendizado dos alunos.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </main>
      <Toaster />
    </div>
  )
}
