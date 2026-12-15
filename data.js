/* Dados do ciclo. Itens: [nome, fonte, caminho no site antigo (vazio = não era do AlfaCon), link]. */
const LS_SRC = {
  PORT: 'PF-ESC · Giancarla Bombonato (Bloco I)', MAT: 'COM · Daniel Lustosa', RL: 'COM · Daniel Lustosa',
  INFO: 'PF-ESC · João Paulo Colet Orso (Bloco II)', PEN: 'DIR · Lucas Fávero (Parte Especial)',
  PP: 'DIR · Norberto Florindo', JE: 'DIR · Filipe Ávila (JECRIM, Lei 9.099)',
  CF: 'PF-ESC · Rogério Dal Piva (Direitos e Garantias)', PCCF: 'PCSP · Direito Constitucional (Adm. Pública)',
  DB: 'DIR · Diogo Bastos (Poder Judiciário)', EST: 'PCSP · Legislação Estadual (com o texto da Lei 10.261/68)',
  IMP: 'DIR · Tiago Vidal (Lei 14.230/21)', CPC: 'GRATIS · Planalto: CPC, lei seca + questões Vunesp',
  LEG: 'GRATIS · tjsp.jus.br (links no Anexo VIII do edital)', ATU: 'Mídia: fatos a partir do 1º semestre de 2026',
  RED: 'COM / PF-ESC Bônus · Danielle Gasparini, Giancarla'
};
const mk = (src, path, names) => names.map(n => [n, LS_SRC[src], path, '']);
const mkc = (src, base, groups) => groups.flatMap(([cat, names]) => names.map(n => [n, LS_SRC[src], base + cat, '']));

const DATA = { subjects: [
 { name: 'Português', color: '#B7410E', abbr: 'PORT', meta: '2027-02-27', items: mk('PORT', 'PF Escrivão › Língua Portuguesa (Giancarla Bombonato)', [
  'Morfologia: substantivo','Morfologia: artigo e interjeição','Morfologia: adjetivo e numeral','Morfologia: pronomes','Morfologia: pronome pessoal e relativo','Morfologia: verbo (classificação, formas nominais, locução)','Morfologia: verbo (tempos e modos)','Morfologia: verbo (vozes)','Morfologia: preposição','Morfologia: conjunção','Morfologia: advérbio','Morfologia: palavra QUE','Morfologia: palavra SE',
  'Sintaxe da oração: frase, oração e período','Sintaxe: sujeito','Sintaxe: predicado','Sintaxe: complemento nominal','Sintaxe: complemento verbal','Sintaxe: agente da passiva','Sintaxe: adjunto adnominal e adverbial',
  'Concordância nominal','Concordância verbal (sujeito simples)','Concordância verbal (sujeito composto)','Concordância verbal (verbo ser e outros)',
  'Regência: verbo intransitivo','Regência: verbo transitivo','Regência: verbo de ligação','Regência: predicação oscilante','Regência verbal','Regência nominal',
  'Colocação pronominal: próclise, mesóclise, ênclise','Colocação nas locuções verbais e outros casos',
  'Crase: casos em que ocorre e não ocorre','Crase: facultativa e casos especiais',
  'Pontuação: vírgula','Pontuação: ponto e vírgula e dois-pontos','Pontuação: demais sinais',
  'Semântica: tipos de linguagem','Semântica: polissemia, denotação/conotação, sinônimos e antônimos','Estilística: figuras de palavras e de pensamento',
  'Estudo do texto: interpretação e compreensão','Estudo do texto: tipologia textual','Estudo do texto: gêneros textuais','Estudo do texto: coesão e coerência',
  'Período: orações coordenadas sindéticas','Período: composto por subordinação','Período: orações adverbiais']) },
 { name: 'Matemática', color: '#2E6DA4', abbr: 'MAT', meta: '2027-02-27', items: mkc('MAT', 'Matérias comuns › Matemática (Daniel Lustosa) › ', [
  ['1º Encontro › Conjuntos numéricos', ['Naturais e inteiros: operações','Múltiplos, divisores e divisibilidade','Primos, fatoração, MMC e MDC','Racionais: operações e decimais','Dízimas periódicas']],
  ['2º Encontro › Sistema legal de medidas', ['Medidas: comprimento, massa, volume','Medidas: ângulos e tempo','Sistema monetário']],
  ['2º Encontro › Proporcionalidade', ['Grandezas, razão e proporção']],
  ['3º Encontro › Proporcionalidade', ['Divisão proporcional','Regra de três (simples e composta)','Porcentagem: acréscimos e descontos','Porcentagem: lucro e prejuízo']],
  ['3º Encontro › Equações', ['Equação do 1º grau']],
  ['4º Encontro › Equações', ['Sistema de equações com 2 variáveis','Equação do 2º grau']],
  ['12º Encontro › Matemática financeira', ['Juros simples']],
  ['13º Encontro › Estatística', ['Estatística: tabelas e gráficos','Estatística: medidas de tendência central (médias)']],
  ['8º Encontro › Geometria plana', ['Geometria plana: ângulos','Geometria plana: triângulos (perímetro e área)']],
  ['9º Encontro › Geometria plana', ['Geometria plana: Pitágoras','Geometria plana: quadriláteros','Geometria plana: circunferência e círculo']],
  ['10º Encontro › Geometria plana', ['Geometria plana: polígonos']],
  ['10º Encontro › Geometria espacial', ['Geometria espacial: prismas','Geometria espacial: cilindros']]]) },
 { name: 'Raciocínio Lógico', color: '#6B4C9A', abbr: 'RL', meta: '2027-02-27', items: mk('RL', 'Matérias comuns › Raciocínio Lógico (Daniel Lustosa)', [
  'Proposição: conceitos e negação','Proposição: tipos e conectivos','Proposição: tabela verdade','Proposição: equivalências e negações de compostas','Proposição: quantificadores',
  'Argumento: conceitos, tipos e classificação','Argumento: validação por diagramas lógicos','Argumento: premissas verdadeiras','Argumento: conclusão falsa','Argumento: raciocínio crítico',
  'Teoria dos conjuntos: conceitos','Teoria dos conjuntos: operações',
  'Psicotécnico: associações lógicas','Psicotécnico: correlacionamentos e casa de pombos','Psicotécnico: sequências lógicas','Psicotécnico: verdades e mentiras','Psicotécnico: jogos e calendários',
  'Sequências numéricas: leis de formação','Sequências numéricas: PA e PG']) },
 { name: 'Informática', color: '#0E7C86', abbr: 'INFO', meta: '2027-02-27', items: mk('INFO', 'PF Escrivão › Informática (João Paulo Colet Orso)', [
  'Windows 11: interface (área de trabalho)','Windows 11: aplicativos I','Windows 11: aplicativos II','Windows 11: painel/central de configurações','Windows 11: explorador de arquivos I','Windows 11: explorador II e operação com arquivos','Windows 11: ferramentas do Windows',
  'Word 365: tela, janela, menu arquivo, formatos','Word: aba página inicial (fonte)','Word: parágrafo, estilos, edição','Word: inserir e layout','Word: design, referências, correspondências, revisão, exibir',
  'Excel 365: estrutura, cálculos, operadores aritméticos','Excel: operadores de texto, referência, comparação','Excel: endereçamento relativo, misto, absoluto','Excel: funções SOMA, CONT.NÚM, CONT.SE, SOMASE','Excel: funções MÉDIA, MEDIANA, MOD, MÁXIMO, MÍNIMO, MAIOR, MENOR, AGORA, HOJE','Excel: formatação, alça de preenchimento','Excel: gráficos e ferramentas',
  'Ferramentas de reunião: Microsoft Teams',
  'Redes: correio eletrônico (webmail, campos)','Redes: navegação web e dados de navegação','Redes: links, URL, domínio, endereço de e-mail','Redes: motores de busca e comandos de busca','Redes: cloud storage e computação em nuvem (OneDrive)']) },
 { name: 'Penal', color: '#D9731A', abbr: 'PEN', meta: '2027-02-27', items: mk('PEN', 'Direito comuns › Direito Penal Parte Especial (Lucas Fávero)', [
  'Fé pública: falsificação de papéis públicos e petrechos (293)','Fé pública: selo ou sinal público (296)','Fé pública: documento público e particular (297-298)','Fé pública: falsidade ideológica (299)','Fé pública: outras falsidades (300-303)','Fé pública: uso de documento falso (304)','Fé pública: supressão de documento (305)','Fé pública: falsa identidade (307-308)','Fé pública: fraudes em certames (311-A)',
  'Adm. pública: considerações gerais (327)','Adm. pública: peculato 1','Adm. pública: peculato 2','Adm. pública: extravio e emprego irregular de verbas (314-315)','Adm. pública: concussão e excesso de exação (316)','Adm. pública: corrupção passiva (317)','Adm. pública: prevaricação (319) e facilitação de contrabando (318)','Adm. pública: condescendência e advocacia administrativa (320-321)','Adm. pública: violência arbitrária, abandono de função, exercício funcional, violação de sigilo (322-325)','Adm. pública: usurpação de função e resistência (328-329)','Adm. pública: desobediência e desacato (330-331)','Adm. pública: tráfico de influência e corrupção ativa (332-333)','Adm. pública: inutilização de edital, subtração de livro (336-337)',
  'Adm. justiça: reingresso de estrangeiro e denunciação caluniosa (339)','Adm. justiça: comunicação falsa de crime e autoacusação falsa (340-341)','Adm. justiça: falso testemunho (342-343)','Adm. justiça: coação no curso do processo, exercício arbitrário, fraude processual (344-347)','Adm. justiça: exploração de prestígio (357)','Adm. justiça: desobediência a decisão judicial (359)']) },
 { name: 'Processo Penal', color: '#B5470B', abbr: 'PP', meta: '2027-02-27', items: [].concat(mkc('PP', 'Direito comuns › Direito Processual Penal (Norberto Florindo) › ', [
  ['6º Encontro › Sujeitos processuais', ['Sujeitos: juiz e MP (251-258)','Sujeitos: acusado e defensor (261-267)','Sujeitos: assistentes e auxiliares da justiça (274)']],
  ['9º Encontro › Citações e intimações', ['Citações e intimações (notificação, intimação e citação) (CPP 351-372)']],
  ['10º Encontro › Procedimentos', ['Procedimento comum e sumário (394-405, 531-538)','Procedimento sumaríssimo (Lei 9.099, arts. 60-83)']],
  ['10º Encontro › Tribunal do júri', ['Júri: disposições gerais','Júri: 1ª fase']],
  ['11º Encontro › Tribunal do júri', ['Júri: 2ª fase (preliminares)','Júri: 2ª fase (instrução e julgamento)']],
  ['9º Encontro › Recursos', ['Recursos: teoria geral','Recursos: RESE','Recursos: apelação e embargos','Recursos: carta testemunhável, RE e revisão criminal']],
  ['8º Encontro › Habeas corpus', ['Habeas corpus (647-667): conceito e procedimento']],
  ['10º Encontro › Habeas corpus', ['Habeas corpus: ação de impugnação autônoma']]]),
  mk('JE', 'Direito comuns › Legislação Especial (Filipe Ávila) › Lei 9.099/95 (JECRIM)', ['JECRIM Lei 9.099: arts. 60-83 (Filipe Ávila)','JECRIM Lei 9.099: arts. 88-89 (representação e suspensão condicional)'])) },
 { name: 'Constitucional', color: '#5B8C2A', abbr: 'CF', meta: '2027-02-27', items: [].concat(mk('CF', 'PF Escrivão › Direito Constitucional (Rogério Dal Piva) › Direitos e garantias fundamentais', [
  'Aplicabilidade das normas constitucionais','Características dos direitos fundamentais','Direito à vida','Igualdade','Legalidade e vedação à tortura','Liberdade de manifestação e direito de resposta','Liberdade religiosa e escusa de consciência','Censura, intimidade e vida privada','Inviolabilidade domiciliar e sigilo das comunicações','Liberdade de ofício, informação e locomoção','Reunião e associação','Propriedade, requisição e pequena propriedade','Propriedade, herança, consumidor e petição','Inafastabilidade e segurança jurídica','Juiz natural e júri','Legalidade penal e irretroatividade','Discriminação e intranscendência da pena','Individualização da pena, penas proibidas, presos','Extradição, devido processo, contraditório e ampla defesa','Provas ilícitas, inocência, identificação criminal','Ação penal privada, publicidade, liberdade','Direitos no ato da prisão e silêncio','Relaxamento, liberdade provisória, prisão civil','Assistência jurídica, erro judiciário, gratuidade, duração razoável','Habeas corpus','Habeas data e mandado de segurança','Mandado de injunção e ação popular','Direitos sociais (introdução)','Direitos sociais I','Direitos sociais II','Trabalhadores urbanos e rurais I','Trabalhadores urbanos e rurais II','Trabalhadores urbanos e rurais III','Direito coletivo dos trabalhadores I','Direito coletivo dos trabalhadores II','Direito coletivo dos trabalhadores III','Nacionalidade I','Nacionalidade II','Nacionalidade III','Nacionalidade IV']),
  mk('PCCF', 'PC SP Escrivão › Direito Constitucional › Administração pública', ['Administração Pública II (PCSP)','Administração Pública III (PCSP)','Adm. Pública IV e servidores públicos (PCSP)','Servidores públicos II (PCSP)','Servidores públicos III (PCSP)']),
  mk('DB', 'Direito comuns › Direito Constitucional (Diogo Bastos) › 9º Encontro › Poder judiciário', ['Art. 92: Poder Judiciário, disposições gerais (Diogo Bastos)'])) },
 { name: 'Estatuto SP e Improbidade', color: '#3F7D45', abbr: 'EST', meta: '2027-03-06', items: [].concat(
  mk('EST', 'PC SP Escrivão › Legislação Estadual › Estatuto dos Funcionários Públicos Civis de SP (Lei 10.261/68)', ['Estatuto SP (Lei 10.261/68) parte 1','Estatuto SP parte 2','Estatuto SP parte 3','Estatuto SP parte 4','Estatuto SP parte 5']),
  mkc('IMP', 'Direito comuns › Direito Administrativo (Tiago Vidal) › ', [
   ['13º Encontro › Lei 14.230/2021 - Improbidade administrativa', ['Improbidade (Lei 14.230/21): disposições gerais']],
   ['14º Encontro › Lei 14.230/2021 - Improbidade administrativa', ['Improbidade: atos de improbidade em espécie','Improbidade: declaração de bens e procedimento administrativo','Improbidade: procedimento judicial','Improbidade: disposições penais e prescrição']]])) },
 { name: 'CPC e Juizados', color: '#1E6F8E', abbr: 'CPC', meta: '2027-03-06', items: [].concat(mk('CPC', '', [
  'CPC 144-148: impedimento e suspeição','CPC 149-155: auxiliares da justiça','CPC 188-199: atos processuais (forma)','CPC 200-211: atos processuais (tempo e lugar)','CPC 212-232: prazos','CPC 233-247: comunicação dos atos, citação','CPC 248-259: citação (cont.)','CPC 260-275: cartas e intimações','CPC 294-299: tutela provisória (gerais)','CPC 300-310: tutela de urgência','CPC 311: tutela de evidência','CPC 318-331: procedimento comum e petição inicial','CPC 332-346: improcedência liminar, audiência, contestação','CPC 347-368: providências preliminares, saneamento, audiência','CPC 369-404: provas (gerais, ata notarial, depoimento, confissão, exibição)','CPC 405-441: prova documental','CPC 442-463: prova testemunhal','CPC 464-484: perícia e inspeção judicial','CPC 485-508: sentença e coisa julgada','CPC 509-512: liquidação','CPC 513-538: cumprimento de sentença','CPC 994-1008: recursos (teoria geral)','CPC 1009-1020: apelação e agravo de instrumento','CPC 1021-1026: agravo interno e embargos de declaração']),
  [['Lei 9.099/95 arts. 3º-19 (cível)', 'DIR · Heder Renan (Lei 9.099) + lei seca', 'Direito comuns › Legislação Especial (Heder Renan) › 5º Encontro › Lei 9099/95 (juizados cíveis e criminais)', '']],
  mk('CPC', '', ['Lei 12.153/09 (Juizados da Fazenda)'])) },
 { name: 'Legislação interna TJSP', color: '#7A6F3A', abbr: 'LEG', meta: '2027-03-06', items: mk('LEG', '', [
  'Resolução TJSP 850/2021 (teletrabalho)','Resolução TJSP 963/2025 (eproc)','LC 1.111/2010 (plano de cargos) I','LC 1.111/2010 II','LC 1.111/2010 III','Regimento Interno I','Regimento Interno II','Regimento Interno III','Normas da Corregedoria: Tomo I, Cap. II, Seç. I (subseç. I-II)','NSCGJ: Tomo I, Cap. III, Seç. I, II, V-VII, VIII (subseç. I-III)','NSCGJ: Tomo I, Cap. III, Seç. IX a XIX','NSCGJ: Tomo I, Cap. XI, Seç. I a VII']) },
 { name: 'Atualidades', color: '#5F6B7A', abbr: 'ATU', meta: '2027-03-12', items: [].concat(
  mk('ATU', '', ['Fatos políticos de 2026','Fatos econômicos de 2026','Fatos sociais e culturais de 2026','Fatos internacionais de 2026']),
  [['Lei 13.146/15 arts. 1º-13', 'PCSP · Legislação Especial (Lei 13.146)', 'PC SP Escrivão › Legislação Especial › Lei 13.146/2015 - Estatuto da Pessoa com Deficiência', ''],
   ['Lei 13.146/15 arts. 34-38', 'PCSP · Legislação Especial (Lei 13.146)', 'PC SP Escrivão › Legislação Especial › Lei 13.146/2015 - Estatuto da Pessoa com Deficiência', '']],
  mk('ATU', '', [1, 2, 3, 4, 5, 6].map(n => 'Atualização de notícias de 2026-2027, rodada ' + n))) },
 { name: 'Redação', color: '#A3562B', abbr: 'RED', meta: '2027-03-12', items: mk('RED', '', [
  'Redação 1: estrutura dissertativo-argumentativa','Redação 2: coesão e argumentação','Redação 3: textos de apoio','Redação 4: simulado de redação cronometrado']
  .concat([5, 6, 7, 8, 9, 10, 11, 12].map(n => 'Redação ' + n + ': tema livre, cronometrado, com texto de apoio'))) }
],
cycle: ['Português','Penal','Matemática','Constitucional','CPC e Juizados','Informática','Português','Processo Penal','Raciocínio Lógico','Constitucional','Questões Vunesp','Português','Penal','Estatuto SP e Improbidade','CPC e Juizados','Matemática','Constitucional','Legislação interna TJSP','CPC e Juizados','Atualidades','Redação','Questões Vunesp'],
como: {'Português':'Próximo item da fila: aula + exercícios da aula.','Penal':'Próximo item da fila: aula + exercícios; confira os artigos no Código Penal.','Matemática':'Próximo item da fila: aula + resolver as questões da aula à mão.','Constitucional':'Próximo item da fila: aula + exercícios; releia o artigo da CF.','CPC e Juizados':'Leitura da lei seca dos artigos do item (Planalto) + 5 a 10 questões Vunesp sobre o tema.','Informática':'Próximo item da fila: aula + praticar no próprio Windows/Word/Excel.','Processo Penal':'Próximo item da fila: aula + exercícios; confira os artigos no CPP.','Raciocínio Lógico':'Próximo item da fila: aula + exercícios.','Questões Vunesp':'Só questões (AlfaCon > Questões por Banca > VUNESP ou provas antigas), da matéria com pior % de acerto. Anote os erros.','Estatuto SP e Improbidade':'Aula do item + leitura dos artigos do edital (Lei 10.261/68 arts. 1-86, 171-175, 239-323; Lei 8.429/92).','Legislação interna TJSP':'Leitura do item no site do TJSP + grifar o que muda a rotina do escrevente.','Atualidades':'Fila de fatos de 2026 + Lei 13.146/15 (arts. 1-13, 34-38); depois, rodadas de atualização.','Redação':'Escrever 1 texto dissertativo-argumentativo cronometrado; comparar com o modelo.'},
qv: { color: '#C9962B', abbr: 'QST' } };

/* AlfaCon novo (dez/2026): nome exato da aula + link novo. Itens sem mapeamento ficam sem link. */
const AC_CURSO = '37d882a9-5670-44a7-8e1f-c211420e9c09';
const RV = 'Revisão semanal';
DATA.cycle.splice(17, 0, RV); DATA.cycle.splice(6, 0, RV);
DATA.como[RV] = 'Sem aula nova: releia o caderno de erros da semana, refaça as questões que errou e revise os itens marcados em "Revisar". Se sobrar tempo, resolva questões da matéria com pior acerto.';
const AC_PRE = {'Penal': 'PF Escrivão › Direito Penal › ', 'Raciocínio Lógico': 'PC SP Escrivão › Raciocínio Lógico-Matemático › ', 'Estatuto SP e Improbidade': 'PC SP Escrivão › Legislação Estadual › ', 'Informática': 'PF Escrivão › Informática › ', 'Português': 'PF Escrivão › Língua Portuguesa › ', 'Constitucional': 'PF Escrivão › Direito Constitucional › '};
const G = (title, list) => list.map(([p, id]) => [title + p, id]);
const AC_NEW = {
 'Penal': [].concat(
  G('CRIMES CONTRA A FÉ PÚBLICA · parte ', [[2,'76d306f2-c1d8-469b-b2a9-f58074a25560'],[4,'81d02601-08b0-4005-9291-2a50066dbc1b'],[5,'be142ba5-ef2c-41cc-8d9b-671989cf4da6'],[6,'7952e925-320f-4457-807b-6797813d97f0'],[7,'aae301b8-6710-4278-a897-3447a48bc46c'],[8,'b8fb3f96-6eda-4ba6-a4df-fe8601f99ab8'],[9,'1441c3c8-a595-4098-b3a9-8bd4998403a3'],[10,'952434c7-8b61-436c-8779-7c730b4ea34d'],[13,'eaca13eb-2b3b-44a1-8be5-d1c339555010']]),
  G('CRIMES CONTRA A ADMINISTRAÇÃO PÚBLICA · parte ', [[1,'32e74cb4-b403-4951-bbaa-127efbeda040'],[2,'aa226947-2080-4373-a1f7-9d577b20ddca'],[3,'c418dc04-00cf-4300-93de-5f30cdee75b4'],[4,'e939a4e8-8a9e-4159-a52e-f2d3e0371dfb'],[5,'2e4e150d-4ed6-4b6d-a0cf-923bf1857523'],[6,'3b9ff2d4-3ce3-40c2-922a-c77aaaf5f416'],[7,'baeaf1d9-0f41-4e66-a687-5a7dc5713c3a'],[8,'ef0a0958-90cc-4c2c-bfc6-5f537b05f7a7'],[9,'0c243e98-4c56-4c79-8ca4-30e61fca8efa'],[10,'c70eb01d-8909-40bb-8119-d92015968011'],[11,'746fd763-1e3f-4765-9c39-ce42e74f20ea'],[12,'0a4e9d8c-b8bf-465d-b2cf-caa15d8f2a89'],[15,'ea769ef2-42c7-4b2f-a369-d95e9ff1210a'],[20,'2ffa76f5-a8da-48dc-ae5a-d9c32acc3a0c'],[21,'73e68276-aa8a-488f-b4f0-1ada4ea42577'],[22,'e4121065-6d68-43b7-9f75-14d492baaf99'],[23,'eb05c6dd-5f0f-41be-80d9-af59f84a33d1'],[28,'3fb6b10d-db42-4553-9708-ec7e0613ef59'],[29,'6bd46217-bec7-4bbe-84fc-beefc93b5dc1']])),
 'Raciocínio Lógico': [
  ['PROPOSIÇÃO 1','cc553da3-27b8-473a-b23b-35542765b115'],['PROPOSIÇÃO 2','654a840d-abec-40b8-99fa-579485f507f2'],['PROPOSIÇÃO 3','d9c878b2-3f97-4fe2-8b69-7cbdee8d31f7'],['PROPOSIÇÃO 4','cd9690d6-b405-44e0-adba-2548fc2799be'],['PROPOSIÇÃO 5','cc1d49b5-da48-43d6-b9a5-9ef2fb20f0fa'],
  ['ARGUMENTO 1','077ef9a6-e04f-4de5-b5c2-82326c22f818'],['ARGUMENTO 2','79c151e9-74eb-45a0-9138-cf51547f933e'],['ARGUMENTO 3','6bfb3ba4-f2dd-4b12-8090-814287088330'],['ARGUMENTO 4','e8371fc5-3a05-407f-ab2f-22bb3de1ea55'],['ARGUMENTO 5','ff00504c-e8f4-4f7c-8dc3-c73bfe45e4ef'],
  ['TEORIA DOS CONJUNTOS 1','94a99d51-e4b9-4ad1-a52b-ebf86da6c239'],['TEORIA DOS CONJUNTOS 2','1d11c8c5-3ea9-48f7-9bb8-08b3f085c8b2'],
  ['PSICOTÉCNICO 1','6381a52c-d9a9-4313-bc32-eada58ee76aa'],['PSICOTÉCNICO 2','4f037289-0a81-4c79-b3de-960a9cb86cca'],['PSICOTÉCNICO 3','17cc2021-cb5b-4480-9906-db9537d7e03d'],['PSICOTÉCNICO 4','4f6ad362-23ea-47c1-94da-8c36ec6ff131'],['PSICOTÉCNICO 5','bce989dd-1d64-47e7-a423-c1121cebea79'],
  ['SEQUÊNCIAS NUMÉRICAS 1','dddb67ba-2e72-4fc9-a26a-19d80c9e3d45'],['SEQUÊNCIAS NUMÉRICAS 2','9c92c04e-b4e2-4685-bd4f-725b46be17f2']],
 'Estatuto SP e Improbidade': G('Estatuto dos Funcionários Públicos Civis do Estado de São Paulo · aula ', [['1 de 5','e9cb3114-d28f-42f5-bcaf-25133ecf6a13'],['2 de 5','94c99cbe-f416-48b8-a933-8e08f72e596c'],['3 de 5','a1def72b-c068-454f-b4c2-30b140b05ca5'],['4 de 5','d38504db-e573-49e1-96f4-ed74cf2cb606'],['5 de 5','c237010a-39f4-4cc1-a0a1-2b27ef39fc1e']]),
 'Constitucional': G('DIREITOS E GARANTIAS FUNDAMENTAIS · parte ', [[1,'4fa84a18-918b-4363-83da-33d354633345'],[2,'7e6618ad-d5b4-4856-874c-472126ed77f2'],[5,'7f84be31-a833-4345-a9be-3666bd30f193'],[6,'8c9cde6f-56b0-43c2-b6ee-cb276a95f12b'],[7,'03872dec-b523-4f25-a630-091aecab839a'],[8,'25e3a07d-aa2c-4fab-ac91-f0f72e49bc97'],[9,'fac8c25f-933d-43c9-a6bd-41f2c2b1c9dc'],[10,'4ead61c1-b448-4ee2-9c41-ec8e2e3aca86'],[11,'201961cd-ac6d-425c-946a-3baf1eeb9f9e'],[12,'36d809f5-ebaa-4c04-aaa0-1acad77c2a0b'],[13,'f1b4974b-f57f-4fcd-8059-17d8930c60cd'],[14,'a1980fa4-3d53-4bf2-b1b4-81319eef55af'],[15,'97d3207a-bb76-470f-8ec8-11869d65d17d'],[16,'010399f6-8520-42c4-9e98-2e0e0da87996'],[17,'1f06e3dc-149c-4f5d-8e24-888d553109f9'],[18,'28528e60-5efb-42cb-8fdc-44163bbf4524'],[19,'b17f4710-81d0-4507-be53-aa5ec7f2f0a5'],[20,'79a14394-2091-4fa5-ba64-8a8c265ded51'],[21,'cea398f1-650d-4f03-9d01-cf460e576661'],[22,'84778a98-c342-4126-97bd-edfe210acd6b'],[23,'7e0bb1d4-a76a-43cc-bdf4-712d028768c2'],[24,'9b599ca3-a3ec-4a84-aafa-dccccbbddc77'],[25,'f57104e1-6e5a-4a58-95c3-e459348d9531'],[26,'bd24b03f-2ab6-450e-b9c3-00e892c40a71'],[27,'c11354ef-bed3-4a1d-8d9c-45c850fb1872'],[28,'590f5279-6c96-42dd-970d-c9dca220ae53'],[29,'a544dbae-f9af-4c28-baf7-25220bb2b161'],[30,'4cee9eed-9f7a-419c-9916-d3d956329967'],[31,'1ddf1533-c339-4776-aa3c-42989d0b2a17'],[32,'fe4ebc71-0a9e-4395-9464-edaefb468c37'],[34,'c4f7d767-c8d9-46a2-a954-a1dada320e8f'],[35,'9bcc5c5b-6826-4917-b053-4cd7943e3cbf'],[36,'af3b12aa-6c02-40a5-832a-b5f7780c776c'],[37,'ef07ee6a-7671-496f-a269-e46e9ea98166'],[38,'0f389871-6a4a-4c6a-a520-361d781e77f6'],[39,'73f140fb-5c8a-40c1-90a3-abfb35ddede9'],[40,'2f731f96-1f53-46b6-b8cd-bae4773c08ba'],[41,'eee4042b-ae1d-4d61-af24-db6f4d9c7f0a'],[42,'757d0507-1d25-4325-84e1-3746c667b543'],[43,'31afc45c-22bd-427c-ae4d-4a287382abc0']]),
 'Português': [].concat(
  G('MORFOLOGIA · parte ', [[2,'ce13339a-ac5d-4986-8d1f-b863659d8ab4'],[3,'7fd6fc4a-8610-4568-a81a-87170f07bd69'],[4,'add516da-8396-43a9-8159-142c0a6f46e9'],[5,'457c5185-d385-45de-95e8-0bcffa9c8749'],[6,'d9243594-42ec-4b12-abb5-2a0f85ca5fd1'],[7,'6c2bced3-4d7c-45e7-b83e-523fe1665a90'],[8,'d9a9c90f-3604-4aca-9bfe-5cb74f5aff40'],[9,'d0b9ede8-36ad-47f3-b055-db0e89460ea2'],[10,'28676a56-d2ba-4a79-8ee6-2a176d8c0e56'],[11,'dbe40e9b-3d50-4dae-8fec-275c44188680'],[12,'afb967ff-592e-408c-9e08-c5629be54345'],[13,'79abe2de-5423-448b-88be-b588bc40c779'],[14,'bffc3862-f1ba-4f84-8a26-5c41d275e08e']]),
  G('SINTAXE DA ORAÇÃO · parte', [[' 1','33e74cbf-aa27-4b5e-9f6c-6e8aef72e05e'],[' 2','a27e19a0-2216-4b45-bfde-ed5a6a686477'],[' 3','db380512-4244-4501-89da-f91a132c2947'],['s 4 e 5','793455b3-c4f0-46a9-920b-175fc67a5cd1'],['s 4 e 5','793455b3-c4f0-46a9-920b-175fc67a5cd1'],[' 6','939531f9-03fa-4490-b091-6e5dc2aab4c7'],['s 7 e 8','fa10f72a-3512-4502-81bd-dd7d8b90ce73']]),
  G('CONCORDÂNCIA · parte ', [[1,'c623aee8-b016-4e58-978e-82cc8cf5f68d'],[2,'345ddc10-0521-4277-928b-bb3cac88f769'],[3,'7839b234-467b-4540-98d6-96e035033ffe'],[4,'93d9d332-b8ef-4155-ad86-95cc5f7b53ef']]),
  G('REGÊNCIA · parte ', [[1,'e32430a1-f03d-4617-bd75-99952aeb05ef'],[2,'b1177f48-94c1-45b0-991e-d6175fd8929c'],[3,'b8e69efc-01e7-4d06-87ba-bdbbb187a31e'],[4,'463bdbaf-72a1-4036-acc9-16ec93062e77'],[5,'c012fbb6-e72d-4bc3-a602-3fd6d7ed48ca'],[6,'92a8ecb7-09db-45bc-9ceb-32f53b8be83b']]),
  G('COLOCAÇÃO PRONOMINAL · parte ', [[1,'f832bd35-72a2-4b90-a97f-2484ee1c342c'],[2,'149a4adf-a8be-492c-a7e4-43137baa048b']]),
  G('EMPREGO DE CRASE · parte ', [[1,'6bcc730c-6b62-4b47-b174-173ca72e159f'],[2,'df993734-c21e-46e2-bcd4-e748e9e181b0']]),
  G('PONTUAÇÃO · parte ', [[1,'bf5af396-deee-460f-ab00-1e6bdab1c276'],[2,'53a779a4-52a4-4ae6-8f7d-6cca1506126c'],[3,'30b74cff-0975-422b-84b4-4ef26b954335']]),
  G('SEMÂNTICA · parte ', [[1,'fb7a4479-a668-43a5-8335-f66e1fe13a3d'],[2,'ece4de73-d94b-412a-b8c2-492b075e08aa']]),
  [['ESTILÍSTICA · partes 1 a 3','49c37bb9-8b7e-424f-bd9a-98f84dd8fa05']],
  G('ESTUDO DO TEXTO · parte ', [[1,'4443c60d-5f90-4ece-a336-853a3fa64405'],[2,'643b4fb7-998a-4f54-9266-21654d588858'],[3,'26b26ea2-9e13-4219-a9e4-d28ff0efc861'],[4,'520f9930-4543-4eb4-a820-16d7dc9c1577']]),
  G('SINTAXE DO PERÍODO · parte ', [[2,'14c5f487-f571-4200-a49c-4af3ba465ab6'],[3,'ee93d97b-7edd-48c9-bfc8-78bc86d5a2d0'],[6,'44057caf-6926-4dec-826c-b44606702118']]))
};
/* Informática: Windows (7 aulas) e Excel (7) e Redes (5) apontam para um mesmo conjunto de partes. */
AC_NEW['Informática'] = (() => {
  const W = ['WINDOWS 11 · partes 1 a 10 (veja o tema)', '18821fe0-ef1b-45fc-a849-860845f92957'], X = ['MICROSOFT 365 - EXCEL · partes 1 a 8 (veja o tema)', '4a5ed491-e12e-4b8e-be00-0802b04f4040'], R = ['REDES · partes 1 a 26 (veja o tema)', '3913a8cd-df4b-450e-a181-7195e9d2fee4'];
  const WD = ['95e35f3d-0b39-4675-9fa7-1de6a2459b69', '7273eee2-ed30-4863-a3dd-9ab630332239', '6d8a0a02-7eb2-4328-a9b8-9d9f9e6fe8a4', '8f4558d5-4edc-485f-8878-17894f1f8429', '3b280acc-a9ca-434a-878f-a2306493a033'];
  const o = [];
  for (let k = 0; k < 7; k++) o.push(W);
  WD.forEach((id, k) => o.push(['MICROSOFT 365 - WORD · parte ' + (k + 1), id]));
  for (let k = 0; k < 7; k++) o.push(X);
  o.push(['FERRAMENTAS DE REUNIÃO', 'cb2c8fa8-d9d7-4688-93ba-a609ebf0e6c2']);
  for (let k = 0; k < 5; k++) o.push(R);
  return o;
})();
['Raciocínio Lógico', 'Estatuto SP e Improbidade'].forEach(n => AC_NEW[n].forEach(e => { e[2] = '9fc6b939-e18c-4c56-9102-f08475954a50'; }));
DATA.subjects.forEach(s => {
  const m = AC_NEW[s.name] || [];
  s.items.forEach((it, i) => {
    const e = m[i];
    if (e) { it[2] = (AC_PRE[s.name] || '') + e[0]; it[3] = 'https://aluno.alfaconcursos.com.br/aulas/' + e[1] + '?curso=' + (e[2] || AC_CURSO); }
    else if (it[2]) it[2] += ' (nome do site antigo)';
  });
});
