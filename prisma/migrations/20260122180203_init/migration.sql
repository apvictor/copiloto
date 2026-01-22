-- CreateTable
CREATE TABLE "lessons" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL DEFAULT 'anonymous',
    "name" TEXT NOT NULL,
    "turma" TEXT NOT NULL,
    "serie" TEXT NOT NULL,
    "disciplina" TEXT NOT NULL,
    "assunto" TEXT NOT NULL,
    "iaModel" TEXT NOT NULL,
    "tipoConteudo" TEXT NOT NULL,
    "observacoes" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "lessons_userId_idx" ON "lessons"("userId");

-- CreateIndex
CREATE INDEX "lessons_createdAt_idx" ON "lessons"("createdAt");

-- CreateIndex
CREATE INDEX "lessons_disciplina_idx" ON "lessons"("disciplina");
