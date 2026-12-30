import { create, insertMultiple, search } from '@orama/orama';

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

export function searchQuery(raw) {
  const words = raw.toLowerCase().split(/\s+/).filter(Boolean);
  return {
    text: words.join(' '),
    matches: text => words.every(word => text.includes(word)),
  };
}

export function createSkillSearchIndex(skills) {
  const db = create({
    schema: {
      id: 'string',
      name: 'string',
      aliases: 'string[]',
      summary: 'string',
      glossary: 'string',
      text: 'string',
    },
  });
  const docs = skills.map((s) => {
    const doc = skillDocument(s, 'cli');
    return {
      id: doc.id,
      name: doc.name,
      aliases: doc.aliases,
      summary: doc.summary,
      glossary: doc.glossary.join(' '),
      text: doc.text,
    };
  });
  insertMultiple(db, docs);
  return db;
}

export function oramaSearchSkills(skills, rawQuery, { tolerance = 1, limit = 24 } = {}) {
  const q = String(rawQuery ?? '').trim().toLowerCase();
  if (!q) return [];
  const byId = new Map(skills.map((s) => [s.id, s]));
  const db = createSkillSearchIndex(skills);
  const res = search(db, {
    term: q,
    tolerance,
    limit,
    boost: {
      id: 5,
      name: 5,
      aliases: 3,
      summary: 2,
      glossary: 1.5,
      text: 1,
    },
  });
  return res.hits
    .map((hit) => {
      const s = byId.get(hit.id);
      if (!s) return null;
      return { s, score: Math.max(1, Math.min(9, hit.score)) };
    })
    .filter(Boolean);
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
  if (ranked.length) {
    return ranked.sort((a, b) => b.score - a.score || a.s.name.localeCompare(b.s.name));
  }
  if (q.length >= 4) {
    const tolerance = q.length >= 7 ? 2 : 1;
    return oramaSearchSkills(skills, q, { tolerance, limit: skills.length });
  }
  return [];
}
