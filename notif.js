/* Duas notificações: 1) o que estudar (dias + bloco da vez); 2) próximo horário da rotina. */
function partes(s, n) {
  const d0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12), left = Math.round((new Date(s.prova + 'T12:00:00') - d0(n)) / 864e5), mins = n.getHours() * 60 + n.getMinutes(), dow = n.getDay();
  const estudo = { title: 'Estudar hoje' + (left > 0 ? ' · faltam ' + left + ' dias' : ''), body: s.block, tag: 'ciclo-estudo' };
  const dia = (s.agenda || [])[dow];
  let rotina;
  if (!dia) rotina = { title: 'Rotina de hoje', body: s.rot[dow], tag: 'ciclo-agenda' };
  else {
    const nx = dia.find(r => { const p = r[0].split(':').map(Number); return p[0] * 60 + p[1] >= mins; });
    rotina = nx ? { title: 'Próximo horário · ' + nx[0], body: nx[1], tag: 'ciclo-agenda' } : { title: 'Rotina de hoje', body: 'Sem mais compromissos para hoje.', tag: 'ciclo-agenda' };
  }
  return [rotina, estudo];
}
