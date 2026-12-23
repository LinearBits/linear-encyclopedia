export function skillDocument(skill, surface) {
  const { id, name, summary } = skill;
  const aliases = skill.aliases ?? [];
  if (surface === 'palette') {
    return { text: `${name} ${id} ${aliases.join(' ')} ${summary}`.toLowerCase() };
  }
  const terms = skill.cheatSheet ?? [];
  if (surface === 'cards') {
    const fields = [name, summary, skill.lexiconName, ...aliases, skill.category, ...terms.map(c => c.term)];
    return { text: fields.filter(Boolean).join(' ').toLowerCase() };
  }
  if (surface !== 'cli') throw new Error(`Unknown search surface ${surface}`);
  const glossary = terms.map(c => `${c.term} ${c.meaning}`.toLowerCase());
  return {
    id,
    name: name.toLowerCase(),
    aliases: aliases.map(a => a.toLowerCase()),
    summary: summary.toLowerCase(),
    glossary,
    text: [id, name, ...aliases, summary, ...glossary].join(' ').toLowerCase(),
  };
}

export function searchQuery(raw, mode) {
  const input = raw.trim().toLowerCase();
  const words = input ? (mode === 'words' ? input.split(/\s+/) : [input]) : [];
  return {
    text: words.join(' '),
    matches: text => words.every(word => text.includes(word)),
  };
}

export function rankSkills(skills, query) {
  const q = query.text;
  if (!q) return [];
  const ranked = [];
  for (const s of skills) {
    const doc = skillDocument(s, 'cli');
    let score = 0;
    if (doc.id === q || doc.name === q) score += 100;
    else if (doc.id.includes(q) || doc.name.includes(q)) score += 50;
    if (doc.aliases.some(alias => alias.includes(q))) score += 35;
    if (doc.summary.includes(q)) score += 20;
    if (doc.glossary.some(term => term.includes(q))) score += 15;
    if (!score && q.includes(' ') && query.matches(doc.text)) score = 10;
    if (score) ranked.push({ s, score });
  }
  return ranked.sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name));
}
