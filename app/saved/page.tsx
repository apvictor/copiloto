"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { BookOpen, Clock, Trash2, Download, ArrowLeft, FolderOpen } from "lucide-react"
import { getSavedLessons, deleteLesson } from "@/lib/store"
import { generatePDF } from "@/lib/pdf-generator"
import type { GeneratedLesson } from "@/lib/types"
import { Toaster } from "@/components/ui/toaster"
import { useToast } from "@/hooks/use-toast"

const contentTypeLabels = {
  theory: "Teoria",
  "theory-quiz": "Teoria + Quiz",
  quiz: "Quiz",
}

export default function SavedLessonsPage() {
  const [lessons, setLessons] = useState<GeneratedLesson[]>([])
  const { toast } = useToast()

  useEffect(() => {
    setLessons(getSavedLessons())
  }, [])

  const handleDelete = (id: string) => {
    deleteLesson(id)
    setLessons(getSavedLessons())
    toast({
      title: "Aula excluida",
      description: "A aula foi removida com sucesso.",
    })
  }

  const handleDownload = async (lesson: GeneratedLesson) => {
    try {
      await generatePDF(lesson)
      toast({
        title: "PDF gerado!",
        description: "O arquivo foi baixado automaticamente.",
      })
    } catch (error) {
      toast({
        title: "Erro ao gerar PDF",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Aulas Salvas</h2>
            <p className="mt-1 text-muted-foreground">
              Gerencie seus planos de aula salvos para reutilizacao
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Link>
          </Button>
        </div>

        {lessons.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <FolderOpen className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">Nenhuma aula salva</h3>
              <p className="mt-1 text-center text-sm text-muted-foreground">
                Crie um novo plano de aula e salve para acessar aqui posteriormente.
              </p>
              <Button className="mt-6" asChild>
                <Link href="/">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Criar Novo Plano
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {lessons.map((lesson) => (
              <Card key={lesson.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{lesson.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {lesson.config.subject} - {lesson.classInfo.className}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline">{contentTypeLabels[lesson.config.contentType]}</Badge>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {lesson.config.duration} min
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 grid gap-2 text-sm md:grid-cols-3">
                    <div>
                      <span className="text-muted-foreground">Escola:</span>{" "}
                      {lesson.classInfo.schoolName}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Serie:</span> {lesson.classInfo.grade}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Criado em:</span>{" "}
                      {new Date(lesson.createdAt).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleDownload(lesson)}>
                      <Download className="mr-2 h-4 w-4" />
                      Baixar PDF
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive bg-transparent">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir aula?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta acao nao pode ser desfeita. A aula sera permanentemente removida.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(lesson.id)}>
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Toaster />
    </div>
  )
}
