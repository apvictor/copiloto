-- CreateTable
CREATE TABLE "teachers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "school" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_lessons" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL DEFAULT 'anonymous',
    "teacherId" TEXT,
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
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "lessons_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "teachers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_lessons" ("assunto", "content", "createdAt", "disciplina", "iaModel", "id", "name", "observacoes", "serie", "tipoConteudo", "turma", "updatedAt", "userId") SELECT "assunto", "content", "createdAt", "disciplina", "iaModel", "id", "name", "observacoes", "serie", "tipoConteudo", "turma", "updatedAt", "userId" FROM "lessons";
DROP TABLE "lessons";
ALTER TABLE "new_lessons" RENAME TO "lessons";
CREATE INDEX "lessons_userId_idx" ON "lessons"("userId");
CREATE INDEX "lessons_teacherId_idx" ON "lessons"("teacherId");
CREATE INDEX "lessons_createdAt_idx" ON "lessons"("createdAt");
CREATE INDEX "lessons_disciplina_idx" ON "lessons"("disciplina");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "teachers_email_key" ON "teachers"("email");

-- CreateIndex
CREATE INDEX "teachers_email_idx" ON "teachers"("email");
