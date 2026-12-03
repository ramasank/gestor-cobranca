/**
 * Carga inicial: usuários de teste, regras padrão e alguns acordos de exemplo
 * (os mesmos do protótipo), com datas relativas a hoje.
 *
 *   npx prisma db seed
 */
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { REGRAS_PADRAO } from "../src/lib/regras/config";
import { addDias, ano, fimDoMes, hoje, mes } from "../src/lib/regras/datas";

const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }) });

async function main() {
  if (await db.usuario.count()) {
    await complementos();
    console.log("O banco já tinha usuários e acordos; só os exemplos novos (avisos e contatos) foram acrescentados, se faltavam.");
    return;
  }

  const senha = process.env.SEED_SENHA || "tri2026";
  const hash = await bcrypt.hash(senha, 10);
  const andre = await db.usuario.create({ data: { nome: "André Martins", login: "andre", senhaHash: hash, papel: "ATENDIMENTO" } });
  const paula = await db.usuario.create({ data: { nome: "Paula Rocha", login: "paula", senhaHash: hash, papel: "FINANCEIRO" } });
  await db.configuracao.create({ data: { id: 1, dados: JSON.stringify(REGRAS_PADRAO) } });

  const T = hoje();
  const fimMes = fimDoMes(ano(T), mes(T));
  const A = andre.id;
  const F = paula.id;
  type Ev = [usuarioId: number | null, acao: string, detalhe?: string];
  const criar = async (
    d: { codigo: string; clienteIxcId: string; clienteNome: string; clienteDoc: string; clienteFone?: string; data: string; tipo: string; status: string; totalDebitos: number; valor: number; condicao: string; padrao?: string; motivo?: string; itens: string; atrasoEm?: string },
    parcelas: { rotulo: string; vencimento: string; valor: number; forma: string; entrada: boolean; pagoEm?: string }[],
    eventos: Ev[],
  ) => {
    await db.acordo.create({
      data: {
        ...d,
        clienteFone: d.clienteFone ?? "",
        criadoPorId: A,
        validade: parcelas[0].vencimento,
        parcelas: { create: parcelas.map((p, i) => ({ ...p, ordem: i, pagoValor: p.pagoEm ? p.valor : null })) },
        eventos: { create: eventos.map(([usuarioId, acao, detalhe]) => ({ usuarioId, acao, detalhe: detalhe ?? "" })) },
      },
    });
  };

  await criar(
    { codigo: "NG-2026-0843", clienteIxcId: "x1", clienteNome: "Juliana Martins", clienteDoc: "•••.903.***-**", data: T, tipo: "PERS_ENTRADA", status: "Aguardando aprovação", totalDebitos: 820, valor: 820, condicao: "Entrada R$ 150,00 + 1x R$ 670,00", padrao: "Entrada mín. R$ 410,00 (50%)", motivo: "Cliente só consegue R$ 150,00 de entrada este mês.", itens: "6 Mensalidades" },
    [
      { rotulo: "Entrada", vencimento: addDias(T, 3), valor: 150, forma: "PIX", entrada: true },
      { rotulo: "1/1", vencimento: fimMes, valor: 670, forma: "Boleto", entrada: false },
    ],
    [[A, "Criou proposta personalizada", "entrada 18,3% · motivo: Cliente só consegue R$ 150,00 de entrada este mês."], [A, "Enviou para aprovação do financeiro"]],
  );
  await criar(
    { codigo: "NG-2026-0842", clienteIxcId: "x2", clienteNome: "Mariana Costa", clienteDoc: "•••.482.***-**", data: addDias(T, -1), tipo: "PARCELADO", status: "Ativo", totalDebitos: 512.4, valor: 512.4, condicao: "Entrada R$ 256,20 + 1x R$ 256,20", itens: "4 Mensalidades" },
    [
      { rotulo: "Entrada", vencimento: addDias(T, 2), valor: 256.2, forma: "PIX", entrada: true },
      { rotulo: "1/1", vencimento: fimMes, valor: 256.2, forma: "Boleto", entrada: false },
    ],
    [[A, "Fechou acordo parcelado"]],
  );
  await criar(
    { codigo: "NG-2026-0702", clienteIxcId: "c2", clienteNome: "Carlos Lima", clienteDoc: "987.654.321-00", clienteFone: "(51) 98455-2210", data: addDias(T, -150), tipo: "PERS_ENTRADA", status: "Quitado", totalDebitos: 360, valor: 360, condicao: "Entrada R$ 100,00 + 1x R$ 260,00", itens: "3 Mensalidades (24102)", atrasoEm: addDias(T, -115) },
    [
      { rotulo: "Entrada", vencimento: addDias(T, -147), valor: 100, forma: "PIX", entrada: true, pagoEm: addDias(T, -148) },
      { rotulo: "1/1", vencimento: addDias(T, -116), valor: 260, forma: "Boleto", entrada: false, pagoEm: addDias(T, -95) },
    ],
    [[A, "Criou proposta personalizada", "entrada 27,8%"], [F, "Aprovou a proposta"], [A, "Registrou pagamento", "Entrada R$ 100,00"], [null, "Parcela entrou em atraso", "parcela 1/1 · cobrada com juros e multa, sem taxa de quebra"], [A, "Registrou pagamento", "1/1 com 21 dias de atraso"], [null, "Acordo quitado"]],
  );
  await criar(
    { codigo: "NG-2025-0217", clienteIxcId: "c4", clienteNome: "Marcos Pereira", clienteDoc: "111.444.777-35", clienteFone: "(51) 99123-7788", data: "2025-01-20", tipo: "PARCELADO", status: "Cancelado", totalDebitos: 800, valor: 800, condicao: "Entrada R$ 200,00 + 3x R$ 200,00", itens: "6 Mensalidades (21533)", atrasoEm: "2025-04-01" },
    [
      { rotulo: "Entrada", vencimento: "2025-01-23", valor: 200, forma: "PIX", entrada: true, pagoEm: "2025-01-22" },
      { rotulo: "1/3", vencimento: "2025-02-28", valor: 200, forma: "Boleto", entrada: false, pagoEm: "2025-02-27" },
      { rotulo: "2/3", vencimento: "2025-03-31", valor: 200, forma: "Boleto", entrada: false },
      { rotulo: "3/3", vencimento: "2025-04-30", valor: 200, forma: "Boleto", entrada: false },
    ],
    [[A, "Fechou acordo parcelado"], [null, "Parcela entrou em atraso", "parcela 2/3"], [A, "Cancelou o acordo", 'parcelas em aberto voltaram para o cliente como débito "Acordo anterior"']],
  );

  await complementos();
  console.log(`Pronto. Usuários: andre (Atendimento) e paula (Financeiro), senha "${senha}".`);
}

/**
 * Exemplos para as telas de Avisos e Inadimplentes: um acordo em atraso com
 * liberação de acesso pendente e contatos com retorno marcado. Só cria se faltar.
 */
async function complementos() {
  const andre = await db.usuario.findUnique({ where: { login: "andre" } });
  if (!andre) return;
  const T = hoje();
  const fimMes = fimDoMes(ano(T), mes(T));

  if (!(await db.acordo.findUnique({ where: { codigo: "NG-2026-0830" } }))) {
    await db.acordo.create({
      data: {
        codigo: "NG-2026-0830",
        clienteIxcId: "c5",
        clienteNome: "Joana Ribeiro",
        clienteDoc: "222.333.444-05",
        clienteFone: "(51) 98777-1203",
        data: addDias(T, -40),
        tipo: "PARCELADO",
        status: "Em atraso",
        totalDebitos: 389.8,
        valor: 389.8,
        condicao: "Entrada R$ 194,90 + 2x R$ 97,45",
        itens: "3 Mensalidades (22810)",
        validade: addDias(T, -37),
        atrasoEm: addDias(T, -4),
        liberacaoPendente: true,
        criadoPorId: andre.id,
        parcelas: {
          create: [
            { ordem: 0, rotulo: "Entrada", vencimento: addDias(T, -37), valor: 194.9, forma: "PIX", entrada: true, pagoEm: addDias(T, -38), pagoValor: 194.9 },
            { ordem: 1, rotulo: "1/2", vencimento: addDias(T, -5), valor: 97.45, forma: "Boleto", entrada: false },
            { ordem: 2, rotulo: "2/2", vencimento: fimMes, valor: 97.45, forma: "Boleto", entrada: false },
          ],
        },
        eventos: {
          create: [
            { usuarioId: andre.id, acao: "Fechou acordo parcelado" },
            { usuarioId: andre.id, acao: "Registrou pagamento", detalhe: "Entrada R$ 194,90" },
            { acao: "Pediu liberação manual do acesso", detalhe: "entrada paga, liberação automática desligada" },
            { acao: "Parcela entrou em atraso", detalhe: "parcela 1/2 · segue cobrada com juros e multa, sem taxa de quebra" },
          ],
        },
      },
    });
  }

  if (!(await db.contato.count())) {
    const em = (dias: number) => new Date(Date.now() + dias * 86_400_000);
    await db.contato.createMany({
      data: [
        { clienteIxcId: "c1", clienteNome: "Ana Souza", usuarioId: andre.id, quando: em(-2), canal: "WhatsApp", resultado: "Pediu retorno", nota: "Recebe salário no dia 5; pediu para chamar de novo.", retornoEm: T },
        { clienteIxcId: "c3", clienteNome: "Empresa Exemplo Ltda", usuarioId: andre.id, quando: em(-6), canal: "Ligação", resultado: "Prometeu pagamento", nota: "Financeiro da empresa vai analisar proposta parcelada.", retornoEm: addDias(T, -2) },
        { clienteIxcId: "c6", clienteNome: "Padaria Sol Nascente ME", usuarioId: andre.id, quando: em(-1), canal: "Ligação", resultado: "Não atendeu", nota: "Tentar pelo WhatsApp." },
      ],
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
