"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Eye, 
  BookOpen, 
  Brain, 
  Clock, 
  Pencil, 
  Coffee, 
  MessageSquare, 
  Users, 
  FileText,
  CheckCircle,
  Volume2,
  ZoomIn,
  Palette,
  ListChecks
} from "lucide-react"
import type { GeneratedLesson } from "@/lib/types"

interface AccessibilityTabProps {
  lesson: GeneratedLesson
}

// Função para extrair etapas do conteúdo da aula
function extractStepsFromContent(content: string): { icon: string; title: string; duration: string; description: string }[] {
  const steps: { icon: string; title: string; duration: string; description: string }[] = []
  
  // Padrões comuns de etapas em planos de aula
  const patterns = [
    { keyword: "introdução", icon: "intro", title: "Introdução", duration: "5 min" },
    { keyword: "contextualização", icon: "context", title: "Contextualização", duration: "5 min" },
    { keyword: "leitura", icon: "read", title: "Leitura do Texto", duration: "10 min" },
    { keyword: "explicação", icon: "explain", title: "Explicação", duration: "15 min" },
    { keyword: "exercício", icon: "exercise", title: "Exercícios", duration: "15 min" },
    { keyword: "atividade", icon: "activity", title: "Atividade Prática", duration: "15 min" },
    { keyword: "discussão", icon: "discussion", title: "Discussão em Grupo", duration: "10 min" },
    { keyword: "intervalo", icon: "break", title: "Intervalo", duration: "5 min" },
    { keyword: "revisão", icon: "review", title: "Revisão", duration: "10 min" },
    { keyword: "quiz", icon: "quiz", title: "Quiz de Fixação", duration: "10 min" },
    { keyword: "conclusão", icon: "conclusion", title: "Conclusão", duration: "5 min" },
    { keyword: "encerramento", icon: "conclusion", title: "Encerramento", duration: "5 min" },
  ]
  
  const contentLower = content.toLowerCase()
  
  patterns.forEach(pattern => {
    if (contentLower.includes(pattern.keyword)) {
      steps.push({
        icon: pattern.icon,
        title: pattern.title,
        duration: pattern.duration,
        description: `Momento de ${pattern.title.toLowerCase()} da aula`
      })
    }
  })
  
  // Se não encontrou etapas, criar uma rotina padrão
  if (steps.length === 0) {
    return [
      { icon: "intro", title: "Início da Aula", duration: "5 min", description: "Acolhimento e organização" },
      { icon: "explain", title: "Explicação do Conteúdo", duration: "20 min", description: "Professor explica o tema" },
      { icon: "exercise", title: "Atividade Prática", duration: "15 min", description: "Alunos fazem exercícios" },
      { icon: "break", title: "Pausa", duration: "5 min", description: "Momento de descanso" },
      { icon: "conclusion", title: "Encerramento", duration: "5 min", description: "Resumo e despedida" },
    ]
  }
  
  return steps
}

// Componente de ícone para a rotina visual
function StepIcon({ type }: { type: string }) {
  const iconClass = "h-8 w-8"
  
  switch (type) {
    case "intro":
    case "context":
      return <Users className={iconClass} />
    case "read":
      return <BookOpen className={iconClass} />
    case "explain":
      return <MessageSquare className={iconClass} />
    case "exercise":
    case "activity":
      return <Pencil className={iconClass} />
    case "discussion":
      return <Users className={iconClass} />
    case "break":
      return <Coffee className={iconClass} />
    case "review":
      return <ListChecks className={iconClass} />
    case "quiz":
      return <CheckCircle className={iconClass} />
    case "conclusion":
      return <FileText className={iconClass} />
    default:
      return <Clock className={iconClass} />
  }
}

export function AccessibilityTab({ lesson }: AccessibilityTabProps) {
  const [activeVersion, setActiveVersion] = useState<"dyslexia" | "lowVision" | "visual">("dyslexia")
  
  const content = lesson.theoryContent || ""
  const steps = extractStepsFromContent(content)
  
  // Formatar texto para versão dislexia
  const formatForDyslexia = (text: string) => {
    return text.split("\n\n").map((paragraph, index) => {
      // Remover marcadores de markdown
      let cleanText = paragraph
        .replace(/^##\s+/gm, "")
        .replace(/^###\s+/gm, "")
        .replace(/^-\s+/gm, "• ")
      
      return (
        <p 
          key={index} 
          className="mb-6 leading-loose text-lg"
          style={{ 
            fontFamily: "'OpenDyslexic', 'Comic Sans MS', sans-serif",
            letterSpacing: "0.05em",
            wordSpacing: "0.2em",
            lineHeight: "2"
          }}
        >
          {cleanText}
        </p>
      )
    })
  }
  
  // Formatar texto para versão alto contraste
  const formatForLowVision = (text: string) => {
    return text.split("\n\n").map((paragraph, index) => {
      let cleanText = paragraph
        .replace(/^##\s+/gm, "")
        .replace(/^###\s+/gm, "")
        .replace(/^-\s+/gm, "• ")
      
      const isHeading = paragraph.startsWith("##") || paragraph.startsWith("###")
      
      return (
        <p 
          key={index} 
          className={`mb-6 ${isHeading ? "text-3xl font-bold text-yellow-300" : "text-2xl text-white"}`}
          style={{ 
            lineHeight: "1.8",
            letterSpacing: "0.02em"
          }}
        >
          {cleanText}
        </p>
      )
    })
  }

  return (
    <div className="space-y-6">
      {/* Header da Acessibilidade */}
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Eye className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl">Recursos de Acessibilidade</CardTitle>
              <CardDescription>
                Versões adaptadas do conteúdo para diferentes necessidades
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs de Acessibilidade */}
      <Tabs defaultValue="dyslexia" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-auto p-1">
          <TabsTrigger 
            value="dyslexia" 
            className="flex flex-col gap-1 py-3 data-[state=active]:bg-amber-100"
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-xs">Dislexia</span>
          </TabsTrigger>
          <TabsTrigger 
            value="lowVision" 
            className="flex flex-col gap-1 py-3 data-[state=active]:bg-gray-800 data-[state=active]:text-white"
          >
            <ZoomIn className="h-5 w-5" />
            <span className="text-xs">Baixa Visão</span>
          </TabsTrigger>
          <TabsTrigger 
            value="visual" 
            className="flex flex-col gap-1 py-3 data-[state=active]:bg-purple-100"
          >
            <Brain className="h-5 w-5" />
            <span className="text-xs">TEA/TDAH</span>
          </TabsTrigger>
        </TabsList>

        {/* Versão para Dislexia */}
        <TabsContent value="dyslexia" className="mt-4">
          <Card className="border-2 border-amber-300">
            <CardHeader className="bg-amber-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Palette className="h-5 w-5 text-amber-600" />
                  <div>
                    <CardTitle className="text-lg">Versão para Dislexia</CardTitle>
                    <CardDescription>
                      Fonte OpenDyslexic, espaçamento aumentado, fundo suave
                    </CardDescription>
                  </div>
                </div>
                <Badge className="bg-amber-500">Dislexia-Friendly</Badge>
              </div>
            </CardHeader>
            <CardContent 
              className="p-6 mt-0"
              style={{ 
                backgroundColor: "#FFF9E6",
                minHeight: "300px"
              }}
            >
              {/* Instruções */}
              <div className="mb-6 p-4 bg-amber-100 rounded-lg border border-amber-300">
                <p className="text-sm text-amber-800 flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <strong>Dica:</strong> Este formato usa fonte especial, maior espaçamento entre linhas e fundo amarelo-claro para facilitar a leitura.
                </p>
              </div>
              
              {/* Conteúdo formatado */}
              <div className="dyslexia-content">
                {content ? formatForDyslexia(content) : (
                  <p className="text-gray-500 italic">Nenhum conteúdo teórico disponível.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Versão para Baixa Visão */}
        <TabsContent value="lowVision" className="mt-4">
          <Card className="border-2 border-gray-700">
            <CardHeader className="bg-gray-900 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="h-5 w-5 text-yellow-400" />
                  <div>
                    <CardTitle className="text-lg text-white">Versão Alto Contraste</CardTitle>
                    <CardDescription className="text-gray-300">
                      Fundo escuro, letras grandes, preparado para leitores de tela
                    </CardDescription>
                  </div>
                </div>
                <Badge className="bg-yellow-500 text-black">Alto Contraste</Badge>
              </div>
            </CardHeader>
            <CardContent 
              className="p-6 bg-black min-h-[300px]"
              role="article"
              aria-label="Conteúdo em alto contraste para baixa visão"
            >
              {/* Controles de acessibilidade */}
              <div className="mb-6 p-4 bg-gray-900 rounded-lg border border-gray-700 flex items-center gap-4">
                <Button variant="outline" size="sm" className="bg-gray-800 text-white border-gray-600 hover:bg-gray-700">
                  <Volume2 className="h-4 w-4 mr-2" />
                  Ouvir Texto
                </Button>
                <Button variant="outline" size="sm" className="bg-gray-800 text-white border-gray-600 hover:bg-gray-700">
                  <ZoomIn className="h-4 w-4 mr-2" />
                  Aumentar Fonte
                </Button>
              </div>
              
              {/* Conteúdo formatado */}
              <div className="high-contrast-content">
                {content ? formatForLowVision(content) : (
                  <p className="text-2xl text-gray-400 italic">Nenhum conteúdo teórico disponível.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rotina Visual para TEA/TDAH */}
        <TabsContent value="visual" className="mt-4">
          <Card className="border-2 border-purple-300">
            <CardHeader className="bg-purple-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Brain className="h-5 w-5 text-purple-600" />
                  <div>
                    <CardTitle className="text-lg">Rotina Visual da Aula</CardTitle>
                    <CardDescription>
                      Linha do tempo com pictogramas para TEA e TDAH
                    </CardDescription>
                  </div>
                </div>
                <Badge className="bg-purple-500">Neurodivergente-Friendly</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 bg-purple-50/50">
              {/* Instruções */}
              <div className="mb-6 p-4 bg-purple-100 rounded-lg border border-purple-300">
                <p className="text-sm text-purple-800 flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  <strong>Sobre esta visualização:</strong> A rotina visual ajuda alunos com TEA ou TDAH a entenderem a sequência da aula de forma clara e previsível.
                </p>
              </div>

              {/* Linha do Tempo Visual */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg text-purple-900 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Linha do Tempo da Aula ({lesson.config.duration} minutos)
                </h3>
                
                {/* Timeline horizontal em telas grandes */}
                <div className="hidden md:flex items-start justify-between gap-2 overflow-x-auto pb-4">
                  {steps.map((step, index) => (
                    <div key={index} className="flex flex-col items-center min-w-[120px]">
                      {/* Card do passo */}
                      <div className="bg-white rounded-xl p-4 shadow-md border-2 border-purple-200 hover:border-purple-400 transition-colors w-full">
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                            <StepIcon type={step.icon} />
                          </div>
                          <span className="font-medium text-center text-sm">{step.title}</span>
                          <Badge variant="outline" className="text-xs">{step.duration}</Badge>
                        </div>
                      </div>
                      {/* Seta conectora */}
                      {index < steps.length - 1 && (
                        <div className="hidden md:block text-purple-300 text-2xl mt-2">→</div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Timeline vertical em telas pequenas */}
                <div className="md:hidden space-y-3">
                  {steps.map((step, index) => (
                    <div key={index} className="flex items-center gap-4">
                      {/* Número do passo */}
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      
                      {/* Card do passo */}
                      <div className="flex-grow bg-white rounded-xl p-4 shadow-md border-2 border-purple-200">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                            <StepIcon type={step.icon} />
                          </div>
                          <div>
                            <span className="font-medium">{step.title}</span>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{step.duration}</Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cards de Atividades Detalhados */}
              <div className="mt-8">
                <h3 className="font-semibold text-lg text-purple-900 mb-4 flex items-center gap-2">
                  <ListChecks className="h-5 w-5" />
                  O Que Vamos Fazer
                </h3>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {steps.map((step, index) => (
                    <Card key={index} className="bg-white border-2 border-purple-200 hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-3 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl text-purple-600 flex-shrink-0">
                            <StepIcon type={step.icon} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-purple-900">{step.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Clock className="h-3 w-3 text-purple-400" />
                              <span className="text-xs text-purple-600 font-medium">{step.duration}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Dicas para o Professor */}
              <div className="mt-8 p-4 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-xl border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                  <Brain className="h-4 w-4" />
                  Dicas para usar com alunos neurodivergentes:
                </h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Mostre esta linha do tempo no início da aula</li>
                  <li>• Avise antes de mudar de atividade</li>
                  <li>• Use um timer visual quando possível</li>
                  <li>• Permita pausas sensoriais se necessário</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
