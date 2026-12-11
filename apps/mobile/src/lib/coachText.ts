/** Turns model markdown into calm plain text for chat bubbles and summaries. */
export function cleanCoachText(text: string) {
  return text
    .replace(/\r/g, "")
    .replace(/^\s*-{3,}\s*$/gm, "") // horizontal rules
    .replace(/^\s{0,3}#{1,6}\s*/gm, "") // headings
    .replace(/\*\*(.+?)\*\*/g, "$1") // bold
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1$2") // italics
    .replace(/^\s*[-*]\s+/gm, "• ") // bullets
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Question lines a patient might want to save (handles numbering, bullets and quotes). */
export function extractQuestions(text: string) {
  const seen = new Set<string>();
  return cleanCoachText(text)
    .split(/\n+/)
    .map((line) =>
      line
        .trim()
        .replace(/^[\s•\d.)]+/, "")
        .replace(/^[“"']+/, "")
        .replace(/[”"']+$/, "")
        .trim()
    )
    .filter((line) => line.endsWith("?") && line.length > 12 && line.length < 180)
    .filter((line) => {
      const key = line.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 4);
}
