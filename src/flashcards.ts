import type { TechSkillDef } from './types.js';

export type FlashcardType = 'term' | 'decision' | 'pitfall';

export interface TechFlashcard {
  readonly id: string;
  readonly skillId: string;
  readonly skillName: string;
  readonly categoryId: string;
  readonly cardType: FlashcardType;
  readonly front: string;
  readonly back: string;
  readonly tags: readonly string[];
}

export function synthesizeFlashcards(skills: readonly TechSkillDef[]): readonly TechFlashcard[] {
  const cards: TechFlashcard[] = [];

  for (const skill of skills) {
    const primaryCat = skill.categoryIds[0] ?? 'concept';
    const baseTags = [...new Set([skill.id, primaryCat, skill.kind])];

    // 1. High-signal cheat-sheet terminology cards (up to 3 per skill => ~480 cards)
    for (const [idx, item] of (skill.cheatSheet ?? []).slice(0, 3).entries()) {
      cards.push({
        id: `${skill.id}--term-${idx}`,
        skillId: skill.id,
        skillName: skill.name,
        categoryId: primaryCat,
        cardType: 'term',
        front: `[${skill.name}] What does "${item.term}" mean and why does it matter?`,
        back: item.meaning,
        tags: [...baseTags, 'cheat-sheet'],
      });
    }

    // 2. Architectural decision boundary card (1 per skill => 160 cards)
    const use = skill.whenToUse?.[0] ?? skill.summary;
    const avoid = skill.whenNot?.[0] ?? '';
    cards.push({
      id: `${skill.id}--decision`,
      skillId: skill.id,
      skillName: skill.name,
      categoryId: primaryCat,
      cardType: 'decision',
      front: `When should you choose ${skill.name} vs avoid it in production?`,
      back: `Use when: ${use}${avoid ? `\nAvoid when: ${avoid}` : ''}`,
      tags: [...baseTags, 'decision-boundary'],
    });

    // 3. Top production failure mode & mitigation card (1 per skill => 160 cards)
    const topPitfall = skill.pitfalls?.[0];
    if (topPitfall) {
      cards.push({
        id: `${skill.id}--pitfall-0`,
        skillId: skill.id,
        skillName: skill.name,
        categoryId: primaryCat,
        cardType: 'pitfall',
        front: `[${skill.name} Failure Mode] What causes "${topPitfall.title}" and how do you mitigate it?`,
        back: topPitfall.detail ?? topPitfall.title,
        tags: [...baseTags, 'pitfall'],
      });
    }
  }

  return cards;
}
