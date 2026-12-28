// Keep original prose intact, but group sentences into manageable reading paragraphs.
export function readingParagraphs(text: string): string[] {
  return text.trim().split(/\n\s*\n/).filter(Boolean).flatMap(paragraph => {
    if (typeof Intl.Segmenter !== 'function') return [paragraph];
    const sentences = Array.from(new Intl.Segmenter('en', { granularity: 'sentence' }).segment(paragraph), part => part.segment);
    const groups: string[] = [];
    let current = '';
    for (const sentence of sentences) {
      if (current && (current.length + sentence.length > 330)) {
        groups.push(current.trim());
        current = '';
      }
      current += sentence;
    }
    if (current.trim()) groups.push(current.trim());
    return groups;
  });
}
