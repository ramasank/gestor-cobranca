-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "login" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Configuracao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "dados" TEXT NOT NULL,
    "atualizadoEm" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Acordo" (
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
    "criadoPorId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Acordo_criadoPorId_fkey" FOREIGN KEY ("criadoPorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Parcela" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "acordoId" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL,
    "rotulo" TEXT NOT NULL,
    "vencimento" TEXT NOT NULL,
    "valor" REAL NOT NULL,
    "forma" TEXT NOT NULL,
    "entrada" BOOLEAN NOT NULL,
    "pagoEm" TEXT,
    "pagoValor" REAL,
    "ixcCobrancaId" TEXT,
    CONSTRAINT "Parcela_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AcordoFatura" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "acordoId" INTEGER NOT NULL,
    "ixcFaturaId" TEXT NOT NULL,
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

-- CreateTable
CREATE TABLE "Evento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "quando" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuarioId" INTEGER,
    "acordoId" INTEGER,
    "referencia" TEXT NOT NULL DEFAULT '',
    "acao" TEXT NOT NULL,
    "detalhe" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Evento_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Evento_acordoId_fkey" FOREIGN KEY ("acordoId") REFERENCES "Acordo" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Contato" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clienteIxcId" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,
    "quando" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuarioId" INTEGER NOT NULL,
    "canal" TEXT NOT NULL,
    "resultado" TEXT NOT NULL,
    "nota" TEXT NOT NULL,
    "retornoEm" TEXT,
    CONSTRAINT "Contato_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_login_key" ON "Usuario"("login");

-- CreateIndex
CREATE UNIQUE INDEX "Acordo_codigo_key" ON "Acordo"("codigo");

-- CreateIndex
CREATE INDEX "Acordo_status_idx" ON "Acordo"("status");

-- CreateIndex
CREATE INDEX "Acordo_clienteIxcId_idx" ON "Acordo"("clienteIxcId");

-- CreateIndex
CREATE INDEX "Parcela_acordoId_idx" ON "Parcela"("acordoId");

-- CreateIndex
CREATE INDEX "AcordoFatura_acordoId_idx" ON "AcordoFatura"("acordoId");

-- CreateIndex
CREATE INDEX "Evento_acordoId_idx" ON "Evento"("acordoId");

-- CreateIndex
CREATE INDEX "Evento_quando_idx" ON "Evento"("quando");

-- CreateIndex
CREATE INDEX "Contato_clienteIxcId_idx" ON "Contato"("clienteIxcId");
