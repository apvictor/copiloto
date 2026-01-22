"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Save, BookmarkCheck, ArrowLeft, Loader2 } from "lucide-react"
import type { GeneratedLesson } from "@/lib/types"
import { generatePDF } from "@/lib/pdf-generator"
import { saveLesson } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"

interface ResultActionsProps {
  lesson: GeneratedLesson
  onBack: () => void
  onSaved: (lesson: GeneratedLesson) => void
}

export function ResultActions({ lesson, onBack, onSaved }: ResultActionsProps) {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true)
    try {
      await generatePDF(lesson)
      toast({
        title: "PDF gerado com sucesso!",
        description: "O arquivo foi baixado automaticamente.",
      })
    } catch (error) {
      toast({
        title: "Erro ao gerar PDF",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 500))
      saveLesson(lesson)
      onSaved({ ...lesson, savedForFuture: true })
      toast({
        title: "Aula salva com sucesso!",
        description: "Você pode acessá-la em Aulas Salvas.",
      })
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Button variant="outline" onClick={onBack}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Criar Nova Aula
      </Button>
      <div className="flex gap-2">
        <Button variant="outline" onClick={handleDownloadPDF} disabled={isGeneratingPDF}>
          {isGeneratingPDF ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Baixar PDF
        </Button>
        {lesson.savedForFuture ? (
          <Button variant="secondary" disabled>
            <BookmarkCheck className="mr-2 h-4 w-4" />
            Salvo
          </Button>
        ) : (
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Salvar para Turmas Futuras
          </Button>
        )}
      </div>
    </div>
  )
}
