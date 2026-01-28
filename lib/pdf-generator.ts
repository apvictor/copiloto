import type { GeneratedLesson } from "./types"

export async function generatePDF(lesson: GeneratedLesson): Promise<void> {
  // Dynamic import to avoid SSR issues
  const { jsPDF } = await import("jspdf")

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const maxWidth = pageWidth - margin * 2
  let y = 20

  // Helper function to add text with word wrap
  const addWrappedText = (
    text: string,
    fontSize: number,
    isBold = false,
    color: [number, number, number] = [0, 0, 0]
  ) => {
    doc.setFontSize(fontSize)
    doc.setTextColor(...color)
    if (isBold) {
      doc.setFont("helvetica", "bold")
    } else {
      doc.setFont("helvetica", "normal")
    }

    const lines = doc.splitTextToSize(text, maxWidth)
    const lineHeight = fontSize * 0.5

    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage()
        y = 20
      }
      doc.text(line, margin, y)
      y += lineHeight
    }
  }

  const addSpace = (space: number) => {
    y += space
  }

  // Title
  addWrappedText(lesson.title, 20, true, [30, 64, 175])
  addSpace(5)

  // Subtitle
  addWrappedText(`${lesson.config.subject} - ${lesson.classInfo.className}`, 12, false, [100, 100, 100])
  addSpace(10)

  // Info box
  doc.setDrawColor(200, 200, 200)
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(margin, y, maxWidth, 25, 3, 3, "FD")
  y += 8

  doc.setFontSize(9)
  doc.setTextColor(100, 100, 100)
  doc.text(`Escola: ${lesson.classInfo.schoolName}`, margin + 5, y)
  doc.text(`Serie: ${lesson.classInfo.grade}`, margin + 85, y)
  y += 6
  doc.text(`Alunos: ${lesson.classInfo.numberOfStudents}`, margin + 5, y)
  doc.text(`Duracao: ${lesson.config.duration} minutos`, margin + 85, y)
  y += 15

  // Learning Objectives
  if (lesson.config.learningObjectives) {
    addSpace(5)
    addWrappedText("Objetivos de Aprendizagem", 14, true)
    addSpace(3)
    addWrappedText(lesson.config.learningObjectives, 10, false, [60, 60, 60])
    addSpace(10)
  }

  // Theory Content
  if (lesson.theoryContent) {
    addWrappedText("Conteudo Teorico", 14, true)
    addSpace(5)

    const paragraphs = lesson.theoryContent.split("\n\n")
    for (const paragraph of paragraphs) {
      if (paragraph.startsWith("## ")) {
        addSpace(5)
        addWrappedText(paragraph.replace("## ", ""), 12, true)
        addSpace(3)
      } else if (paragraph.startsWith("### ")) {
        addSpace(3)
        addWrappedText(paragraph.replace("### ", ""), 11, true)
        addSpace(2)
      } else if (paragraph.startsWith("- ")) {
        const items = paragraph.split("\n")
        for (const item of items) {
          addWrappedText(`  - ${item.replace("- ", "")}`, 10, false, [60, 60, 60])
        }
      } else {
        addWrappedText(paragraph, 10, false, [60, 60, 60])
        addSpace(3)
      }
    }
    addSpace(10)
  }

  // Quiz
  if (lesson.quiz && lesson.quiz.length > 0) {
    // Add new page for quiz if needed
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage()
      y = 20
    }

    addWrappedText("Quiz de Fixacao", 14, true)
    addSpace(5)

    lesson.quiz.forEach((question, qIndex) => {
      if (y > doc.internal.pageSize.getHeight() - 40) {
        doc.addPage()
        y = 20
      }

      addWrappedText(`${qIndex + 1}. ${question.question}`, 10, true)
      addSpace(2)

      question.options.forEach((option, oIndex) => {
        const letter = String.fromCharCode(65 + oIndex)
        const isCorrect = oIndex === question.correctAnswer
        if (isCorrect) {
          addWrappedText(`   ${letter}) ${option} (CORRETA)`, 9, true, [34, 139, 34])
        } else {
          addWrappedText(`   ${letter}) ${option}`, 9, false, [80, 80, 80])
        }
      })

      if (question.explanation) {
        addSpace(2)
        addWrappedText(`   Explicacao: ${question.explanation}`, 8, false, [100, 100, 100])
      }
      addSpace(8)
    })
  }

  // Footer
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Professor Copiloto - Gerado em ${new Date().toLocaleDateString("pt-BR")}`,
      margin,
      doc.internal.pageSize.getHeight() - 10
    )
    doc.text(
      `Pagina ${i} de ${totalPages}`,
      pageWidth - margin - 25,
      doc.internal.pageSize.getHeight() - 10
    )
  }

  // Save the PDF
  doc.save(`${lesson.title.replace(/\s+/g, "_")}.pdf`)
}
