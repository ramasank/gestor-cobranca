// Lógica de referência extraída do protótipo funcional (não é código de produção).
var CFG0 = { multa: '2', juros: '1', entPct: '50', desc0: '10', desc1: '20', desc2: '30', desc3: '40', desc4: '50', modo: 'ano', dezMeses: '3', alcEnt: '40', alcQuit: '15', validade: '3', libAuto: true, histBloq: true, histMeses: '12', minUma: '300', equipValor: '540', fidPct: '40' };
var CFG_LABEL = { multa: 'Multa', juros: 'Juros a.m.', entPct: 'Entrada mínima', desc0: 'Desconto ano atual', desc1: 'Desconto ano anterior', desc2: 'Desconto 2 anos', desc3: 'Desconto 3 anos', desc4: 'Desconto 4 anos ou mais', modo: 'Regra de parcelamento', dezMeses: 'Parcelas em dezembro', alcEnt: 'Alçada entrada', alcQuit: 'Alçada quitação', validade: 'Validade da proposta', libAuto: 'Liberação automática', histBloq: 'Bloqueio por quebra', histMeses: 'Meses de histórico', minUma: 'Mínimo p/ negociar 1 fatura', equipValor: 'Valor do equipamento', fidPct: 'Multa fidelidade (%)' };
var USERS = { atend: 'André Martins (Atendimento)', chefe: 'Paula Rocha (Financeiro)' };
var SIS = 'Sistema';
var M = 'Mensalidade', TX = 'TX de Serviço', AC = 'Acordo anterior';
var CLIENTES = [
  { id: 'c1', fone: '(51) 99812-3401', nome: 'Ana Souza', doc: '123.456.789-09',
    contratos: [{ num: '24018', ativ: '2025-09-15', fid: 12, mensal: 139.9, plano: 'Fibra 600 Mega', end: 'Residência' }, { num: '24390', ativ: '2026-05-10', fid: 12, mensal: 99.9, plano: 'Fibra 300 Mega', end: 'Casa de praia' }],
    fat: [['2026-09-10', 139.9, M, '24018', 'Mensalidade set/2026'], ['2026-10-10', 139.9, M, '24018', 'Mensalidade out/2026'], ['2026-11-10', 139.9, M, '24018', 'Mensalidade nov/2026'],
          ['2026-10-20', 80, TX, '24390', 'Mudança de endereço'], ['2026-11-10', 99.9, M, '24390', 'Mensalidade nov/2026'],
          ['2026-08-31', 120, AC, null, 'Parcela 2/3 do acordo NG-2026-0611']] },
  { id: 'c2', fone: '(51) 98455-2210', nome: 'Carlos Lima', doc: '987.654.321-00',
    contratos: [{ num: '24102', ativ: '2026-02-01', fid: 12, mensal: 99.9, plano: 'Fibra 400 Mega', end: 'Residência' }],
    fat: [['2026-10-15', 99.9, M, '24102', 'Mensalidade out/2026'], ['2026-11-15', 99.9, M, '24102', 'Mensalidade nov/2026'], ['2026-11-05', 60, TX, null, 'Visita técnica improcedente']] },
  { id: 'c3', fone: '(51) 3344-9000', nome: 'Empresa Exemplo Ltda', doc: '12.345.678/0001-90',
    contratos: [{ num: '30077', ativ: '2025-03-01', fid: 12, mensal: 450, plano: 'Link dedicado 200 Mega', end: 'Matriz' }, { num: '30078', ativ: '2026-01-10', fid: 12, mensal: 189.9, plano: 'PABX virtual', end: 'Matriz' }],
    fat: [['2026-08-05', 450, M, '30077', 'Mensalidade ago/2026'], ['2026-09-05', 450, M, '30077', 'Mensalidade set/2026'], ['2026-09-05', 150, TX, '30077', 'Configuração de IP fixo'], ['2026-10-05', 450, M, '30077', 'Mensalidade out/2026'], ['2026-11-05', 450, M, '30077', 'Mensalidade nov/2026'],
          ['2026-10-05', 189.9, M, '30078', 'Mensalidade out/2026'], ['2026-11-05', 189.9, M, '30078', 'Mensalidade nov/2026']] },
  { id: 'c4', fone: '(51) 99123-7788', nome: 'Marcos Pereira', doc: '111.444.777-35',
    contratos: [{ num: '21533', ativ: '2023-08-20', fid: 12, mensal: 139.9, plano: 'Fibra 300 Mega', end: 'Residência' }],
    fat: [['2024-11-10', 119.9, M, '21533', 'Mensalidade nov/2024'], ['2025-06-10', 119.9, M, '21533', 'Mensalidade jun/2025'], ['2025-12-10', 129.9, M, '21533', 'Mensalidade dez/2025'], ['2026-07-10', 139.9, M, '21533', 'Mensalidade jul/2026'],
          ['2025-03-31', 200, AC, null, 'Parcela 3/4 do acordo NG-2025-0217']] },
  { id: 'c5', fone: '(51) 98777-1203', nome: 'Joana Ribeiro', doc: '222.333.444-05',
    contratos: [{ num: '22810', ativ: '2026-03-05', fid: 12, mensal: 119.9, plano: 'Fibra 500 Mega', end: 'Residência' }],
    fat: [['2026-06-15', 119.9, M, '22810', 'Mensalidade jun/2026'], ['2026-07-15', 119.9, M, '22810', 'Mensalidade jul/2026'], ['2026-08-15', 119.9, M, '22810', 'Mensalidade ago/2026']] },
  { id: 'c6', fone: '(51) 3221-4455', nome: 'Padaria Sol Nascente ME', doc: '23.456.789/0001-01',
    contratos: [{ num: '31204', ativ: '2025-12-15', fid: 12, mensal: 249.9, plano: 'Fibra Empresa 300 Mega + IP fixo', end: 'Loja' }],
    fat: [['2026-10-20', 249.9, M, '31204', 'Mensalidade out/2026'], ['2026-11-20', 249.9, M, '31204', 'Mensalidade nov/2026'], ['2026-11-12', 120, TX, '31204', 'Troca de roteador (mau uso)']] },
  { id: 'c7', fone: '(51) 99654-3321', nome: 'Pedro Henrique Alves', doc: '333.222.111-00',
    contratos: [{ num: '25507', ativ: '2025-04-02', fid: 12, mensal: 139.9, plano: 'Fibra 600 Mega', end: 'Residência' }],
    fat: [['2026-11-20', 139.9, M, '25507', 'Mensalidade nov/2026']] },
  { id: 'c8', fone: '(51) 3366-1020', nome: 'Condomínio Jardim das Flores', doc: '34.567.890/0001-12',
    contratos: [{ num: '30455', ativ: '2026-06-01', fid: 12, mensal: 299.9, plano: 'Link dedicado 100 Mega', end: 'Portaria' }],
    fat: [['2026-09-01', 299.9, M, '30455', 'Mensalidade set/2026'], ['2026-10-01', 299.9, M, '30455', 'Mensalidade out/2026'], ['2026-11-01', 299.9, M, '30455', 'Mensalidade nov/2026']] },
  { id: 'c9', fone: '(51) 99000-2022', nome: 'Cliente Teste Planilha', doc: '444.555.666-77',
    contratos: [{ num: '20314', ativ: '2021-03-15', fid: 12, mensal: 119.9, plano: 'Fibra 300 Mega', end: 'Residência' }],
    fat: [['2022-07-15', 119.9, M, '20314', 'Mensalidade jul/2022'], ['2022-08-15', 119.9, M, '20314', 'Mensalidade ago/2022'], ['2022-09-15', 119.9, M, '20314', 'Mensalidade set/2022'],
          ['2022-10-17', 19.97, TX, null, 'Taxa de serviço'], ['2022-11-27', 250, TX, '20314', 'Taxa de serviço']] },
  { id: 'c10', fone: '(51) 99000-2026', nome: 'Cliente Teste Mensalidades', doc: '555.666.777-88',
    contratos: [{ num: '21980', ativ: '2026-03-10', fid: 12, mensal: 139.9, plano: 'Fibra 600 Mega', end: 'Residência' }],
    fat: [['2026-08-10', 139.9, M, '21980', 'Mensalidade ago/2026'], ['2026-09-10', 139.9, M, '21980', 'Mensalidade set/2026'], ['2026-10-13', 139.9, M, '21980', 'Mensalidade out/2026'], ['2026-11-10', 139.9, M, '21980', 'Mensalidade nov/2026']] }
];
var TIPOS = ['Mensalidade', 'TX de Serviço', 'Acordo anterior', 'Equipamento', 'Multa fidelidade'];
var PLURAL = { 'Mensalidade': 'Mensalidades', 'Acordo anterior': 'Acordos anteriores', 'Equipamento': 'Equipamentos', 'Multa fidelidade': 'Multas fidelidade', 'TX de Serviço': 'TX de Serviço' };
function composeT(list) { var m = {}; list.forEach(r => { m[r.tipo] = (m[r.tipo] || 0) + (r.qtd || 1); }); return TIPOS.filter(k => m[k]).map(k => m[k] + ' ' + (m[k] > 1 ? PLURAL[k] : k)).join(', '); }
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function pdate(x) { var p = x.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function fidInfo(ct, D, pctF) { var a = pdate(ct.ativ), fim = new Date(a.getFullYear(), a.getMonth() + ct.fid, a.getDate()); var m = (D.getFullYear() - a.getFullYear()) * 12 + (D.getMonth() - a.getMonth()); if (D.getDate() < a.getDate()) m--; m = Math.max(0, m); var rest = Math.max(0, ct.fid - m), soma = r2(rest * ct.mensal); return { ativ: a, fim: fim, cumpridos: m, rest: rest, soma: soma, valor: r2(soma * pctF / 100) }; }
function pAtual(p, D, c) { var a = diff(D, p.venc); if (p.pago || a <= 0) return p.valor; return r2(p.valor * (1 + num(c.multa) / 100) + p.valor * num(c.juros) / 100 * a / 30); }
var ICON = {
  meu: 'M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z M20 21a8 8 0 0 0-16 0',
  painel: 'M3 3h7v9H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 16h7v5H3z',
  avisos: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10.3 21a1.94 1.94 0 0 0 3.4 0',
  fila: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 8v4 M12 16h.01',
  nova: 'M11 17l2 2a1 1 0 1 0 3-3 M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4 M21 3l1 11h-2 M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3 M3 4h8',
  hist: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5 M12 7v5l4 2',
  aprov: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4',
  reg: 'M9 2h6v4H9z M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M12 11h4 M12 16h4 M8 11h.01 M8 16h.01',
  cfg: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
  lua: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  sol: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M12 2v2 M12 20v2 M4.93 4.93l1.41 1.41 M17.66 17.66l1.41 1.41 M2 12h2 M20 12h2 M6.34 17.66l-1.41 1.41 M19.07 4.93l-1.41 1.41',
  feitos: 'M11 17l2 2a1 1 0 1 0 3-3 M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4 M21 3l1 11h-2 M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3 M3 4h8',
  relogio: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 6v6l4 2',
  check: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M9 12l2 2 4-4',
  ampulheta: 'M5 22h14 M5 2h14 M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22 M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
  alerta: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 8v4 M12 16h.01',
  calHoje: 'M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5 M16 2v4 M8 2v4 M3 10h5 M17.5 17.5 16 16.3V14 M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  calProx: 'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M8 14h.01 M12 14h.01 M16 14h.01 M8 18h.01 M12 18h.01 M16 18h.01'
};
var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function iniciais(n) { return n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase(); }
function avatar(bg, fg, size) { return 'width:' + (size || 44) + 'px;height:' + (size || 44) + 'px;border-radius:999px;background:' + bg + ';color:' + fg + ';display:grid;place-items:center;font-size:13px;font-weight:700;flex:none'; }
function corDias(d) { return BADGE + (d > 60 ? 'background:#ffe4e6;color:#9f1239' : d > 30 ? 'background:#ffedd5;color:#9a3412' : 'background:#fef9c3;color:#854d0e'); }
function wa(fone, text) { return 'https://wa.me/55' + digits(fone) + '?text=' + encodeURIComponent(text); }
var CANAIS = ['WhatsApp', 'Ligação', 'E-mail', 'Presencial'];
var RESULTADOS = ['Proposta enviada', 'Lembrete enviado', 'Falou com o cliente', 'Não atendeu', 'Prometeu pagamento', 'Pediu retorno', 'Recusou negociar', 'Número errado'];
var TIPO_STYLE = { 'Equipamento': 'background:#cffafe;color:#155e75', 'Multa fidelidade': 'background:#ede9fe;color:#5b21b6', 'Mensalidade': 'background:#e0e7ff;color:#3730a3', 'TX de Serviço': 'background:#fef3c7;color:#92400e', 'Acordo anterior': 'background:#fce7f3;color:#9d174d' };
var STATUS = ['Aguardando aprovação', 'Ativo', 'Em atraso', 'Quitado', 'Expirada', 'Recusado', 'Cancelado'];
var STATUS_STYLE = { 'Aguardando aprovação': 'background:#ffedd5;color:#9a3412', Ativo: 'background:#dbeafe;color:#1e3a8a', Quitado: 'background:#d1fae5;color:#065f46', 'Em atraso': 'background:#ffe4e6;color:#9f1239', Expirada: 'background:#fef9c3;color:#854d0e', Recusado: 'background:#fce7f3;color:#9d174d', Cancelado: 'background:#e2e8f0;color:#334155' };
var STATUS_BAR = { 'Aguardando aprovação': '#ea580c', Ativo: '#2563eb', Quitado: '#059669', 'Em atraso': '#e11d48', Expirada: '#ca8a04', Recusado: '#db2777', Cancelado: '#64748b' };
var BADGE = 'display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;';
function money(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function r2(v) { return Math.round(v * 100) / 100; }
function num(s) { var n = Number(String(s).replace(',', '.')); return isNaN(n) ? 0 : n; }
function day(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function addDays(d, n) { var x = day(d); x.setDate(x.getDate() + n); return x; }
function diff(a, b) { return Math.round((day(a) - day(b)) / 86400000); }
function br(d) { return d.toLocaleDateString('pt-BR'); }
function brh(d) { return br(d) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
function digits(s) { return String(s).replace(/\D/g, ''); }
function pct(v) { return String(Math.round(v * 10) / 10).replace('.', ',') + '%'; }
function stamp(D) { var n = new Date(); return new Date(D.getFullYear(), D.getMonth(), D.getDate(), n.getHours(), n.getMinutes()); }
function ev(t, quem, acao, det) { return { t: t, quem: quem, acao: acao, det: det ? ' · ' + det : '' }; }
function maxParc(D, c) { if (c.modo === 'livre') return 12; if (c.modo === 'dezembro' && D.getMonth() === 11) return Math.max(1, Math.min(12, num(c.dezMeses))); return 12 - D.getMonth(); }
function parcDates(D, c, n) { var start = (c.modo === 'dezembro' && D.getMonth() === 11) ? 12 : D.getMonth(); var out = []; for (var i = 0; i < n; i++) out.push(new Date(D.getFullYear(), start + i + 1, 0)); return out; }
function sched(D, c, ent, n, val) { var v = addDays(D, num(c.validade)); var p = [{ key: 'e', n: ent.label, venc: v, valor: ent.valor, forma: 'PIX', entrada: true, pago: null }]; parcDates(D, c, n).forEach((dt, i) => p.push({ key: 'p' + i, n: (i + 1) + '/' + n, venc: dt, valor: val, forma: 'Boleto', entrada: false, pago: null })); return p; }

function seeds(T, c) {
  var A = USERS.atend, F = USERS.chefe;
  var mk = (o) => Object.assign({ total: o.valor, motivo: '', padrao: '' }, o);
  return [
    mk({ id: 'NG-2026-0843', clientId: 'x1', nome: 'Juliana Martins', doc: '•••.903.***-**', data: T, tipo: 'Personalizada · entrada', valor: 820, total: 820, cond: 'Entrada R$ 150,00 + 1x R$ 670,00', padrao: 'Entrada mín. R$ 410,00 (50%)', motivo: 'Cliente só consegue R$ 150,00 de entrada este mês.', status: 'Aguardando aprovação', parcelas: sched(T, c, { label: 'Entrada', valor: 150 }, 1, 670), log: [ev(stamp(T), A, 'Criou proposta personalizada', 'entrada R$ 150,00 (18,3%)'), ev(stamp(T), A, 'Enviou para aprovação do financeiro', 'abaixo da alçada de 40%')] }),
    mk({ id: 'NG-2026-0842', clientId: 'x2', nome: 'Mariana Costa', doc: '•••.482.***-**', data: addDays(T, -1), tipo: 'Parcelado', valor: 512.4, cond: 'Entrada R$ 256,20 + 1x R$ 256,20', status: 'Ativo', parcelas: [{ key: 'e', n: 'Entrada', venc: addDays(T, 2), valor: 256.2, forma: 'PIX', entrada: true, pago: null }, { key: 'p0', n: '1/1', venc: new Date(T.getFullYear(), T.getMonth() + 1, 0), valor: 256.2, forma: 'Boleto', entrada: false, pago: null }], log: [ev(addDays(T, -1), A, 'Fechou acordo parcelado', 'cobranças geradas no IXC (simulado)')] }),
    mk({ id: 'NG-2026-0840', clientId: 'x3', nome: 'Camila Rodrigues', doc: '•••.927.***-**', data: addDays(T, -6), tipo: 'Parcelado', valor: 640, cond: 'Entrada R$ 320,00 + 2x R$ 160,00', status: 'Ativo', parcelas: [{ key: 'e', n: 'Entrada', venc: addDays(T, -4), valor: 320, forma: 'PIX', entrada: true, pago: addDays(T, -5) }, { key: 'p0', n: '1/2', venc: T, valor: 160, forma: 'Boleto', entrada: false, pago: null }, { key: 'p1', n: '2/2', venc: addDays(T, 30), valor: 160, forma: 'Boleto', entrada: false, pago: null }], log: [ev(addDays(T, -6), A, 'Fechou acordo parcelado'), ev(addDays(T, -5), A, 'Registrou pagamento', 'Entrada R$ 320,00')] }),
    mk({ id: 'NG-2026-0839', clientId: 'x4', nome: 'Eduardo Santos', doc: '•••.310.***-**', data: addDays(T, -25), tipo: 'Parcelado', valor: 389.9, cond: 'Entrada R$ 194,95 + 2x R$ 97,48', status: 'Ativo', parcelas: [{ key: 'e', n: 'Entrada', venc: addDays(T, -22), valor: 194.95, forma: 'PIX', entrada: true, pago: addDays(T, -23) }, { key: 'p0', n: '1/2', venc: addDays(T, -7), valor: 97.48, forma: 'Boleto', entrada: false, pago: null }, { key: 'p1', n: '2/2', venc: addDays(T, 23), valor: 97.47, forma: 'Boleto', entrada: false, pago: null }], log: [ev(addDays(T, -25), A, 'Fechou acordo parcelado'), ev(addDays(T, -23), A, 'Registrou pagamento', 'Entrada R$ 194,95')] }),
    mk({ id: 'NG-2026-0841', clientId: 'x5', nome: 'Roberto Almeida', doc: '•••.106.***-**', data: addDays(T, -4), tipo: 'À vista', valor: 287.1, cond: 'PIX à vista', status: 'Quitado', parcelas: [{ key: 'e', n: 'Pagamento único', venc: addDays(T, -1), valor: 287.1, forma: 'PIX', entrada: true, pago: addDays(T, -3) }], log: [ev(addDays(T, -4), A, 'Fechou acordo à vista'), ev(addDays(T, -3), A, 'Registrou pagamento', 'R$ 287,10'), ev(addDays(T, -3), SIS, 'Acordo quitado', 'todas as parcelas pagas')] }),
    mk({ id: 'NG-2026-0838', clientId: 'x6', nome: 'Fernanda Oliveira', doc: '•••.412.***-**', data: addDays(T, -14), tipo: 'Personalizada · quitação', valor: 350, total: 418.5, cond: 'Quitação R$ 350,00 no PIX', padrao: 'À vista R$ 376,65 (10% desc.)', motivo: 'Cliente vai cancelar o plano e quer encerrar a dívida.', status: 'Quitado', parcelas: [{ key: 'e', n: 'Pagamento único', venc: addDays(T, -11), valor: 350, forma: 'PIX', entrada: true, pago: addDays(T, -12) }], log: [ev(addDays(T, -14), A, 'Criou proposta de quitação', 'desconto 16,4%'), ev(addDays(T, -14), A, 'Enviou para aprovação do financeiro'), ev(addDays(T, -13), F, 'Aprovou a proposta', 'cliente antigo, bom histórico'), ev(addDays(T, -12), A, 'Registrou pagamento', 'R$ 350,00'), ev(addDays(T, -12), SIS, 'Acordo quitado')] }),
    mk({ id: 'NG-2026-0702', clientId: 'c2', nome: 'Carlos Lima', doc: '987.654.321-00', data: addDays(T, -150), tipo: 'Personalizada · entrada', valor: 360, total: 360, cond: 'Entrada R$ 100,00 + 1x R$ 260,00', status: 'Quitado', atrasoEm: addDays(T, -115), itens: '3 Mensalidades (24102)', parcelas: [{ key: 'e', n: 'Entrada', venc: addDays(T, -147), valor: 100, forma: 'PIX', entrada: true, pago: addDays(T, -148) }, { key: 'p0', n: '1/1', venc: addDays(T, -116), valor: 260, forma: 'Boleto', entrada: false, pago: addDays(T, -95) }], log: [ev(addDays(T, -150), A, 'Criou proposta personalizada', 'entrada 27,8%'), ev(addDays(T, -149), F, 'Aprovou a proposta'), ev(addDays(T, -148), A, 'Registrou pagamento', 'Entrada R$ 100,00'), ev(addDays(T, -115), SIS, 'Parcela entrou em atraso', 'parcela 1/4 · cobrada com juros e multa, sem taxa de quebra'), ev(addDays(T, -95), A, 'Registrou pagamento', '1/4 com 21 dias de atraso'), ev(addDays(T, -60), SIS, 'Acordo quitado')] }),
    mk({ id: 'NG-2025-0217', clientId: 'c4', nome: 'Marcos Pereira', doc: '111.444.777-35', data: new Date(2025, 0, 20), tipo: 'Parcelado', valor: 800, total: 800, cond: 'Entrada R$ 200,00 + 3x R$ 200,00', status: 'Cancelado', atrasoEm: new Date(2025, 3, 1), itens: '6 Mensalidades (21533)', parcelas: [{ key: 'e', n: 'Entrada', venc: new Date(2025, 0, 23), valor: 200, forma: 'PIX', entrada: true, pago: new Date(2025, 0, 22) }, { key: 'p0', n: '1/3', venc: new Date(2025, 1, 28), valor: 200, forma: 'Boleto', entrada: false, pago: new Date(2025, 1, 27) }, { key: 'p1', n: '2/3', venc: new Date(2025, 2, 31), valor: 200, forma: 'Boleto', entrada: false, pago: null }], log: [ev(new Date(2025, 0, 20, 10, 5), A, 'Fechou acordo parcelado'), ev(new Date(2025, 3, 1, 8, 0), SIS, 'Parcela entrou em atraso', 'parcela 2/3 · cobrada com juros e multa, sem taxa de quebra'), ev(new Date(2025, 5, 2, 11, 30), A, 'Cancelou o acordo', 'parcelas em aberto voltaram para o cliente como débito "Acordo anterior"')] }),
    mk({ id: 'NG-2026-0410', clientId: 'c7', nome: 'Pedro Henrique Alves', doc: '333.222.111-00', data: new Date(2026, 3, 8), tipo: 'À vista', valor: 251.8, total: 279.8, cond: 'PIX à vista (10% desc.)', status: 'Quitado', itens: '2 Mensalidades (25507)', parcelas: [{ key: 'e', n: 'Pagamento único', venc: new Date(2026, 3, 11), valor: 251.8, forma: 'PIX', entrada: true, pago: new Date(2026, 3, 9) }], log: [ev(new Date(2026, 3, 8, 14, 20), A, 'Fechou acordo à vista'), ev(new Date(2026, 3, 9, 9, 0), A, 'Registrou pagamento', 'R$ 251,80'), ev(new Date(2026, 3, 9, 9, 0), SIS, 'Acordo quitado')] }),
    mk({ id: 'NG-2026-0836', clientId: 'x7', nome: 'Rafael Souza', doc: '•••.634.***-**', data: addDays(T, -20), tipo: 'Parcelado', valor: 298, cond: 'Entrada R$ 149,00 + 2x R$ 74,50', status: 'Cancelado', parcelas: [{ key: 'e', n: 'Entrada', venc: addDays(T, -17), valor: 149, forma: 'PIX', entrada: true, pago: null }], log: [ev(addDays(T, -20), A, 'Fechou acordo parcelado'), ev(addDays(T, -19), A, 'Cancelou o acordo', 'cliente desistiu e pediu cancelamento do contrato')] })
  ];
}
function sweep(deals, D, c) {
  var out = [], changed = [];
  deals.forEach(d => {
    if (d.status !== 'Ativo' && d.status !== 'Em atraso') { out.push(d); return; }
    var ent = d.parcelas.find(p => p.entrada);
    if (ent && !ent.pago && diff(D, ent.venc) > 0) {
      out.push(Object.assign({}, d, { status: 'Expirada', log: d.log.concat([ev(stamp(D), SIS, 'Proposta expirou', (ent.n === 'Entrada' ? 'entrada não paga' : 'pagamento não feito') + ' até ' + br(ent.venc) + ' — refazer com juros atualizados')]) }));
      changed.push(d.id + ' expirou'); return;
    }
    var late = d.parcelas.find(p => !p.pago && diff(D, p.venc) > 0);
    if (late && d.status === 'Ativo') {
      out.push(Object.assign({}, d, { status: 'Em atraso', atrasoEm: D, log: d.log.concat([ev(stamp(D), SIS, 'Parcela entrou em atraso', 'parcela ' + late.n + ' venceu em ' + br(late.venc) + ' · segue cobrada com juros e multa, sem taxa de quebra')]) }));
      changed.push(d.id + ' entrou em atraso'); return;
    }
    out.push(d);
  });
  return { deals: out, changed: changed };
}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    var T = day(new Date()), cfg = Object.assign({}, CFG0);
    this.state = { page: 'avisos', user: 'atend', D: T, step: 1, query: '', client: null, notFound: false, sel: {}, entrada: '0', parcelas: 1, opcao: 'parc', cTipo: 'parc', cEntrada: '0', cParcelas: 1, cQuit: '0', cMotivo: '', cfg: cfg, draft: Object.assign({}, cfg), deals: sweep(seeds(T, cfg), T, cfg).deals, blocked: { x2: true, c2: true, c4: true, c5: true, c9: true }, libs: [], contatos: [{ clientId: 'c5', t: addDays(T, -3), quem: USERS.atend, canal: 'Ligação', res: 'Não atendeu', nota: 'Caixa postal duas vezes', retorno: null }, { clientId: 'c8', t: addDays(T, -2), quem: USERS.atend, canal: 'Ligação', res: 'Pediu retorno', nota: 'Síndico decide na reunião do condomínio', retorno: T }, { clientId: 'c7', t: addDays(T, -1), quem: USERS.atend, canal: 'WhatsApp', res: 'Prometeu pagamento', nota: 'Disse que paga quando receber o salário', retorno: addDays(T, 4) }], contactFor: null, mes: null, maba: 'visao', mq: '', mf: 'todos', mp: 1, dark: false, extras: {}, exSeq: 1, addTipo: 'Equipamento', addCt: '', addEquip: 'ONU / roteador Wi-Fi', addQtd: '1', addValor: '540', termoOpen: false, fCanal: 'WhatsApp', fRes: 'Falou com o cliente', fNota: '', fRet: '', fBusca: '', fTipo: 'Todos', fAcesso: 'Todos', fAtraso: '0', fOrd: 'atraso', fEsconder: true, sysLog: [], obs: {}, openId: null, cancelMotivo: '', hSearch: '', hFilter: 'Todos', rSearch: '', toast: '', seq: 844 };
  }
  who() { return USERS[this.state.user]; }
  lastContato(id) { var l = this.state.contatos.filter(x => x.clientId === id).sort((a, b) => b.t - a.t); return l[0] || null; }
  quebraRecente(id) { var s = this.state, lim = num(s.cfg.histMeses) * 30.4; return s.deals.filter(d => d.clientId === id && d.atrasoEm && diff(s.D, d.atrasoEm) <= lim).sort((a, b) => b.atrasoEm - a.atrasoEm)[0] || null; }
  openContato(id) { this.setState({ contactFor: id, fCanal: 'WhatsApp', fRes: 'Falou com o cliente', fNota: '', fRet: '' }); }
  toast(msg) { this.setState({ toast: msg }); clearTimeout(this._t); this._t = setTimeout(() => this.setState({ toast: '' }), 4000); }
  copy(text, msg) { try { navigator.clipboard.writeText(text); this.toast(msg); } catch (e) { this.toast('Não foi possível copiar aqui.'); } }
  setDay(D) { var r = sweep(this.state.deals, D, this.state.cfg); this.setState({ D: D, deals: r.deals }); this.toast('Data: ' + br(D) + (r.changed.length ? ' · ' + r.changed.join(', ') : ' · nenhuma mudança automática')); }
  upd(id, fn) { this.setState({ deals: this.state.deals.map(d => d.id === id ? fn(d) : d) }); }
  calc(client) {
    var c = this.state.cfg, D = this.state.D;
    var ex = (this.state.extras || {})[client.id] || [];
    return client.fat.concat(ex).map((f, i) => {
      var p = f[0].split('-'), v = new Date(+p[0], +p[1] - 1, +p[2]), ct = f[3] ? client.contratos.find(x => x.num === f[3]) : null;
      var dias = Math.max(0, diff(D, v));
      var nova = !!f[6], juros = nova ? 0 : r2(f[1] * num(c.juros) / 100 * dias / 30), multa = nova || dias <= 0 ? 0 : r2(f[1] * num(c.multa) / 100), t = r2(f[1] + juros + multa);
      var age = Math.max(0, D.getFullYear() - v.getFullYear()), dp = 0;
      return { ano: v.getFullYear(), age: age, key: nova ? client.id + 'x' + f[6] : client.id + i, extraId: f[6] || null, qtd: f[5] || 1, vd: v, venc: br(v), dias: dias, o: f[1], j: juros, m: multa, t: t, dp: dp, av: r2(t * (1 - dp / 100)), tipo: f[2], ct: f[3], descr: f[4], contrato: ct ? ct.num : 'Sem contrato' };
    });
  }
  search() {
    var d = digits(this.state.query);
    if (d.length !== 11 && d.length !== 14) { this.toast('Digite um CPF (11 dígitos) ou CNPJ (14 dígitos).'); return; }
    var cl = CLIENTES.find(x => digits(x.doc) === d);
    if (!cl) { this.setState({ client: null, notFound: true }); return; }
    this.loadClient(cl);
  }
  loadClient(cl) { this.state.addCt = cl.contratos[0].num; this.state.addValor = this.state.cfg.equipValor; var sel = {}; this.calc(cl).forEach(r => { sel[r.key] = true; }); this.setState({ client: cl, query: cl.doc, notFound: false, sel: sel, step: 1, parcelas: 1, opcao: 'parc', cMotivo: '', page: 'nova' }); }
  pay(id, key) {
    var s = this.state, D = s.D, d = s.deals.find(x => x.id === id), p = d.parcelas.find(x => x.key === key);
    var pv = pAtual(p, D, s.cfg); var parcelas = d.parcelas.map(x => x.key === key ? Object.assign({}, x, { pago: D, pagoValor: pv }) : x);
    var log = d.log.concat([ev(stamp(D), this.who(), 'Registrou pagamento', p.n + ' ' + money(pv) + (pv !== p.valor ? ' (com juros e multa de atraso)' : '') + ' · baixa no IXC simulada')]);
    var status = d.status, blocked = s.blocked, libs = s.libs, msg = 'Pagamento registrado.';
    if (p.entrada && blocked[d.clientId]) {
      if (s.cfg.libAuto) { blocked = Object.assign({}, blocked, { [d.clientId]: false }); log.push(ev(stamp(D), SIS, 'Liberou o acesso no IXC', 'entrada paga (simulado)')); msg = 'Pagamento registrado e acesso liberado no IXC (simulado).'; }
      else { libs = libs.concat([{ dealId: d.id, clientId: d.clientId, nome: d.nome }]); log.push(ev(stamp(D), SIS, 'Pediu liberação manual do acesso', 'entrada paga, liberação automática desligada')); msg = 'Pagamento registrado. Falta liberar o acesso — veja em Avisos.'; }
    }
    if (status === 'Em atraso' && !parcelas.some(x => !x.pago && diff(D, x.venc) > 0)) { status = 'Ativo'; log.push(ev(stamp(D), SIS, 'Atraso regularizado')); }
    if (parcelas.every(x => x.pago)) { status = 'Quitado'; log.push(ev(stamp(D), SIS, 'Acordo quitado', 'todas as parcelas pagas')); }
    this.setState({ deals: s.deals.map(x => x.id === id ? Object.assign({}, x, { parcelas: parcelas, log: log, status: status }) : x), blocked: blocked, libs: libs });
    this.toast(msg);
  }
  renderVals() {
    var s = this.state, c = s.cfg, D = s.D, accent = this.props.accent ?? '#1d4ed8', me = this.who(), chefe = s.user === 'chefe';
    var badge = st => BADGE + STATUS_STYLE[st];

    // avisos
    var foneOf = id => { var cl = CLIENTES.find(x => x.id === id); return cl ? cl.fone : '(51) 99999-0000'; };
    var logWa = (id, res, nota) => this.setState({ contatos: this.state.contatos.concat([{ clientId: id, t: stamp(D), quem: me, canal: 'WhatsApp', res: res, nota: nota, retorno: null }]) });
    var groups = { late: [], today: [], soon: [] };
    s.deals.filter(d => d.status === 'Ativo' || d.status === 'Em atraso').forEach(d => d.parcelas.forEach(p => {
      if (p.pago) return; var a = diff(D, p.venc);
      var tomA = a > 0 ? ['#e11d48', '#ffe4e6', '#9f1239'] : a === 0 ? ['#f97316', '#ffedd5', '#7c2d12'] : ['#94a3b8', '#f1f5f9', '#334155'];
      var item = { ini: iniciais(d.nome), av: avatar(tomA[1], tomA[2]), borda: 'padding:14px 12px 14px 16px;border-left:4px solid ' + tomA[0], nome: d.nome, ref: d.id + ' · ' + d.cond, parcela: p.n + ' · ' + p.forma, venc: br(p.venc), valor: money(p.valor), info: a > 0 ? a + ' dia(s) de atraso · atualizado ' + money(pAtual(p, D, c)) : a === 0 ? 'vence hoje' : 'vence em ' + (-a) + ' dia(s)',
        wa: wa(foneOf(d.clientId), 'Olá, ' + d.nome.split(' ')[0] + '! Lembrete do seu acordo ' + d.id + ' com a Tri Telecom: ' + (p.entrada ? 'o pagamento' : 'a parcela ' + p.n) + ' de ' + money(p.valor) + ' ' + (a > 0 ? 'venceu em ' : 'vence em ') + br(p.venc) + ', no ' + p.forma + '.'), logWa: () => logWa(d.clientId, 'Lembrete enviado', d.id + ' · ' + p.n + ' ' + money(p.valor)),
        copy: () => this.copy('Olá, ' + d.nome.split(' ')[0] + '! Lembrete do seu acordo ' + d.id + ' com a Tri Telecom: ' + (p.entrada ? 'o pagamento' : 'a parcela ' + p.n) + ' de ' + money(p.valor) + ' ' + (a > 0 ? 'venceu em ' : 'vence em ') + br(p.venc) + ', no ' + p.forma + '.', 'Lembrete copiado.'), pay: () => this.pay(d.id, p.key) };
      if (a > 0) groups.late.push(item); else if (a === 0) groups.today.push(item); else if (a >= -7) groups.soon.push(item);
    }));
    var grp = (t, list, bg, fg, icon) => ({ titulo: t, items: list, count: list.length + ' parcela(s)', empty: list.length === 0, icon: icon, iconStyle: 'width:36px;height:36px;border-radius:10px;background:' + bg + ';color:' + fg + ';display:grid;place-items:center;flex:none' });
    var avisoGroups = [grp('Parcelas atrasadas', groups.late, '#ffe4e6', '#9f1239', ICON.alerta), grp('Vencem hoje', groups.today, '#ffedd5', '#7c2d12', ICON.calHoje), grp('Próximos 7 dias', groups.soon, '#f1f5f9', '#334155', ICON.calProx)];
    var libs = s.libs.map(l => ({ ini: iniciais(l.nome), av: avatar('#d1fae5', '#065f46'), nome: l.nome, ref: l.dealId, done: () => { this.setState({ libs: this.state.libs.filter(x => x.dealId !== l.dealId), blocked: Object.assign({}, this.state.blocked, { [l.clientId]: false }) }); this.upd(l.dealId, d => Object.assign({}, d, { log: d.log.concat([ev(stamp(D), me, 'Liberou o acesso no IXC manualmente')]) })); this.toast('Liberação registrada.'); } }));
    var avisosN = groups.late.length + groups.today.length + s.libs.length;
    var pendN = s.deals.filter(d => d.status === 'Aguardando aprovação').length;

    // contatos / retornos / fila
    var lastC = {}; CLIENTES.forEach(cl => { lastC[cl.id] = this.lastContato(cl.id); });
    var cTxt = lc => lc ? br(lc.t) + ' · ' + lc.canal + ' · ' + lc.res : 'Nenhum contato';
    var rTxt = lc => lc && lc.retorno ? 'Retornar em ' + br(lc.retorno) + (diff(D, lc.retorno) > 0 ? ' (atrasado)' : diff(D, lc.retorno) === 0 ? ' (hoje)' : '') : '';
    var active = {}; s.deals.forEach(d => { if (d.status === 'Ativo' || d.status === 'Aguardando aprovação') active[d.clientId] = d; });
    var histTxt = id => { var l = s.deals.filter(d => d.clientId === id); if (!l.length) return 'Sem acordos anteriores'; var q = l.filter(d => d.atrasoEm).length, ok = l.filter(d => d.status === 'Quitado').length; return l.length + ' acordo(s) · ' + q + ' com atraso · ' + ok + ' quitado(s)'; };
    var compose0 = composeT;
    var fb = s.fBusca.toLowerCase();
    var fila = CLIENTES.map(cl => { var deb = this.calc(cl), tot = r2(deb.reduce((a, r) => a + r.t, 0)), mxA = Math.max(0, ...deb.map(r => r.dias)), lc = lastC[cl.id], pj = digits(cl.doc).length === 14, bl = !!s.blocked[cl.id];
      return { cl: cl, tot: tot, mxA: mxA, pj: pj, bl: bl, lc: lc, nome: cl.nome, doc: cl.doc, tipo: pj ? 'PJ' : 'PF', contratos: cl.contratos.length + ' contrato(s)', comp: compose0(deb), atraso: mxA + ' dias', total: money(tot),
        atrasoStyle: BADGE + (mxA > 90 ? 'background:#ffe4e6;color:#9f1239' : mxA > 30 ? 'background:#ffedd5;color:#9a3412' : 'background:#fef9c3;color:#854d0e'),
        acesso: bl ? 'Bloqueado' : 'Liberado', acessoStyle: BADGE + (bl ? 'background:#ffe4e6;color:#9f1239' : 'background:#d1fae5;color:#065f46'),
        contato: cTxt(lc), retorno: rTxt(lc), hist: histTxt(cl.id), emAcordo: active[cl.id] ? 'Em andamento: ' + active[cl.id].id + ' (' + active[cl.id].status + ')' : (deb.length === 1 && deb[0].o <= num(c.minUma) ? '1 fatura até ' + money(num(c.minUma)) + ': só cobrar, sem acordo' : ''),
        contatar: () => this.openContato(cl.id), negociar: () => this.loadClient(cl) }; })
      .filter(f => f.tot > 0 && (!s.fEsconder || !active[f.cl.id]) && (s.fTipo === 'Todos' || f.tipo === s.fTipo) && (s.fAcesso === 'Todos' || f.acesso === s.fAcesso) && f.mxA > num(s.fAtraso) && (f.nome + ' ' + f.doc).toLowerCase().includes(fb));
    var big = new Date(9e15);
    fila.sort((a, b) => s.fOrd === 'valor' ? b.tot - a.tot : s.fOrd === 'retorno' ? ((a.lc && a.lc.retorno) || big) - ((b.lc && b.lc.retorno) || big) : b.mxA - a.mxA);
    var filaResumo = fila.length + ' cliente(s) · ' + money(r2(fila.reduce((a, f) => a + f.tot, 0))) + ' em aberto';
    var retornos = CLIENTES.filter(cl => lastC[cl.id] && lastC[cl.id].retorno && diff(D, lastC[cl.id].retorno) >= 0).map(cl => { var lc = lastC[cl.id], a = diff(D, lc.retorno);
      return { ini: iniciais(cl.nome), av: avatar('#dbeafe', '#1e40af'), badge: BADGE + (a > 0 ? 'background:#ffe4e6;color:#9f1239' : 'background:#ffedd5;color:#7c2d12'), nome: cl.nome, doc: cl.doc, total: money(r2(this.calc(cl).reduce((x, r) => x + r.t, 0))), quando: a === 0 ? 'Retornar hoje' : 'Retorno atrasado ' + a + ' dia(s)', ultimo: cTxt(lc) + ' — ' + lc.nota, contatar: () => this.openContato(cl.id), negociar: () => this.loadClient(cl) }; });
    avisosN += retornos.length;
    var ctCl = CLIENTES.find(x => x.id === s.contactFor), ct = { lista: [] };
    if (ctCl) ct = { nome: ctCl.nome, doc: ctCl.doc, resumo: histTxt(ctCl.id) + ' · ' + (s.blocked[ctCl.id] ? 'acesso bloqueado' : 'acesso liberado'), negociar: () => this.loadClient(ctCl),
      lista: s.contatos.filter(x => x.clientId === ctCl.id).sort((a, b) => b.t - a.t).map(e => ({ quando: brh(e.t), quem: e.quem, canal: e.canal, res: e.res, nota: e.nota, ret: e.retorno ? ' · retornar em ' + br(e.retorno) : '' })) };
    ct.vazio = ct.lista.length === 0;
    var saveContato = () => { var st = this.state, nota = st.fNota.trim(); if (!nota) return; var ret = st.fRet ? st.fRet.split('-') : null;
      this.setState({ contatos: st.contatos.concat([{ clientId: st.contactFor, t: stamp(D), quem: me, canal: st.fCanal, res: st.fRes, nota: nota, retorno: ret ? new Date(+ret[0], +ret[1] - 1, +ret[2]) : null }]), fNota: '', fRet: '' }); this.toast('Contato registrado.'); };
    var chist = { resumo: '', ultimo: '', contato: '', retorno: '', alerta: false, alertaTxt: '' };
    if (s.client) { var cid = s.client.id, ld = s.deals.filter(d => d.clientId === cid).sort((a, b) => b.data - a.data)[0], qr0 = c.histBloq ? this.quebraRecente(cid) : null;
      chist = { resumo: histTxt(cid), ultimo: ld ? 'Último: ' + ld.id + ' · ' + ld.tipo + ' · ' + ld.status + ' (' + br(ld.data) + ')' : '', contato: cTxt(lastC[cid]), retorno: rTxt(lastC[cid]) || (lastC[cid] ? lastC[cid].nota : ''), abrirContato: () => this.openContato(cid),
        alerta: !!qr0 || !!active[cid], alertaTxt: (qr0 ? 'Atenção: o acordo ' + qr0.id + ' teve parcela em atraso em ' + br(qr0.atrasoEm) + (qr0.status === 'Em atraso' ? ' e segue em atraso' : '') + '. Proposta personalizada vai direto para o financeiro. ' : '') + (active[cid] ? 'Já existe o acordo ' + active[cid].id + ' (' + active[cid].status + ') em andamento para este cliente.' : '') }; }

    var go = p => () => this.setState({ page: p });
    var navItem = (k, label, count, tom) => ({ label: label, icon: ICON[k], go: go(k), current: s.page === k ? 'page' : 'false', hasCount: !!count, count: count || 0,
      countStyle: 'border-radius:999px;padding:3px 8px;font-size:11px;font-weight:700;line-height:1;color:#fff;background:' + (tom === 'atencao' ? '#ea580c' : '#e11d48'),
      style: 'display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:8px 12px;border:0;border-radius:8px;font-size:14px;font-weight:500;' + (s.page === k ? 'background:' + accent + ';color:#fff;box-shadow:0 1px 2px rgba(15,23,42,.12)' : 'background:transparent;color:#475569') });
    var navGroups = [
      { titulo: 'Operação', itens: [navItem('meu', 'Meu painel'), navItem('avisos', 'Avisos', avisosN, 'perigo'), navItem('fila', 'Inadimplentes'), navItem('nova', 'Nova negociação'), navItem('hist', 'Histórico')] },
      { titulo: 'Gestão', itens: (chefe ? [navItem('painel', 'Painel do financeiro')] : []).concat([navItem('aprov', 'Aprovações', pendN, 'atencao'), navItem('reg', 'Registro'), navItem('cfg', 'Configurações')]) }
    ];
    var dot = on => 'width:32px;height:32px;border-radius:999px;display:grid;place-items:center;font-weight:700;flex:none;' + (on ? 'background:' + accent + ';color:#fff' : 'background:#e2e8f0;color:#475569');

    // negociação
    var all = s.client ? this.calc(s.client).sort((a, b) => a.vd - b.vd) : [];
    var fmt = r => ({ venc: r.venc, dias: r.dias, orig: money(r.o), juros: money(r.j), multa: money(r.m), total: money(r.t), anoTxt: r.extraId ? 'cobrança nova (sem desconto)' : r.ano + (r.age === 0 ? ' · ano atual' : ' · ' + r.age + (r.age === 1 ? ' ano' : ' anos')), oldest: !!oldest && r.key === oldest.key, tipo: r.tipo, tipoStyle: BADGE + TIPO_STYLE[r.tipo], descr: r.descr, contrato: r.contrato });
    var rows = all.map(r => Object.assign(fmt(r), { diasStyle: corDias(r.dias), rowStyle: s.sel[r.key] ? 'background:#eff6ff' : 'color:#94a3b8', extra: !!r.extraId, remove: () => { var ex = Object.assign({}, this.state.extras); ex[s.client.id] = (ex[s.client.id] || []).filter(f => f[6] !== r.extraId); this.setState({ extras: ex }); }, sel: !!s.sel[r.key], toggle: () => this.setState({ sel: Object.assign({}, s.sel, { [r.key]: !s.sel[r.key] }) }) }));
    var chosen = all.filter(r => s.sel[r.key]);
    var sum = k => r2(chosen.reduce((a, r) => a + r[k], 0));
    var rowByKey = {}; rows.forEach((r, i) => { rowByKey[all[i].key] = r; });
    var mkGroup = (titulo, sub, list) => { var allSel = list.length && list.every(r => s.sel[r.key]);
      return { titulo: titulo, sub: sub, rows: list.map(r => rowByKey[r.key]), sel: !!allSel, total: money(r2(list.reduce((a, r) => a + r.t, 0))), count: list.length + ' débito(s)',
        toggle: () => { var n = Object.assign({}, this.state.sel); list.forEach(r => { n[r.key] = !allSel; }); this.setState({ sel: n }); } }; };
    var groups = [];
    if (s.client) {
      s.client.contratos.forEach(ct => { var l = all.filter(r => r.ct === ct.num); if (l.length) groups.push(mkGroup('Contrato ' + ct.num, '· ' + ct.plano + ' · ' + ct.end, l)); });
      var sem = all.filter(r => !r.ct); if (sem.length) groups.push(mkGroup('Sem contrato vinculado', '· acordos anteriores, taxas avulsas', sem));
    }
    var compose = list => composeT(list) || 'nenhum débito';
    var composicao = compose(chosen);
    var addCtObj = s.client ? (s.client.contratos.find(x => x.num === s.addCt) || s.client.contratos[0]) : null, isAddEquip = s.addTipo === 'Equipamento';
    var addTotal = 0, addInfo = '', addOk = false, fi = null;
    if (addCtObj) {
      if (isAddEquip) { var q = Math.floor(num(s.addQtd)), vu = num(s.addValor); addTotal = r2(q * vu); addOk = q >= 1 && vu > 0 && !!s.addEquip.trim(); addInfo = q + ' × ' + money(vu) + ' = ' + money(addTotal) + ' · ' + s.addEquip + ' · contrato ' + addCtObj.num; }
      else { fi = fidInfo(addCtObj, D, num(c.fidPct)); addTotal = fi.valor; addOk = fi.valor > 0;
        addInfo = 'Dados do IXC (simulado): ativação ' + br(fi.ativ) + ' · fidelidade de ' + addCtObj.fid + ' meses, até ' + br(fi.fim) + ' · mensalidade ' + money(addCtObj.mensal) + '. ' + (fi.rest > 0 ? 'Cumpridos ' + fi.cumpridos + ' meses até ' + br(D) + ', faltam ' + fi.rest + ': ' + fi.rest + ' × ' + money(addCtObj.mensal) + ' = ' + money(fi.soma) + ' × ' + c.fidPct + '% = multa de ' + money(fi.valor) + '.' : 'Contrato fora da fidelidade desde ' + br(fi.fim) + ': não há multa a cobrar.'); }
    }
    var addCharge = () => { if (!addOk) return; var st = this.state, id = st.exSeq, ex = Object.assign({}, st.extras), cid = st.client.id;
      var f = isAddEquip ? [iso(D), addTotal, 'Equipamento', addCtObj.num, Math.floor(num(st.addQtd)) + 'x ' + st.addEquip + ' (' + money(num(st.addValor)) + ' cada)', Math.floor(num(st.addQtd)), id]
        : [iso(D), addTotal, 'Multa fidelidade', addCtObj.num, fi.rest + ' mensalidade(s) restante(s) × ' + money(addCtObj.mensal) + ' × ' + c.fidPct + '% (fidelidade até ' + br(fi.fim) + ')', 1, id];
      ex[cid] = (ex[cid] || []).concat([f]); this.setState({ extras: ex, exSeq: id + 1, sel: Object.assign({}, st.sel, { [cid + 'x' + id]: true }) }); this.toast((isAddEquip ? 'Cobrança de equipamento' : 'Multa fidelidade') + ' de ' + money(addTotal) + ' adicionada.'); };
    var umaSo = !!s.client && all.length === 1 && all[0].o <= num(c.minUma);
    var total = sum('t');
    var oldest = chosen.filter(r => !r.extraId).sort((a, b) => a.vd - b.vd)[0] || null, ageO = oldest ? oldest.age : 0;
    var descPct = num(ageO <= 0 ? c.desc0 : ageO === 1 ? c.desc1 : ageO === 2 ? c.desc2 : ageO === 3 ? c.desc3 : c.desc4);
    var baseDesc = r2(chosen.filter(r => !r.extraId).reduce((a, r) => a + r.t, 0)), extrasT = r2(total - baseDesc);
    var vista = r2(baseDesc * (1 - descPct / 100) + extrasT), vistaDesc = total ? (1 - vista / total) * 100 : 0;
    rows.forEach((r, i) => { r.oldest = !!oldest && all[i].key === oldest.key; });
    var entPct = num(c.entPct), entMin = r2(total * entPct / 100);
    var mx = maxParc(D, c), parcelas = Math.min(s.parcelas, mx), cParcelas = Math.min(s.cParcelas, mx);
    var entrada = num(s.entrada), parc = r2((total - entrada) / parcelas);
    var cEntrada = num(s.cEntrada), cParc = r2((total - cEntrada) / cParcelas), cQuit = num(s.cQuit);
    var cEntPct = total ? cEntrada / total * 100 : 0, cQuitPct = total ? (1 - cQuit / total) * 100 : 0;
    var isCustom = s.opcao === 'custom', isCQuit = isCustom && s.cTipo === 'quit';
    var qr = s.client && c.histBloq ? this.quebraRecente(s.client.id) : null;
    var inAlcada = !qr && (isCQuit ? cQuitPct <= num(c.alcQuit) + 0.001 : cEntPct >= num(c.alcEnt) - 0.001);
    var dates = parcDates(D, c, parcelas), validade = addDays(D, num(c.validade));
    var warn = '', canConvert = false;
    if (s.opcao === 'parc') {
      if (entrada < entMin - 0.004) { warn = 'Entrada abaixo do mínimo de ' + pct(entPct) + ' (' + money(entMin) + '). Para aceitar menos, gere uma proposta personalizada.'; canConvert = true; }
      else if (entrada >= total) warn = 'A entrada não pode ser igual ou maior que o total (' + money(total) + ').';
    } else if (isCustom) {
      if (isCQuit && (cQuit <= 0 || cQuit >= total)) warn = 'O valor de quitação precisa ser maior que zero e menor que o total (' + money(total) + ').';
      else if (!isCQuit && (cEntrada <= 0 || cEntrada >= total)) warn = 'A entrada precisa ser maior que zero e menor que o total (' + money(total) + ').';
      else if (!s.cMotivo.trim()) warn = 'Escreva o motivo — ele fica no registro' + (inAlcada ? '.' : ' e o financeiro usa para decidir.');
    }
    var parcOpts = []; for (var k = 1; k <= mx; k++) parcOpts.push({ v: k, label: k + (k > 1 ? ' parcelas' : ' parcela') });
    var mensagem;
    if (isCQuit) mensagem = 'O valor total dos débitos é de ' + money(total) + '. Para quitação, podemos fechar por ' + money(cQuit) + ' no PIX.';
    else if (isCustom) mensagem = 'O valor total dos débitos é de ' + money(total) + '. Podemos realizar um parcelamento com entrada de ' + money(cEntrada) + ' no PIX mais ' + cParcelas + 'x parcelas de ' + money(cParc) + ' no boleto.';
    else mensagem = 'O valor total dos débitos é de ' + money(total) + '. Podemos realizar um parcelamento com entrada de ' + money(entrada) + ' no PIX mais ' + parcelas + 'x parcelas de ' + money(parc) + ' no boleto. Para pagamento à vista com desconto, fica por ' + money(vista) + '.';
    var card = (on, col) => 'text-align:left;background:#fff;border-radius:12px;padding:20px;font:inherit;color:#0f172a;border:' + (on ? '2px solid ' + col : '1px solid #e2e8f0');
    var pill = on => 'height:36px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:600;border:' + (on ? '2px solid #c2410c;background:#fff7ed;color:#9a3412' : '1px solid #e2e8f0;background:#fff;color:#475569');
    var tableTxt = ['Tipo\tContrato\tDescrição\tVencimento\tDias\tOriginal\tJuros\tMulta\tTotal\tAno'].concat(chosen.map(r => [r.tipo, r.contrato, r.descr, r.venc, r.dias, money(r.o), money(r.j), money(r.m), money(r.t), r.extraId ? 'nova' : r.ano].join('\t'))).concat(['Total\t\t\t\t\t' + money(sum('o')) + '\t' + money(sum('j')) + '\t' + money(sum('m')) + '\t' + money(total) + '\t', 'Desconto à vista: ' + pct(descPct) + ' (fatura mais antiga: ' + (oldest ? oldest.venc : '—') + ') · À vista: ' + money(vista)]).join('\n');
    var y = D.getFullYear(), descResumo = pct(descPct) + ' sobre o total' + (oldest ? ', pela fatura mais antiga (' + oldest.venc + ', ' + (ageO === 0 ? 'ano atual' : ageO + (ageO === 1 ? ' ano' : ' anos')) + ')' : '') + (extrasT > 0 ? '; cobranças novas sem desconto' : '') + ' · tabela: ' + y + ' ' + c.desc0 + '% · ' + (y - 1) + ' ' + c.desc1 + '% · ' + (y - 2) + ' ' + c.desc2 + '% · ' + (y - 3) + ' ' + c.desc3 + '% · ' + (y - 4) + ' ou antes ' + c.desc4 + '%';
    var limiteMsg = c.modo === 'livre' ? 'Sem limite de ano: até 12 parcelas.' : (c.modo === 'dezembro' && D.getMonth() === 11) ? 'Dezembro: parcelamento abre em ' + (y + 1) + ', até ' + mx + ' parcela(s), vencendo no último dia de cada mês.' : 'Parcelamento só até dezembro/' + y + ': no máximo ' + mx + ' parcela(s), vencendo no último dia de cada mês.';
    var alcadaMsg = qr ? 'Cliente teve parcela em atraso no acordo ' + qr.id + ' em ' + br(qr.atrasoEm) + ' (últimos ' + c.histMeses + ' meses): proposta personalizada vai direto para o financeiro, sem alçada do atendimento.' : isCQuit
      ? 'Desconto de ' + pct(cQuitPct) + (inAlcada ? ' — dentro da alçada do atendimento (até ' + c.alcQuit + '%): fecha na hora.' : ' — acima da alçada do atendimento (até ' + c.alcQuit + '%): vai para o financeiro.')
      : 'Entrada de ' + pct(cEntPct) + ' do total' + (inAlcada ? ' — dentro da alçada do atendimento (a partir de ' + c.alcEnt + '%): fecha na hora.' : ' — abaixo da alçada do atendimento (' + c.alcEnt + '%): vai para o financeiro.');

    var fechar = () => {
      var cl = s.client, id = 'NG-2026-0' + s.seq, t = stamp(D), base = { id: id, clientId: cl.id, nome: cl.nome, doc: cl.doc, data: D, total: total, itens: composicao + ' (' + Array.from(new Set(chosen.map(r => r.contrato))).join(', ') + ')' };
      var d, log = [];
      if (isCustom) {
        if (isCQuit) d = Object.assign(base, { tipo: 'Personalizada · quitação', valor: cQuit, cond: 'Quitação ' + money(cQuit) + ' no PIX', padrao: 'À vista ' + money(vista) + ' (' + pct(vistaDesc) + ' desc.)', parcelas: sched(D, c, { label: 'Pagamento único', valor: cQuit }, 0, 0) });
        else d = Object.assign(base, { tipo: 'Personalizada · entrada', valor: total, cond: 'Entrada ' + money(cEntrada) + ' + ' + cParcelas + 'x ' + money(cParc), padrao: 'Entrada mín. ' + money(entMin) + ' (' + pct(entPct) + ')', parcelas: sched(D, c, { label: 'Entrada', valor: cEntrada }, cParcelas, cParc) });
        d.motivo = s.cMotivo;
        log.push(ev(t, me, 'Criou proposta ' + (isCQuit ? 'de quitação' : 'personalizada'), (isCQuit ? 'desconto ' + pct(cQuitPct) : 'entrada ' + pct(cEntPct)) + ' · motivo: ' + s.cMotivo));
        if (inAlcada) { d.status = 'Ativo'; log.push(ev(t, me, 'Fechou na alçada do atendimento', 'cobranças geradas no IXC (simulado)')); }
        else { d.status = 'Aguardando aprovação'; log.push(ev(t, me, 'Enviou para aprovação do financeiro')); }
      } else if (s.opcao === 'parc') {
        d = Object.assign(base, { tipo: 'Parcelado', valor: total, cond: 'Entrada ' + money(entrada) + ' + ' + parcelas + 'x ' + money(parc), status: 'Ativo', parcelas: sched(D, c, { label: 'Entrada', valor: entrada }, parcelas, parc) });
        log.push(ev(t, me, 'Fechou acordo parcelado', 'entrada PIX até ' + br(validade) + ' + ' + parcelas + ' boleto(s) gerados no IXC (simulado)'));
      } else {
        d = Object.assign(base, { tipo: 'À vista', valor: vista, cond: 'PIX à vista (' + pct(vistaDesc) + ' desc.)', status: 'Ativo', parcelas: sched(D, c, { label: 'Pagamento único', valor: vista }, 0, 0) });
        log.push(ev(t, me, 'Fechou acordo à vista', 'PIX até ' + br(validade)));
      }
      chosen.filter(r => r.extraId).forEach(r => log.unshift(ev(t, me, 'Gerou cobrança no IXC (simulado)', r.tipo + ': ' + r.descr + ' · ' + money(r.o) + ' · contrato ' + r.contrato)));
      d.log = log; d.validade = validade;
      var exAll = Object.assign({}, s.extras); exAll[cl.id] = (exAll[cl.id] || []).filter(f => !chosen.some(r => r.extraId === f[6]));
      var pending = d.status === 'Aguardando aprovação';
      this.setState({ extras: exAll, deals: [d].concat(s.deals), seq: s.seq + 1, client: null, query: '', sel: {}, step: 1, page: pending ? 'aprov' : 'hist', openId: pending ? null : id });
      this.toast(pending ? 'Proposta ' + id + ' enviada para aprovação do financeiro.' : 'Acordo ' + id + ' fechado (simulado).');
    };

    // histórico + detalhe
    var q = s.hSearch.toLowerCase();
    var hRows = s.deals.filter(d => (s.hFilter === 'Todos' || d.status === s.hFilter) && (d.nome + ' ' + d.id + ' ' + d.doc).toLowerCase().includes(q)).map(d => Object.assign({}, d, { dataTxt: br(d.data), valorTxt: money(d.valor), badge: badge(d.status), open: () => this.setState({ openId: d.id, cancelMotivo: '' }) }));
    var od = s.deals.find(d => d.id === s.openId), det = null;
    if (od) {
      var cl = CLIENTES.find(x => x.id === od.clientId), ent = od.parcelas.find(p => p.entrada);
      var ps = od.parcelas.map(p => p.n + ' de ' + money(p.valor) + ' via ' + p.forma + ' com vencimento em ' + br(p.venc)).join('; ');
      var termo = [
        'CREDORA: Tri Telecom, provedor de internet, com sede na Av. Assis Brasil, 7802 - Sarandi, Porto Alegre - RS, CNPJ [CNPJ DA TRI].',
        'CLIENTE: ' + od.nome + ', documento ' + od.doc + ', telefone ' + foneOf(od.clientId) + '.',
        '1. DÉBITOS: o cliente reconhece os débitos em aberto (' + (od.itens || 'Mensalidades') + '), que somam ' + money(od.total) + ' atualizados até ' + br(od.data) + ', com juros de ' + c.juros + '% ao mês e multa de ' + c.multa + '%.',
        '2. CONDIÇÃO: ' + od.cond + '. Pagamentos: ' + ps + '.',
        '3. VALIDADE: a proposta vale até o vencimento do primeiro pagamento. Sem esse pagamento, o acordo perde o efeito e os débitos voltam a ser cobrados com juros atualizados.',
        '4. ATRASO: parcela não paga no vencimento fica em atraso e é cobrada com juros de ' + c.juros + '% ao mês e multa de ' + c.multa + '%, como qualquer fatura. Não há taxa de quebra de acordo.',

        '5. ACESSO: havendo bloqueio por inadimplência, o acesso é liberado após a confirmação do primeiro pagamento.',
        'Porto Alegre, ' + br(od.data) + '. Aceite do cliente: ______________________'
      ];
      det = Object.assign({}, od, { itensTxt: od.itens || 'Mensalidades', totalTxt: money(od.total), badge: badge(od.status), validadeTxt: ent ? (ent.n === 'Entrada' ? 'entrada' : 'pagamento') + ' até ' + br(ent.venc) : '—',
        parcelas: od.parcelas.map(p => { var a = diff(D, p.venc); var situ = p.pago ? 'Pago em ' + br(p.pago) + (p.pagoValor && p.pagoValor !== p.valor ? ' (' + money(p.pagoValor) + ')' : '') : a > 0 ? a + ' dia(s) em atraso · ' + money(pAtual(p, D, c)) : a === 0 ? 'Vence hoje' : 'Em aberto';
          return { n: p.n, venc: br(p.venc), forma: p.forma, valor: money(p.valor), situ: situ, style: BADGE + (p.pago ? STATUS_STYLE.Quitado : a > 0 ? STATUS_STYLE['Em atraso'] : STATUS_STYLE.Ativo), canPay: !p.pago && (od.status === 'Ativo' || od.status === 'Em atraso'), pay: () => this.pay(od.id, p.key) }; }),
        log: od.log.slice().reverse().map(e => ({ quando: brh(e.t), quem: e.quem, acao: e.acao, det: e.det })),
        canRedo: !!cl && (od.status === 'Expirada' || od.status === 'Recusado'),
        redo: () => { this.upd(od.id, d => Object.assign({}, d, { log: d.log.concat([ev(stamp(D), me, 'Iniciou nova negociação', 'juros recalculados em ' + br(D))]) })); this.loadClient(cl); },
        canCancel: od.status === 'Ativo' || od.status === 'Em atraso' || od.status === 'Aguardando aprovação',
        cancel: () => { var m = this.state.cancelMotivo.trim(); if (!m) return; this.upd(od.id, d => Object.assign({}, d, { status: 'Cancelado', log: d.log.concat([ev(stamp(D), me, 'Cancelou o acordo', m)]) })); this.setState({ cancelMotivo: '' }); this.toast('Acordo cancelado. Motivo registrado.'); } });
    }

    // aprovações
    var pend = s.deals.filter(d => d.status === 'Aguardando aprovação').map(d => {
      var obs = s.obs[d.id] || '';
      return Object.assign({}, d, { dataTxt: br(d.data), totalTxt: money(d.total), motivo: d.motivo || '—', padrao: d.padrao || '—', criador: (d.log[0] || {}).quem || '—', obs: obs, lock: !chefe, lockRec: !chefe || !obs.trim(),
        onObs: e => this.setState({ obs: Object.assign({}, this.state.obs, { [d.id]: e.target.value }) }),
        aprovar: () => { var o = (this.state.obs[d.id] || '').trim(); this.upd(d.id, x => { var v = addDays(D, num(c.validade)); return Object.assign({}, x, { status: 'Ativo', parcelas: x.parcelas.map(p => p.entrada ? Object.assign({}, p, { venc: v }) : p), log: x.log.concat([ev(stamp(D), me, 'Aprovou a proposta', (o ? o + ' · ' : '') + 'entrada vence ' + br(v))]) }); }); this.toast('Proposta ' + d.id + ' aprovada.'); },
        recusar: () => { var o = (this.state.obs[d.id] || '').trim(); if (!o) return; this.upd(d.id, x => Object.assign({}, x, { status: 'Recusado', log: x.log.concat([ev(stamp(D), me, 'Recusou a proposta', o)]) })); this.toast('Proposta ' + d.id + ' recusada.'); } });
    });

    // registro geral
    var rq = s.rSearch.toLowerCase();
    var regAll = []; s.deals.forEach(d => d.log.forEach(e => regAll.push(Object.assign({ ref: d.id + ' · ' + d.nome }, e)))); s.sysLog.forEach(e => regAll.push(Object.assign({ ref: 'Configurações' }, e))); s.contatos.forEach(e => { var cl = CLIENTES.find(x => x.id === e.clientId); regAll.push(ev(e.t, e.quem, 'Registrou contato (' + e.canal + '): ' + e.res, e.nota + (e.retorno ? ' · retornar em ' + br(e.retorno) : ''))); regAll[regAll.length - 1].ref = 'Cliente · ' + (cl ? cl.nome : ''); });
    var regRows = regAll.filter(e => (e.quem + ' ' + e.ref + ' ' + e.acao + ' ' + e.det).toLowerCase().includes(rq)).sort((a, b) => b.t - a.t).map(e => ({ quando: brh(e.t), quem: e.quem, ref: e.ref, acao: e.acao, det: e.det }));

    // relatórios
    var cnt = {}, val = {}; STATUS.forEach(x => { cnt[x] = 0; val[x] = 0; });
    s.deals.forEach(d => { cnt[d.status]++; val[d.status] += d.valor; });
    var maxC = Math.max(1, ...STATUS.map(x => cnt[x]));
    var bars = STATUS.map(x => ({ label: x, count: cnt[x], valor: money(val[x]), style: 'height:10px;border-radius:999px;background:' + STATUS_BAR[x] + ';width:' + (cnt[x] / maxC * 100) + '%' }));
    var recebido = 0; s.deals.forEach(d => d.parcelas.forEach(p => { if (p.pago) recebido += (p.pagoValor || p.valor); }));
    var comAtraso = s.deals.filter(d => d.atrasoEm && ['Ativo', 'Em atraso', 'Quitado'].includes(d.status)).length, baseC = s.deals.filter(d => ['Ativo', 'Em atraso', 'Quitado'].includes(d.status)).length;
    var cumpr = baseC ? (baseC - comAtraso) / baseC * 100 : 0;
    var kpis = [
      { label: 'Acordos registrados', value: String(s.deals.length), sub: cnt.Ativo + ' ativos · ' + pendN + ' aguardando aprovação' },
      { label: 'Valor negociado', value: money(val.Ativo + val.Quitado + val['Em atraso']), sub: 'ativos, em atraso e quitados' },
      { label: 'Recebido', value: money(recebido), sub: 'parcelas pagas' },
      { label: 'Taxa de cumprimento', value: pct(cumpr), sub: cnt.Expirada + ' proposta(s) expirada(s)' }
    ];
    var withDeal = {}; s.deals.forEach(d => { if (['Ativo', 'Quitado', 'Aguardando aprovação'].includes(d.status)) withDeal[d.clientId] = true; });
    var fx = [['1–30 dias', 1, 30], ['31–60 dias', 31, 60], ['61–90 dias', 61, 90], ['90+ dias', 91, 99999]].map(f => ({ label: f[0], a: f[1], b: f[2], n: 0, v: 0 }));
    CLIENTES.filter(cl => !withDeal[cl.id]).forEach(cl => this.calc(cl).forEach(r => { var f = fx.find(x => r.dias >= x.a && r.dias <= x.b); if (f) { f.n++; f.v += r.t; } }));
    var maxV = Math.max(1, ...fx.map(f => f.v));
    var faixas = fx.map(f => ({ label: f.label, count: f.n, valor: money(f.v), style: 'height:10px;border-radius:999px;background:#ea580c;width:' + (f.v / maxV * 100) + '%' }));

    // relatórios do financeiro
    var creator = d => (d.log[0] || {}).quem || '—';
    var valid = d => ['Ativo', 'Quitado', 'Em atraso'].includes(d.status);
    var isPers = d => d.tipo.indexOf('Personalizada') === 0;
    var taxa = list => { var f = list.filter(valid); return f.length ? pct(f.filter(d => d.atrasoEm).length / f.length * 100) + ' com atraso (' + f.length + ' acordo(s))' : 'sem acordos'; };
    var descOf = d => (d.tipo === 'À vista' || d.tipo.indexOf('quitação') >= 0) && (d.status === 'Ativo' || d.status === 'Quitado') ? r2(d.total - d.valor) : 0;
    var porPessoa = {}; s.deals.filter(valid).forEach(d => { var k = creator(d); porPessoa[k] = porPessoa[k] || { n: 0, v: 0, desc: 0 }; porPessoa[k].n++; porPessoa[k].v += d.valor; porPessoa[k].desc += descOf(d); });
    var dividaTipo = {}; CLIENTES.filter(cl => !active[cl.id]).forEach(cl => this.calc(cl).forEach(r => { dividaTipo[r.tipo] = (dividaTipo[r.tipo] || 0) + r.t; }));
    var descTotal = r2(s.deals.reduce((a, d) => a + descOf(d), 0));
    var relFin = [
      { titulo: 'Atraso: padrão × personalizada', sub: 'Acordos que tiveram parcela em atraso', linhas: [{ a: 'Padrão (entrada ≥ ' + c.entPct + '% ou à vista)', b: taxa(s.deals.filter(d => !isPers(d))) }, { a: 'Personalizada (entrada menor ou quitação)', b: taxa(s.deals.filter(isPers)) }] },
      { titulo: 'Desconto concedido', sub: 'À vista e quitações ativas ou quitadas · total ' + money(descTotal), linhas: Object.keys(porPessoa).map(k => ({ a: k, b: money(r2(porPessoa[k].desc)) })) },
      { titulo: 'Acordos fechados por atendente', sub: 'Ativos, em atraso e quitados', linhas: Object.keys(porPessoa).map(k => ({ a: k, b: porPessoa[k].n + ' acordo(s) · ' + money(r2(porPessoa[k].v)) })) },
      { titulo: 'Dívida em aberto por tipo', sub: 'Clientes sem acordo em andamento, valores atualizados', linhas: TIPOS.filter(k => dividaTipo[k]).map(k => ({ a: k, b: money(r2(dividaTipo[k])) })) }
    ];
    // painel do chefe
    var quebras7 = s.deals.filter(d => d.status === 'Em atraso');
    var exp7 = s.deals.filter(d => d.status === 'Expirada');
    var mesDesc = r2(s.deals.filter(d => d.data.getMonth() === D.getMonth() && d.data.getFullYear() === D.getFullYear()).reduce((a, d) => a + descOf(d), 0));
    var decisoes = []; s.deals.forEach(d => d.log.forEach(e => { if (/Aprovou|Recusou/.test(e.acao)) decisoes.push({ t: e.t, a: br(e.t) + ' · ' + d.id + ' ' + d.nome, b: e.quem + ' — ' + e.acao + e.det }); }));
    decisoes.sort((a, b) => b.t - a.t);
    var box = (t, linhas, goLabel, page) => ({ titulo: t, linhas: linhas, vazio: linhas.length === 0, goLabel: goLabel, go: () => this.setState({ page: page }) });
    var pKpis = [
      { label: 'Aguardando sua aprovação', value: String(pendN), sub: 'propostas fora da alçada' },
      { label: 'Acordos em atraso', value: String(quebras7.length), sub: money(r2(quebras7.reduce((a, d) => a + d.valor, 0))) + ' em acordos' },
      { label: 'Propostas expiradas', value: String(exp7.length), sub: 'entrada não paga no prazo' },
      { label: 'Desconto concedido no mês', value: money(mesDesc), sub: 'à vista e quitações' }
    ];
    var pBoxes = [
      box('Aguardando aprovação', s.deals.filter(d => d.status === 'Aguardando aprovação').map(d => ({ a: d.nome + ' · ' + d.id, b: d.cond + ' — ' + (d.motivo || '') })), 'Ir para Aprovações', 'aprov'),
      box('Acordos em atraso', quebras7.map(d => ({ a: d.nome + ' · ' + d.id, b: 'em atraso desde ' + br(d.atrasoEm || d.data) + ' · ' + d.cond })), 'Ver avisos', 'avisos'),
      box('Últimas decisões', decisoes.slice(0, 5).map(x => ({ a: x.a, b: x.b })), 'Ver registro', 'reg'),
      box('Mudanças de regras', s.sysLog.slice().reverse().slice(0, 5).map(e => ({ a: brh(e.t) + ' · ' + e.quem, b: e.det.replace(/^ · /, '') })), 'Configurações', 'cfg')
    ];

    // meu painel (só acordos criados por quem está logado)
    var mesK = s.mes || iso(D).slice(0, 7), mY = +mesK.slice(0, 4), mM = +mesK.slice(5, 7) - 1;
    var mesTxt = MESES[mM][0].toUpperCase() + MESES[mM].slice(1) + ' de ' + mY;
    var shiftMes = n => { var d = new Date(mY, mM + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    var noMes = (dt, y, m) => dt.getFullYear() === y && dt.getMonth() === m;
    var meus = s.deals.filter(d => creator(d) === me);
    var pY = new Date(mY, mM - 1, 1);
    var doMes = meus.filter(d => noMes(d.data, mY, mM)), doAnt = meus.filter(d => noMes(d.data, pY.getFullYear(), pY.getMonth()));
    var contar = l => ({ feitos: l.length, and: l.filter(d => d.status === 'Ativo' || d.status === 'Em atraso').length, pagos: l.filter(d => d.status === 'Quitado').length, pend: l.filter(d => d.status === 'Aguardando aprovação').length });
    var kA = contar(doMes), kB = contar(doAnt);
    var compTxt = (v, a) => v === a ? 'Igual ao mês anterior' : (v > a ? '+' : '−') + Math.abs(v - a) + ' em relação ao mês anterior';
    var kpi = (label, v, a, icon, bg, fg) => ({ label: label, value: String(v), comp: compTxt(v, a), icon: icon, iconStyle: 'width:44px;height:44px;border-radius:12px;background:' + bg + ';color:' + fg + ';display:grid;place-items:center;flex:none' });
    var meuKpis = [kpi('Acordos feitos no mês', kA.feitos, kB.feitos, ICON.feitos, '#e0e7ff', '#3730a3'), kpi('Em andamento', kA.and, kB.and, ICON.relogio, '#dbeafe', '#1e3a8a'), kpi('Pagos', kA.pagos, kB.pagos, ICON.check, '#d1fae5', '#065f46'), kpi('Pendentes de aprovação', kA.pend, kB.pend, ICON.ampulheta, '#fef9c3', '#854d0e')];
    var ultimoDia = new Date(mY, mM + 1, 0).getDate();
    var pagasMes = []; meus.forEach(d => d.parcelas.forEach(p => { if (p.pago && noMes(p.pago, mY, mM)) pagasMes.push(p.pago.getDate()); }));
    var semDefs = [[1, 7], [8, 14], [15, 21], [22, ultimoDia]];
    var semRaw = semDefs.map((w, i) => ({ rotulo: 'Sem. ' + (i + 1), f: doMes.filter(d => d.data.getDate() >= w[0] && d.data.getDate() <= w[1]).length, p: pagasMes.filter(x => x >= w[0] && x <= w[1]).length }));
    var maxW = Math.max(1, ...semRaw.map(w => Math.max(w.f, w.p)));
    var bar = (v, col) => 'width:28px;border-radius:4px 4px 0 0;background:' + col + ';height:' + (v ? Math.max(4, Math.round(v / maxW * 170)) : 0) + 'px';
    var semanas = semRaw.map(w => ({ rotulo: w.rotulo, resumo: w.f + ' feito(s) · ' + w.p + ' pago(s)', feitosStyle: bar(w.f, '#1d4ed8'), pagosStyle: bar(w.p, '#059669'), tipFeitos: w.f + ' acordo(s) feito(s)', tipPagos: w.p + ' parcela(s) paga(s)' }));
    var situ = d => { if (d.status === 'Quitado') return 'pagou'; if (d.status === 'Em atraso') return 'atrasado'; if (d.status === 'Aguardando aprovação') return 'pendente'; if (d.status === 'Ativo') { var pr = d.parcelas.find(p => !p.pago); return pr && diff(pr.venc, D) <= 7 ? 'a_pagar' : 'em_andamento'; } return null; };
    var FAT = [['pagou', 'Pagaram', '#059669'], ['a_vencer', 'A vencer', '#2563eb'], ['atrasado', 'Atrasados', '#e11d48'], ['pendente', 'Pendentes de aprovação', '#ca8a04']];
    var fatiaDe = x => x === 'a_pagar' || x === 'em_andamento' ? 'a_vencer' : x;
    var fatias = FAT.map(f => { var l = doMes.filter(d => fatiaDe(situ(d)) === f[0]); return { k: f[0], rotulo: f[1], cor: f[2], v: r2(l.reduce((a, d) => a + d.valor, 0)), q: l.length }; });
    var somaF = fatias.reduce((a, f) => a + f.v, 0), acc = 0, stops = [];
    fatias.forEach(f => { if (!f.v) return; var a0 = acc; acc += f.v / somaF * 100; stops.push(f.cor + ' ' + a0.toFixed(2) + '% ' + acc.toFixed(2) + '%'); });
    var donutBg = stops.length ? 'background:conic-gradient(' + stops.join(', ') + ')' : 'background:#e2e8f0';
    var SV = { pagou: ['Pagou', 'background:#d1fae5;color:#065f46'], a_pagar: ['A pagar', 'background:#ffedd5;color:#9a3412'], em_andamento: ['Em andamento', 'background:#dbeafe;color:#1e3a8a'], atrasado: ['Atrasado', 'background:#ffe4e6;color:#9f1239'], pendente: ['Pendente', 'background:#fef9c3;color:#854d0e'] };
    var abrirDeal = id => () => this.setState({ page: 'hist', openId: id, cancelMotivo: '' });
    var ctrDe = d => (d.itens && /\(([^)]*)\)/.test(d.itens) ? d.itens.match(/\(([^)]*)\)/)[1] : '—');
    var vistos = {}, cliRows = [];
    doMes.slice().sort((a, b) => b.data - a.data).forEach(d => { if (vistos[d.clientId]) return; vistos[d.clientId] = 1; var st = situ(d), pr = d.parcelas.find(p => !p.pago);
      cliRows.push({ id: d.id, nome: d.nome, doc: d.doc, ini: iniciais(d.nome), contratos: ctrDe(d), valor: money(d.valor), proxima: pr ? br(pr.venc) + ' · ' + money(pr.valor) : '—', st: st, situacao: st ? SV[st][0] : d.status, badge: BADGE + (st ? SV[st][1] : 'background:#e2e8f0;color:#334155'), ver: abrirDeal(d.id) }); });
    var mqq = s.mq.trim().toLowerCase();
    var cliF = cliRows.filter(l => (s.mf === 'todos' || l.st === s.mf) && (!mqq || (l.nome + ' ' + l.doc + ' ' + l.id).toLowerCase().includes(mqq)));
    var nPag = Math.max(1, Math.ceil(cliF.length / 8)), pg = Math.min(Math.max(1, s.mp), nPag);
    var meuEv = []; meus.forEach(d => d.log.forEach(e => { if (e.quem === me && noMes(e.t, mY, mM)) meuEv.push({ t: e.t, acao: e.acao, ref: d.id + ' · ' + d.nome, det: e.det }); }));
    s.contatos.forEach(e => { if (e.quem === me && noMes(e.t, mY, mM)) { var cl = CLIENTES.find(x => x.id === e.clientId); meuEv.push({ t: e.t, acao: 'Registrou contato (' + e.canal + ')', ref: 'Sem acordo vinculado · ' + (cl ? cl.nome : ''), det: ' · ' + e.res }); } });
    meuEv.sort((a, b) => b.t - a.t);
    var abaDefs = [['visao', 'Visão geral'], ['clientes', 'Meus clientes'], ['aprovacoes', 'Aprovações']];
    var meuAbas = abaDefs.map(a => ({ label: a[1], sel: s.maba === a[0] ? 'true' : 'false', go: () => this.setState({ maba: a[0] }), style: 'margin-bottom:-1px;white-space:nowrap;padding:12px 16px;border:0;border-bottom:2px solid ' + (s.maba === a[0] ? accent : 'transparent') + ';background:none;font-size:14px;font-weight:600;color:' + (s.maba === a[0] ? '#1e40af' : '#475569') }));
    var meuAprov = doMes.filter(d => d.status === 'Aguardando aprovação').map(d => ({ id: d.id, nome: d.nome, doc: d.doc, contratos: ctrDe(d), valor: money(d.valor), desconto: money(r2(d.total - d.valor)), data: br(d.data), ver: abrirDeal(d.id) }));

    // configurações
    var set = {}; Object.keys(CFG0).forEach(k => { set[k] = e => this.setState({ draft: Object.assign({}, this.state.draft, { [k]: k === 'libAuto' ? e.target.checked : e.target.value }) }); });
    var saveCfg = () => {
      var dr = this.state.draft, ch = Object.keys(CFG0).filter(k => String(dr[k]) !== String(c[k])).map(k => CFG_LABEL[k] + ': ' + c[k] + ' → ' + dr[k]);
      if (!ch.length) { this.toast('Nenhuma alteração para salvar.'); return; }
      var r = sweep(this.state.deals, D, dr);
      this.setState({ cfg: Object.assign({}, dr), deals: r.deals, sysLog: this.state.sysLog.concat([ev(stamp(D), me, 'Alterou regras', ch.join('; '))]) });
      this.toast('Regras salvas e registradas.');
    };

    var cs = s.client ? (s.blocked[s.client.id] ? 'Bloqueado' : 'Liberado') : '';
    return {
      accent: accent, statusList: STATUS, user: s.user, onUser: e => { var u = e.target.value; this.setState({ user: u, page: u === 'chefe' ? 'painel' : (this.state.page === 'painel' ? 'avisos' : this.state.page) }); }, notChefe: !chefe,
      hojeTxt: br(D), plus1: () => this.setDay(addDays(D, 1)), plus7: () => this.setDay(addDays(D, 7)), resetDay: () => this.setDay(day(new Date())),
      isNova: s.page === 'nova', isAvisos: s.page === 'avisos', isHist: s.page === 'hist', isAprov: s.page === 'aprov', isReg: s.page === 'reg', isRel: s.page === 'rel', isCfg: s.page === 'cfg',
      isStep1: s.step === 1, isStep2: s.step === 2 && !!s.client, step1Dot: dot(s.step === 1), step2Dot: dot(s.step === 2),
      query: s.query, onQuery: e => this.setState({ query: e.target.value }), onQueryKey: e => { if (e.key === 'Enter') this.search(); }, onSearch: () => this.search(),
      notFound: s.notFound, hasClient: !!s.client, client: s.client || { nome: '', doc: '' }, groups: groups, composicao: composicao,
      contratosTxt: s.client ? s.client.contratos.map(x => x.num).join(', ') : '', debitosTxt: compose(all) + ' · ' + money(r2(all.reduce((a, r) => a + r.t, 0))),
      clientStatus: cs, clientStatusStyle: 'font-weight:600;color:' + (cs === 'Bloqueado' ? '#9f1239' : '#047857'),
      cfg: c, rows: rows, selRows: chosen.map(fmt), selCount: chosen.length + ' de ' + all.length,
      tot: { orig: money(sum('o')), juros: money(sum('j')), multa: money(sum('m')), total: money(total), vista: money(vista) },
      selectAll: () => { var n = {}; all.forEach(r => { n[r.key] = true; }); this.setState({ sel: n }); },
      noneSelected: chosen.length === 0, umaSo: umaSo, bloqStep2: chosen.length === 0 || umaSo,
      umaSoTxt: 'Cliente com só 1 fatura em atraso, de ' + (all[0] ? money(all[0].o) : '') + ' (até ' + money(num(c.minUma)) + '): não formalizamos negociação. Oriente o pagamento da fatura atualizada (' + (all[0] ? money(all[0].t) : '') + ') e, se quiser, registre o contato.',
      toStep2: () => this.setState({ step: 2, opcao: 'parc', entrada: String(entMin), cEntrada: String(entMin), cQuit: String(vista), cMotivo: '' }),
      toStep1: () => this.setState({ step: 1 }),
      entradaLabel: 'Entrada no PIX (mín. ' + pct(entPct) + ' = ' + money(entMin) + ')',
      entrada: s.entrada, onEntrada: e => this.setState({ entrada: e.target.value }),
      parcelas: parcelas, onParcelas: e => this.setState({ parcelas: Number(e.target.value) }), parcOpts: parcOpts,
      limiteMsg: limiteMsg, descResumo: descResumo, validadeTxt: br(validade),
      warn: warn, hasWarn: !!warn, canConvert: canConvert,
      convert: () => this.setState({ opcao: 'custom', cTipo: 'parc', cEntrada: s.entrada, cParcelas: parcelas }),
      isParc: s.opcao === 'parc' ? 'true' : 'false', isVista: s.opcao === 'vista' ? 'true' : 'false', isCustom: isCustom ? 'true' : 'false', isCustomSel: isCustom,
      pickParc: () => this.setState({ opcao: 'parc' }), pickVista: () => this.setState({ opcao: 'vista' }), pickCustom: () => this.setState({ opcao: 'custom' }),
      parcCard: card(s.opcao === 'parc', accent), vistaCard: card(s.opcao === 'vista', '#047857'), customCard: card(isCustom, '#c2410c'),
      customResumo: s.cTipo === 'quit' ? 'Quitação ' + money(cQuit) : money(cEntrada) + ' + ' + cParcelas + 'x ' + money(cParc),
      alcadaCurta: !isCustom ? 'Alçada: entrada ≥ ' + c.alcEnt + '% ou quitação ≤ ' + c.alcQuit + '% de desconto' : inAlcada ? 'Dentro da alçada — fecha na hora' : 'Fora da alçada — vai para o financeiro',
      alcadaMsg: alcadaMsg, alcadaStyle: 'margin:16px 0 0;font-size:13px;border-radius:8px;padding:10px 12px;' + (inAlcada ? 'background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d' : 'background:#fff7ed;border:1px solid #fed7aa;color:#9a3412'),
      isCParc: s.cTipo === 'parc' ? 'true' : 'false', isCQuit: s.cTipo === 'quit' ? 'true' : 'false', isCParcSel: s.cTipo === 'parc', isCQuitSel: s.cTipo === 'quit',
      pickCParc: () => this.setState({ cTipo: 'parc' }), pickCQuit: () => this.setState({ cTipo: 'quit' }), cParcBtn: pill(s.cTipo === 'parc'), cQuitBtn: pill(s.cTipo === 'quit'),
      cEntrada: s.cEntrada, onCEntrada: e => this.setState({ cEntrada: e.target.value }), cParcelas: cParcelas, onCParcelas: e => this.setState({ cParcelas: Number(e.target.value) }),
      cParcResumo: money(cEntrada) + ' (' + pct(cEntPct) + ') + ' + cParcelas + 'x ' + money(cParc),
      cQuit: s.cQuit, onCQuit: e => this.setState({ cQuit: e.target.value }), cQuitDesc: money(r2(total - cQuit)) + ' (' + pct(cQuitPct) + ')',
      cMotivo: s.cMotivo, onCMotivo: e => this.setState({ cMotivo: e.target.value }),
      totalTxt: money(total), entradaTxt: money(entrada), parcTxt: money(parc), vistaTxt: money(vista), vistaDescTxt: pct(vistaDesc),
      vencTxt: parcelas === 1 ? 'vence ' + br(dates[0]) : 'de ' + br(dates[0]) + ' a ' + br(dates[dates.length - 1]),
      mensagem: mensagem, copyMsg: () => this.copy(mensagem, 'Mensagem copiada.'), copyTable: () => this.copy(tableTxt, 'Tabela copiada — cole na planilha.'),
      geraTxt: isCustom ? (inAlcada ? 'Fecha na alçada do atendimento' : 'Vai para Aprovações do financeiro') : s.opcao === 'parc' ? 'Gera 1 PIX (entrada até ' + br(validade) + ') + ' + parcelas + ' boleto(s)' : 'Gera 1 PIX de ' + money(vista) + ' até ' + br(validade),
      fecharLabel: isCustom && !inAlcada ? 'Enviar para aprovação' : 'Fechar acordo',
      fecharStyle: 'height:44px;padding:0 20px;border:0;border-radius:8px;color:#fff;font-size:14px;font-weight:600;background:' + (isCustom && !inAlcada ? '#c2410c' : '#047857'),
      fechar: fechar,
      avisoGroups: avisoGroups, libs: libs, hasLibs: libs.length > 0,
      hSearch: s.hSearch, onHSearch: e => this.setState({ hSearch: e.target.value }), hFilter: s.hFilter, onHFilter: e => this.setState({ hFilter: e.target.value }),
      hRows: hRows, hEmpty: hRows.length === 0, hasDet: !!det, det: det || { parcelas: [], log: [] }, closeDet: () => this.setState({ openId: null }),
      cancelMotivo: s.cancelMotivo, onCancelMotivo: e => this.setState({ cancelMotivo: e.target.value }), noCancelMotivo: !s.cancelMotivo.trim(),
      pend: pend, pendEmpty: pend.length === 0,
      rSearch: s.rSearch, onRSearch: e => this.setState({ rSearch: e.target.value }), regRows: regRows, regCount: regRows.length + (regRows.length === 1 ? ' registro' : ' registros') + (s.rSearch.trim() ? ' encontrados' : ''),
      exportCsv: () => this.copy(['ID;Cliente;Documento;Data;Tipo;Valor;Condição;Situação'].concat(s.deals.map(d => [d.id, d.nome, d.doc, br(d.data), d.tipo, d.valor.toFixed(2).replace('.', ','), d.cond, d.status].join(';'))).join('\n'), 'CSV copiado — cole numa planilha.'),
      kpis: kpis, bars: bars, faixas: faixas,
      draft: s.draft, set: set, anoLbl0: 'Mais antiga do ano atual, ' + y + ' (%)', anoLbl1: 'Mais antiga de ' + (y - 1) + ' (%)', anoLbl2: 'Mais antiga de ' + (y - 2) + ' (%)', anoLbl3: 'Mais antiga de ' + (y - 3) + ' (%)', anoLbl4: 'Mais antiga de ' + (y - 4) + ' ou antes (%)',
      saveCfg: saveCfg, discard: () => this.setState({ draft: Object.assign({}, c) }), resetCfg: () => this.setState({ draft: Object.assign({}, CFG0) }),
      isFila: s.page === 'fila', filaRows: fila, filaEmpty: fila.length === 0, filaResumo: filaResumo,
      fBusca: s.fBusca, onFBusca: e => this.setState({ fBusca: e.target.value }), fTipo: s.fTipo, onFTipo: e => this.setState({ fTipo: e.target.value }), fAcesso: s.fAcesso, onFAcesso: e => this.setState({ fAcesso: e.target.value }),
      fAtraso: s.fAtraso, onFAtraso: e => this.setState({ fAtraso: e.target.value }), fOrd: s.fOrd, onFOrd: e => this.setState({ fOrd: e.target.value }), fEsconder: s.fEsconder, onFEsconder: e => this.setState({ fEsconder: e.target.checked }),
      retornos: retornos, retEmpty: retornos.length === 0, retCount: retornos.length + ' cliente(s)',
      hasContato: !!ctCl, ct: ct, closeContato: () => this.setState({ contactFor: null }), canais: CANAIS, resultados: RESULTADOS,
      fCanal: s.fCanal, onFCanal: e => this.setState({ fCanal: e.target.value }), fRes: s.fRes, onFRes: e => this.setState({ fRes: e.target.value }), fNota: s.fNota, onFNota: e => this.setState({ fNota: e.target.value }), fRet: s.fRet, onFRet: e => this.setState({ fRet: e.target.value }),
      noNota: !s.fNota.trim(), saveContato: saveContato, chist: chist,
      isPainel: s.page === 'painel' && chefe, pKpis: pKpis, pBoxes: pBoxes, relFin: relFin,
      addTipo: s.addTipo, onAddTipo: e => this.setState({ addTipo: e.target.value }), addCt: addCtObj ? addCtObj.num : '', onAddCt: e => this.setState({ addCt: e.target.value }),
      addCts: s.client ? s.client.contratos.map(x => ({ v: x.num, label: x.num + ' · ' + x.plano })) : [], isAddEquip: isAddEquip,
      addEquip: s.addEquip, onAddEquip: e => this.setState({ addEquip: e.target.value }), addQtd: s.addQtd, onAddQtd: e => this.setState({ addQtd: e.target.value }), addValor: s.addValor, onAddValor: e => this.setState({ addValor: e.target.value }),
      addInfo: addInfo, addInfoStyle: 'margin:0;font-size:13px;border-radius:8px;padding:10px 12px;' + (addOk ? 'background:#f8fafc;border:1px solid #e2e8f0;color:#334155' : 'background:#fff7ed;border:1px solid #fed7aa;color:#9a3412'),
      addTotalTxt: money(addTotal), addInvalid: !addOk, addCharge: addCharge,
      waMsg: s.client ? wa(s.client.fone, mensagem) : '#', logWaMsg: () => { if (s.client) logWa(s.client.id, 'Proposta enviada', mensagem); },
      showTermo: !!s.termoOpen && !!det, termo: det ? termo : [], termoBtn: s.termoOpen ? 'Esconder termo' : 'Ver termo de acordo', toggleTermo: () => this.setState({ termoOpen: !this.state.termoOpen }), copyTermo: () => { if (det) this.copy(['TERMO DE ACORDO ' + det.id].concat(termo).join('\n\n'), 'Termo copiado.'); },
      navGroups: navGroups, meIni: iniciais(me.split(' (')[0]), meNome: me.split(' (')[0], mePapel: chefe ? 'Financeiro (chefe)' : 'Atendimento',
      sair: () => this.toast('No protótipo o "Sair" não faz nada — na versão real encerra a sessão.'),
      rootStyle: 'display:flex;flex-wrap:wrap;min-height:1800px;background:#f6f8fb' + (s.dark ? ';filter:invert(1) hue-rotate(180deg)' : ''),
      toggleDark: () => this.setState({ dark: !this.state.dark }), temaTxt: s.dark ? 'Tema claro' : 'Tema escuro', temaIcon: s.dark ? ICON.sol : ICON.lua,
      clientIni: s.client ? iniciais(s.client.nome) : '', clientAv: s.client && s.blocked[s.client.id] ? avatar('#ffe4e6', '#9f1239', 48) : avatar('#d1fae5', '#065f46', 48),
      isMeu: s.page === 'meu', mesTxt: mesTxt, mesPrev: () => this.setState({ mes: shiftMes(-1), mp: 1 }), mesNext: () => this.setState({ mes: shiftMes(1), mp: 1 }),
      meuKpis: meuKpis, meuAbas: meuAbas, isMeuVisao: s.maba === 'visao', isMeuClientes: s.maba === 'clientes', isMeuAprov: s.maba === 'aprovacoes',
      semanas: semanas, fatias: fatias.map(f => ({ rotulo: f.rotulo, valor: money(f.v), qtd: f.q + (f.q === 1 ? ' acordo' : ' acordos'), dot: 'width:10px;height:10px;border-radius:999px;background:' + f.cor })),
      donutBg: donutBg, donutAria: 'Clientes por situação: ' + fatias.map(f => f.rotulo + ' ' + money(f.v)).join(', '), meuTotalQtd: String(doMes.length),
      meuEventos: meuEv.slice(0, 5).map(e => ({ quando: brh(e.t), acao: e.acao, ref: e.ref, det: e.det })), meuEventosVazio: meuEv.length === 0,
      mq: s.mq, onMq: e => this.setState({ mq: e.target.value, mp: 1 }), mf: s.mf, onMf: e => this.setState({ mf: e.target.value, mp: 1 }),
      meuClientes: cliF.slice((pg - 1) * 8, pg * 8), meuClientesVazio: cliF.length === 0, meuClientesVazioTxt: cliRows.length === 0 ? 'Você ainda não atendeu clientes neste mês.' : 'Nenhum cliente encontrado com esses filtros.',
      mpTxt: 'Página ' + pg + ' de ' + nPag, mpPrev: () => this.setState({ mp: pg - 1 }), mpNext: () => this.setState({ mp: pg + 1 }), mpNoPrev: pg <= 1, mpNoNext: pg >= nPag,
      meuAprov: meuAprov, meuAprovVazio: meuAprov.length === 0,
      hasToast: !!s.toast, toast: s.toast
    };
  }
}
