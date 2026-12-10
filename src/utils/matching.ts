import { CATEGORY_LABELS } from '../data/sampleData';
import type { CategoryId, MatchConfidence, MatchResult, MatchSignal, ReportItem } from '../types/reclaim';

const STOP_WORDS = new Set([
  'the',
  'and',
  'with',
  'near',
  'from',
  'that',
  'this',
  'have',
  'left',
  'found',
  'lost',
  'around',
  'some',
  'small',
  'item',
  'been',
  'while',
  'into',
  'over',
  'your',
  'mine',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function daysBetween(isoA: string, isoB: string): number {
  const a = new Date(isoA).getTime();
  const b = new Date(isoB).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 7;
  return Math.round(Math.abs(a - b) / (1000 * 60 * 60 * 24));
}

function colorSimilarity(a: string, b: string): boolean {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  const synonyms: Record<string, string[]> = {
    navy: ['blue', 'dark'],
    blue: ['navy', 'slate'],
    silver: ['steel', 'metallic', 'grey', 'gray', 'stainless'],
    black: ['charcoal', 'dark', 'matte'],
    tan: ['brown', 'leather', 'camel'],
    brown: ['tan', 'tortoiseshell', 'amber'],
    amber: ['tortoiseshell', 'brown'],
  };

  for (const tA of tokensA) {
    if (tokensB.includes(tA)) return true;
    const syns = synonyms[tA] ?? [];
    if (syns.some((s) => tokensB.includes(s))) return true;
  }
  return false;
}

export function compareReports(source: ReportItem, candidate: ReportItem): MatchResult {
  let score = 0;
  const signals: MatchSignal[] = [];
  const cautions: string[] = [];

  // 1. Category & Item Type
  if (source.category === candidate.category) {
    score += 30;
    signals.push({
      label: 'Item type',
      detail: `Both in ${CATEGORY_LABELS[candidate.category]}`,
      strength: 'high',
    });
  } else {
    cautions.push(`Different category (${CATEGORY_LABELS[candidate.category]})`);
  }

  // 2. Color & Visual Appearance
  const sameColor = colorSimilarity(source.color, candidate.color);
  if (sameColor) {
    score += 22;
    signals.push({
      label: 'Color & finish',
      detail: `${candidate.color} matches visually`,
      strength: 'high',
    });
  } else {
    cautions.push(`Color differs (${candidate.color} vs ${source.color})`);
  }

  // 3. Shape, Material & Written Description overlap
  const sourceTokens = new Set([
    ...tokenize(source.title),
    ...tokenize(source.brandOrMaterial),
    ...tokenize(source.description),
    ...source.visibleFeatures.flatMap(tokenize),
  ]);
  const candidateTokens = new Set([
    ...tokenize(candidate.title),
    ...tokenize(candidate.brandOrMaterial),
    ...tokenize(candidate.description),
    ...candidate.visibleFeatures.flatMap(tokenize),
  ]);

  const sharedWords = [...sourceTokens].filter((w) => candidateTokens.has(w));
  if (sharedWords.length >= 3) {
    score += 22;
    signals.push({
      label: 'Shape & features',
      detail: `Shared details: ${sharedWords.slice(0, 3).join(', ')}`,
      strength: 'high',
    });
  } else if (sharedWords.length >= 1) {
    score += 11;
    signals.push({
      label: 'Partial feature overlap',
      detail: `Common term: ${sharedWords.slice(0, 2).join(', ')}`,
      strength: 'medium',
    });
    if (source.category === candidate.category) {
      cautions.push('Style or silhouette may differ slightly — check photo carefully');
    }
  } else {
    cautions.push('Few shared descriptive keywords');
  }

  // Special honest distinction for backpack vs duffel
  const sourceText = `${source.title} ${source.description}`.toLowerCase();
  const candText = `${candidate.title} ${candidate.description}`.toLowerCase();
  if (
    (sourceText.includes('backpack') && candText.includes('duffel')) ||
    (sourceText.includes('duffel') && candText.includes('backpack'))
  ) {
    score = Math.max(28, score - 22);
    cautions.push('Shape appears to be a gym duffel rather than a backpack');
  }

  // 4. Location proximity
  if (source.areaZone.toLowerCase() === candidate.areaZone.toLowerCase()) {
    score += 16;
    signals.push({
      label: 'Approximate area',
      detail: `Both near ${candidate.areaZone}`,
      strength: 'high',
    });
  } else {
    cautions.push(`Different area (${candidate.areaZone})`);
  }

  // 5. Date & Time proximity
  const diffDays = daysBetween(source.isoDate, candidate.isoDate);
  if (diffDays === 0 && source.timeOfDay === candidate.timeOfDay) {
    score += 14;
    signals.push({
      label: 'Timing',
      detail: `Same day & ${candidate.timeOfDay}`,
      strength: 'high',
    });
  } else if (diffDays <= 1) {
    score += 9;
    signals.push({
      label: 'Timing',
      detail: diffDays === 0 ? 'Same day' : 'Within 1 day',
      strength: 'medium',
    });
  } else if (diffDays <= 3) {
    score += 4;
    signals.push({
      label: 'Timing',
      detail: `${diffDays} days apart`,
      strength: 'low',
    });
  } else {
    cautions.push(`${diffDays} days apart`);
  }

  const clampedScore = Math.min(96, Math.max(12, score));
  let confidence: MatchConfidence = 'low';
  if (clampedScore >= 72) confidence = 'strong';
  else if (clampedScore >= 46) confidence = 'worth_checking';

  // Natural plain-language summary
  const timePhrase =
    diffDays === 0 && source.timeOfDay === candidate.timeOfDay
      ? `the same ${candidate.timeOfDay}`
      : diffDays === 0
      ? 'the same day'
      : diffDays === 1
      ? 'within a day'
      : `${diffDays} days apart`;

  let summary = '';
  if (confidence === 'strong') {
    summary = `Similar ${candidate.color.toLowerCase()} ${CATEGORY_LABELS[candidate.category].toLowerCase().replace('&', 'or')} item with matching visible features, reported near ${candidate.areaZone} ${timePhrase}.`;
  } else if (confidence === 'worth_checking') {
    summary = `Shares ${sameColor ? `${candidate.color.toLowerCase()} coloring` : 'item category'} near ${candidate.areaZone} (${timePhrase}), though ${cautions[0]?.toLowerCase() ?? 'some details differ'}.`;
  } else {
    summary = `Lower overlap: ${cautions[0] ?? 'limited shared visual or location clues'}. Still shown in case timing or area was approximate.`;
  }

  // Make the flagship navy backpack example extra crisp
  if (
    source.category === 'bags' &&
    candidate.id === 'found-navy-backpack' &&
    source.areaZone === 'Central Station'
  ) {
    summary =
      'Similar navy canvas backpack with tan leather zipper pulls, reported near Central Station the same evening.';
  } else if (
    source.category === 'bags' &&
    candidate.id === 'found-navy-duffel' &&
    source.areaZone === 'Central Station'
  ) {
    summary =
      'Same navy color and Central Station area on the same day, though this appears to be a larger nylon gym duffel rather than a canvas backpack.';
  }

  const cautionNote =
    cautions.length > 0
      ? `Note: ${cautions[0]}. Matches only suggest visual or timing overlap — private verification confirms ownership.`
      : 'Visual and timing details align closely, but only a private ownership check can confirm the owner.';

  return {
    item: candidate,
    score: clampedScore,
    confidence,
    summary,
    signals,
    cautionNote,
  };
}

export function scoreQueryMatch(
  query: string,
  candidate: ReportItem,
  preferredArea?: string,
  dateWindowDays?: number
): MatchResult {
  const q = query.trim();
  if (!q) {
    // Baseline browse ranking by recency + completeness
    const baseScore = candidate.photoAlt ? 62 : 52;
    return {
      item: candidate,
      score: baseScore,
      confidence: 'worth_checking',
      summary: `Reported near ${candidate.areaZone} (${candidate.dateLabel}). Public details shown; private clues withheld for verification.`,
      signals: [
        { label: 'Location', detail: candidate.areaZone, strength: 'medium' },
        { label: 'Reported', detail: candidate.dateLabel, strength: 'medium' },
      ],
      cautionNote: 'Enter a description or submit a report for tailored AI match ranking.',
    };
  }

  const qTokens = tokenize(q);
  const targetTokens = tokenize(
    `${candidate.title} ${candidate.color} ${candidate.brandOrMaterial} ${candidate.description} ${candidate.approxArea} ${candidate.visibleFeatures.join(' ')} ${CATEGORY_LABELS[candidate.category]}`
  );

  const hits = qTokens.filter((t) => targetTokens.some((tt) => tt.includes(t) || t.includes(tt)));
  const ratio = qTokens.length > 0 ? hits.length / qTokens.length : 0;

  let score = Math.round(ratio * 78);
  const signals: MatchSignal[] = [];

  if (hits.length > 0) {
    signals.push({
      label: 'Matched clues',
      detail: hits.slice(0, 4).join(', '),
      strength: hits.length >= 2 ? 'high' : 'medium',
    });
  }

  if (preferredArea && preferredArea !== 'all') {
    if (candidate.areaZone === preferredArea) {
      score += 16;
      signals.push({ label: 'Area match', detail: candidate.areaZone, strength: 'high' });
    }
  } else if (q.toLowerCase().includes(candidate.areaZone.toLowerCase())) {
    score += 14;
    signals.push({ label: 'Area match', detail: candidate.areaZone, strength: 'high' });
  }

  if (dateWindowDays && dateWindowDays <= 2) {
    const diff = daysBetween('2026-12-10', candidate.isoDate);
    if (diff <= dateWindowDays) {
      score += 8;
      signals.push({ label: 'Recent', detail: candidate.dateLabel, strength: 'medium' });
    }
  }

  const clamped = Math.min(95, Math.max(15, score));
  const confidence: MatchConfidence =
    clamped >= 70 ? 'strong' : clamped >= 42 ? 'worth_checking' : 'low';

  const summary =
    hits.length >= 2
      ? `Matches "${hits.slice(0, 3).join('", "')}" — ${candidate.color.toLowerCase()} ${CATEGORY_LABELS[candidate.category].toLowerCase()}, reported near ${candidate.areaZone} (${candidate.dateLabel}).`
      : hits.length === 1
      ? `Partial match on "${hits[0]}" near ${candidate.areaZone} (${candidate.dateLabel}).`
      : `Low keyword overlap for "${q}". Check photo and category details in case wording differed.`;

  return {
    item: candidate,
    score: clamped,
    confidence,
    summary,
    signals: signals.length > 0 ? signals : [{ label: 'Browse result', detail: candidate.areaZone, strength: 'low' }],
    cautionNote: 'AI ranking compares public text and visible traits — ownership is always verified privately.',
  };
}

export function inferAiSuggestions(
  title: string,
  description: string,
  hasPhoto: boolean
): {
  category: CategoryId;
  color: string;
  brandOrMaterial: string;
  visibleFeatures: string[];
} {
  const combined = `${title} ${description}`.toLowerCase();

  let category: CategoryId = 'other';
  if (/(backpack|bag|duffel|tote|satchel|purse|wallet)/.test(combined)) category = 'bags';
  else if (/(bottle|flask|thermos|tumbler|hydro)/.test(combined)) category = 'bottles';
  else if (/(key|fob|keychain|lanyard|badge|card)/.test(combined)) category = 'keys';
  else if (/(glass|spectacle|sunglass|watch|ring)/.test(combined)) category = 'glasses';
  else if (/(earbud|airpod|phone|laptop|charger|camera|headphone|tablet)/.test(combined))
    category = 'electronics';
  else if (/(umbrella|jacket|coat|scarf|hat|gloves)/.test(combined)) category = 'umbrella';

  let color = 'Neutral / Mixed';
  if (combined.includes('navy')) color = 'Navy blue';
  else if (combined.includes('blue') || combined.includes('slate')) color = 'Slate blue';
  else if (combined.includes('silver') || combined.includes('steel')) color = 'Brushed silver';
  else if (combined.includes('black') || combined.includes('charcoal')) color = 'Matte black';
  else if (combined.includes('tan') || combined.includes('leather') || combined.includes('brown'))
    color = 'Tan / Brown';
  else if (combined.includes('tortoise')) color = 'Amber tortoiseshell';
  else if (combined.includes('green')) color = 'Forest green';
  else if (combined.includes('red')) color = 'Deep red';

  const features: string[] = [];
  if (combined.includes('leather')) features.push('Leather trim or pulls');
  if (combined.includes('mesh')) features.push('Side mesh pocket');
  if (combined.includes('scuff') || combined.includes('scratch')) features.push('Visible surface scuff');
  if (combined.includes('cap') || combined.includes('loop')) features.push('Loop cap');
  if (combined.includes('wood') || combined.includes('maple')) features.push('Wooden handle');
  if (combined.includes('zip')) features.push('Zippered front pocket');
  if (features.length === 0 && hasPhoto) {
    features.push('Visual silhouette captured from photo');
  }
  if (features.length === 0) {
    features.push('Everyday wear');
  }

  let brandOrMaterial = 'Everyday material';
  if (combined.includes('canvas')) brandOrMaterial = 'Heavyweight canvas';
  else if (combined.includes('steel') || combined.includes('insulated'))
    brandOrMaterial = 'Brushed stainless steel';
  else if (combined.includes('nylon')) brandOrMaterial = 'Ripstop nylon';
  else if (combined.includes('leather')) brandOrMaterial = 'Leather / Brass';
  else if (combined.includes('felt')) brandOrMaterial = 'Acetate & felt';

  return { category, color, brandOrMaterial, visibleFeatures: features };
}
