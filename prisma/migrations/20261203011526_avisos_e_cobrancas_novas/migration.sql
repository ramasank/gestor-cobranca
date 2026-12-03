-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Acordo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "codigo" TEXT NOT NULL,
    "clienteIxcId" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,
    "clienteDoc" TEXT NOT NULL,
    "clienteFone" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "totalDebitos" REAL NOT NULL,
    "valor" REAL NOT NULL,
    "condicao" TEXT NOT NULL,
    "padrao" TEXT NOT NULL DEFAULT '',
    "motivo" TEXT NOT NULL DEFAULT '',
    "itens" TEXT NOT NULL,
    "validade" TEXT NOT NULL,
    "atrasoEm" TEXT,
    "liberacaoPendente" BOOLEAN NOT NULL DEFAULT false,
    "criadoPorId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Acordo_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Acordo" ("atrasoEm", "clienteDoc", "clienteFone", "clienteIxcId", "clienteNome", "codigo", "condicao", "criadoEm", "criadoPorId", "data", "id", "itens", "motivo", "padrao", "status", "tipo", "totalDebitos", "validade", "valor") SELECT "atrasoEm", "clienteDoc", "clienteFone", "clienteIxcId", "clienteNome", "codigo", "condicao", "criadoEm", "criadoPorId", "data", "id", "itens", "motivo", "padrao", "status", "tipo", "totalDebitos", "validade", "valor" FROM "Acordo";
DROP TABLE "Acordo";
ALTER TABLE "new_Acordo" RENAME TO "Acordo";
CREATE UNIQUE INDEX "Acordo_codigo_key" ON "Acordo"("codigo");
CREATE INDEX "Acordo_status_idx" ON "Acordo"("status");
CREATE INDEX "Acordo_clienteIxcId_idx" ON "Acordo"("clienteIxcId");
CREATE TABLE "new_AcordoFatura" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "acordoId" INTEGER NOT NULL,
    "ixcFaturaId" TEXT NOT NULL,
    "nova" BOOLEAN NOT NULL DEFAULT false,
    "tipo" TEXT NOT NULL,
    "contrato" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "vencimento" TEXT NOT NULL,
    "dias" INTEGER NOT NULL,
    "original" REAL NOT NULL,
    "juros" REAL NOT NULL,
    "multa" REAL NOT NULL,
    "total" REAL NOT NULL,
    CONSTRAINT "AcordoFatura_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_AcordoFatura" ("acordoId", "contrato", "descricao", "dias", "id", "ixcFaturaId", "juros", "multa", "original", "tipo", "total", "vencimento") SELECT "acordoId", "contrato", "descricao", "dias", "id", "ixcFaturaId", "juros", "multa", "original", "tipo", "total", "vencimento" FROM "AcordoFatura";
DROP TABLE "AcordoFatura";
ALTER TABLE "new_AcordoFatura" RENAME TO "AcordoFatura";
CREATE INDEX "AcordoFatura_acordoId_idx" ON "AcordoFatura"("acordoId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
