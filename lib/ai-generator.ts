import type { FormData, GeneratedLesson, QuizQuestion } from "./types"
import { generateId } from "./store"

// Real AI integration using API route
async function callAI(prompt: string, model: string): Promise<string> {
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Erro desconhecido' }))
      console.error('Erro na API:', errorData)
      throw new Error(errorData.details || errorData.error || "Erro ao chamar API de IA")
    }

    const data = await response.json()
    if (!data.text) {
      throw new Error("Resposta da API não contém texto")
    }
    return data.text
  } catch (error) {
    console.error("Error calling AI:", error)
    // Fallback to simulated content if AI fails
    throw error
  }
}

export async function generateLessonContent(formData: FormData): Promise<GeneratedLesson> {
  const { classInfo, lessonConfig } = formData
  const includeTheory = lessonConfig.contentType === "theory" || lessonConfig.contentType === "theory-quiz"
  const includeQuiz = lessonConfig.contentType === "quiz" || lessonConfig.contentType === "theory-quiz"

  let theoryContent: string | undefined
  let quiz: QuizQuestion[] | undefined

  if (includeTheory) {
    const theoryPrompt = `Você é um assistente especializado em educação brasileira. Crie um plano de aula completo e detalhado para professores da rede pública brasileira.

CONTEXTO DA AULA:
- Disciplina: ${lessonConfig.subject}
- Assunto/Tema: ${lessonConfig.topic}
- Turma: ${classInfo.className}
- Série/Ano: ${classInfo.grade}
- Escola: ${classInfo.schoolName}
- Número de alunos: ${classInfo.numberOfStudents}
- Período: ${classInfo.period === 'morning' ? 'Manhã' : classInfo.period === 'afternoon' ? 'Tarde' : 'Noite'}
- Duração da aula: ${lessonConfig.duration} minutos
${lessonConfig.learningObjectives ? `- Objetivos de aprendizagem: ${lessonConfig.learningObjectives}` : ''}

INSTRUÇÕES PARA GERAÇÃO DO CONTEÚDO:

1. ESTRUTURA OBRIGATÓRIA (use markdown):
   - ## Introdução (contextualize o tema)
   - ## Objetivos de Aprendizagem (liste 3-5 objetivos claros e mensuráveis)
   - ## Desenvolvimento do Conteúdo (conteúdo principal, dividido em subseções com ###)
   - ## Exemplos Práticos (exemplos reais e aplicáveis ao contexto dos alunos)
   - ## Atividades de Fixação (pelo menos 3 atividades diferentes)
   - ## Material Necessário (lista de materiais se houver)
   - ## Avaliação (como será avaliado o aprendizado)

2. CARACTERÍSTICAS DO CONTEÚDO:
   - Adequado ao nível da ${classInfo.grade}
   - Linguagem clara e acessível
   - Exemplos práticos do cotidiano dos alunos
   - Conexão com a Base Nacional Comum Curricular (BNCC)
   - Atividades que promovam participação ativa dos ${classInfo.numberOfStudents} alunos
   - Considerar o período ${classInfo.period === 'morning' ? 'matutino' : classInfo.period === 'afternoon' ? 'vespertino' : 'noturno'} para adequar o ritmo

3. FORMATO:
   - Use ## para títulos principais
   - Use ### para subtítulos
   - Use - para listas
   - Seja objetivo, mas completo
   - Mínimo de 800 palavras
   - Foque em metodologias ativas e participativas

Gere agora o conteúdo completo da aula seguindo rigorosamente esta estrutura e características.`

    try {
      // Use Gemini as default if not specified
      const modelToUse = lessonConfig.aiModel || "gemini"
      theoryContent = await callAI(theoryPrompt, modelToUse)
    } catch (error) {
      console.error("Erro ao gerar conteúdo teórico:", error)
      // Fallback to simulated content
      theoryContent = generateTheoryContent(lessonConfig.topic, lessonConfig.subject)
    }
  }

  if (includeQuiz) {
    const quizPrompt = `Você é um especialista em avaliação educacional. Crie um quiz completo sobre "${lessonConfig.topic}" na disciplina ${lessonConfig.subject} para alunos da ${classInfo.grade}.

CONTEXTO:
- Disciplina: ${lessonConfig.subject}
- Assunto: ${lessonConfig.topic}
- Série: ${classInfo.grade}
- Número de alunos: ${classInfo.numberOfStudents}

INSTRUÇÕES:
1. Gere EXATAMENTE 8 questões de múltipla escolha
2. Cada questão deve ter 4 alternativas (A, B, C, D)
3. As questões devem variar em dificuldade (fácil, médio, difícil)
4. As alternativas devem ser plausíveis e educativas
5. A explicação deve ser clara e didática

FORMATO DE RESPOSTA (JSON válido):
[
  {
    "question": "Texto completo da pergunta",
    "options": ["Alternativa A completa", "Alternativa B completa", "Alternativa C completa", "Alternativa D completa"],
    "correctAnswer": 0,
    "explanation": "Explicação detalhada do porquê esta é a resposta correta e o que os alunos devem entender"
  }
]

IMPORTANTE:
- Retorne APENAS o JSON, sem texto adicional
- O campo "correctAnswer" deve ser o índice (0, 1, 2 ou 3) da alternativa correta
- As questões devem avaliar compreensão, não apenas memorização
- Adequado ao nível da ${classInfo.grade}

Gere agora o quiz completo em formato JSON.`

    try {
      // Use Gemini as default if not specified
      const modelToUse = lessonConfig.aiModel || "gemini"
      const quizText = await callAI(quizPrompt, modelToUse)
      // Try to parse JSON from the response
      const jsonMatch = quizText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        quiz = JSON.parse(jsonMatch[0])
      } else {
        throw new Error("Could not parse quiz JSON")
      }
    } catch (error) {
      console.error("Erro ao gerar quiz:", error)
      // Fallback to simulated quiz
      quiz = generateQuizQuestions(lessonConfig.topic, lessonConfig.subject)
    }
  }

  return {
    id: generateId(),
    title: `${lessonConfig.topic}`,
    classInfo,
    config: lessonConfig,
    theoryContent,
    quiz,
    createdAt: new Date(),
    savedForFuture: false,
  }
}

function generateTheoryContent(topic: string, subject: string): string {
  // Fallback simulated content
  return `## Introdução

O tema "${topic}" é fundamental para o aprendizado em ${subject}. Nesta aula, vamos explorar os principais conceitos e aplicações práticas deste conteúdo.

## Contexto Histórico

Para entender melhor este tema, precisamos considerar o contexto em que ele se desenvolveu. Os estudos sobre ${topic} começaram a ganhar destaque quando pesquisadores perceberam sua importância para o desenvolvimento do conhecimento na área de ${subject}.

## Conceitos Fundamentais

### Definição Principal

${topic} pode ser definido como um conjunto de conhecimentos e práticas que nos permite compreender melhor o mundo ao nosso redor. Este conceito é essencial para o desenvolvimento do pensamento crítico e analítico.

### Características Importantes

- Permite a compreensão de fenômenos complexos
- Facilita a aplicação prática do conhecimento
- Desenvolve habilidades de análise e síntese
- Promove o pensamento crítico

## Aplicações Práticas

O conhecimento sobre ${topic} pode ser aplicado em diversas situações do cotidiano:

- Na resolução de problemas do dia a dia
- No entendimento de notícias e informações
- Na tomada de decisões informadas
- No desenvolvimento de projetos escolares

## Atividade Sugerida

Para fixar o conteúdo aprendido, sugerimos que os alunos realizem as seguintes atividades:

- Pesquisar exemplos práticos de ${topic} em suas comunidades
- Criar um mapa mental com os principais conceitos
- Discutir em grupos como este tema afeta suas vidas

## Conclusão

O estudo de ${topic} em ${subject} é essencial para formar cidadãos conscientes e preparados para os desafios do mundo contemporâneo. Continue praticando e aplicando estes conceitos em seu dia a dia.`
}

function generateQuizQuestions(topic: string, subject: string): QuizQuestion[] {
  // Fallback simulated quiz
  return [
    {
      question: `Qual é a principal importância de estudar ${topic} em ${subject}?`,
      options: [
        "Desenvolver o pensamento crítico e analítico",
        "Apenas memorizar informações",
        "Passar nas provas",
        "Não há importância prática",
      ],
      correctAnswer: 0,
      explanation: `O estudo de ${topic} desenvolve habilidades essenciais como pensamento crítico, análise e síntese de informações.`,
    },
    {
      question: "Qual das alternativas NÃO representa uma aplicação prática deste conhecimento?",
      options: [
        "Resolução de problemas do cotidiano",
        "Entendimento de notícias",
        "Decorar textos sem compreensão",
        "Tomada de decisões informadas",
      ],
      correctAnswer: 2,
      explanation: "Decorar textos sem compreensão não é uma aplicação prática do conhecimento, pois não desenvolve o pensamento crítico.",
    },
    {
      question: "Qual atividade é sugerida para fixar o conteúdo aprendido?",
      options: [
        "Copiar o texto diversas vezes",
        "Criar um mapa mental com os principais conceitos",
        "Apenas ler o conteúdo uma vez",
        "Ignorar as aplicações práticas",
      ],
      correctAnswer: 1,
      explanation: "Criar um mapa mental ajuda a organizar e conectar os principais conceitos, facilitando a memorização e compreensão.",
    },
    {
      question: "Qual é uma das características importantes deste tema?",
      options: [
        "Dificulta o aprendizado",
        "Permite a compreensão de fenômenos complexos",
        "Não tem aplicação prática",
        "É irrelevante para o cotidiano",
      ],
      correctAnswer: 1,
      explanation: "Uma das características importantes é permitir a compreensão de fenômenos complexos de forma acessível.",
    },
    {
      question: `Como ${topic} contribui para o desenvolvimento dos alunos?`,
      options: [
        "Apenas aumentando a carga de estudos",
        "Desenvolvendo habilidades de análise e síntese",
        "Tornando o aprendizado mais difícil",
        "Sem contribuição significativa",
      ],
      correctAnswer: 1,
      explanation: `${topic} contribui desenvolvendo habilidades essenciais como análise, síntese e pensamento crítico.`,
    },
  ]
}
