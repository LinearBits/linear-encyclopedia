export function formatAnkiDeck(cards) {
  const field = (text) => String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\t', '  ')
    .replace(/\r\n?|\n/g, '<br>');

  const header = ['#separator:tab', '#html:true', '#deck:LinearBits Tech Encyclopedia', '#tags column:3'];
  const rows = cards.map(card => [
    field(card.front),
    field(card.back),
    field((card.tags ?? []).join(' ')),
  ].join('\t'));
  return [...header, ...rows].join('\n') + '\n';
}
