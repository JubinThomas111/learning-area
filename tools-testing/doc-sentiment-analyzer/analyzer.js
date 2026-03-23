/**
 * Technical Documentation Sentiment Analyzer
 *
 * Analyzes the sentiment of technical docs by combining:
 *   - Text-based sentiment scoring (positive/negative/neutral keywords)
 *   - Engagement metrics: page hits and time spent reading
 *
 * The final sentiment is a weighted composite of content tone and
 * reader engagement signals.
 */

// ---------------------------------------------------------------------------
// Sentiment keyword dictionaries
// ---------------------------------------------------------------------------

const POSITIVE_KEYWORDS = [
  "easy", "simple", "straightforward", "intuitive", "clear", "well-documented",
  "comprehensive", "helpful", "efficient", "powerful", "robust", "flexible",
  "stable", "fast", "reliable", "seamless", "user-friendly", "elegant",
  "improved", "excellent", "great", "recommend", "useful", "smooth",
  "convenient", "modern", "lightweight", "secure", "scalable", "maintained",
];

const NEGATIVE_KEYWORDS = [
  "difficult", "complex", "confusing", "unclear", "poorly-documented",
  "broken", "slow", "buggy", "unstable", "deprecated", "outdated",
  "complicated", "frustrating", "error", "fail", "crash", "hack",
  "workaround", "inconsistent", "missing", "limitation", "warning",
  "incompatible", "verbose", "bloated", "insecure", "unsupported",
  "painful", "tedious", "cumbersome",
];

const NEUTRAL_KEYWORDS = [
  "function", "method", "class", "parameter", "returns", "example",
  "note", "configuration", "setup", "install", "import", "module",
  "syntax", "type", "interface", "object", "array", "string",
  "reference", "api",
];

// ---------------------------------------------------------------------------
// Core analysis helpers
// ---------------------------------------------------------------------------

/**
 * Count keyword occurrences in text (case-insensitive, whole-word match).
 */
function countKeywords(text, keywords) {
  const lower = text.toLowerCase();
  let count = 0;
  for (const keyword of keywords) {
    const regex = new RegExp(`\\b${keyword.replace("-", "\\-")}\\b`, "gi");
    const matches = lower.match(regex);
    if (matches) count += matches.length;
  }
  return count;
}

/**
 * Derive a sentiment score from keyword counts.
 *   Range: -1 (very negative) to +1 (very positive)
 */
function computeTextSentiment(text) {
  const pos = countKeywords(text, POSITIVE_KEYWORDS);
  const neg = countKeywords(text, NEGATIVE_KEYWORDS);
  const neu = countKeywords(text, NEUTRAL_KEYWORDS);
  const total = pos + neg + neu;
  if (total === 0) return { score: 0, label: "neutral", positive: 0, negative: 0, neutral: 0 };

  const score = (pos - neg) / total;
  const label = score > 0.15 ? "positive" : score < -0.15 ? "negative" : "neutral";
  return { score: Math.round(score * 1000) / 1000, label, positive: pos, negative: neg, neutral: neu };
}

// ---------------------------------------------------------------------------
// Engagement scoring
// ---------------------------------------------------------------------------

/**
 * Normalise a value into [0, 1] using a reference maximum.
 */
function normalise(value, max) {
  if (max <= 0) return 0;
  return Math.min(value / max, 1);
}

/**
 * Score engagement from hits and avg time spent.
 *   - hits and timeSpent are compared against the collection maximums.
 *   - A high hit count AND high time-spent signals genuinely useful docs.
 *   - High hits but low time may mean users leave quickly (negative signal).
 */
function computeEngagementScore(hits, timeSpentSec, maxHits, maxTimeSpent) {
  const hitScore = normalise(hits, maxHits);
  const timeScore = normalise(timeSpentSec, maxTimeSpent);

  // Weighted combination: time spent matters more than raw hits
  const raw = hitScore * 0.4 + timeScore * 0.6;

  // Penalise high-hit / low-time docs (users bounce away)
  const bounceRatio = hitScore > 0 ? timeScore / hitScore : 1;
  const penalty = bounceRatio < 0.3 ? 0.8 : 1; // 20 % penalty for bouncy docs

  const score = Math.round(raw * penalty * 1000) / 1000;
  const label = score > 0.6 ? "high" : score > 0.3 ? "medium" : "low";
  return { score, label, hitScore: Math.round(hitScore * 1000) / 1000, timeScore: Math.round(timeScore * 1000) / 1000 };
}

// ---------------------------------------------------------------------------
// Composite sentiment
// ---------------------------------------------------------------------------

/**
 * Combine text sentiment and engagement into a single composite score.
 *
 * @param {object} textSentiment  - output of computeTextSentiment
 * @param {object} engagement    - output of computeEngagementScore
 * @param {object} [weights]     - optional { text, engagement } weights (default 0.5 / 0.5)
 * @returns {object} composite result
 */
function compositeScore(textSentiment, engagement, weights = { text: 0.5, engagement: 0.5 }) {
  // Map text sentiment (-1..1) to 0..1 for combination
  const normText = (textSentiment.score + 1) / 2;
  const composite = normText * weights.text + engagement.score * weights.engagement;
  const score = Math.round(composite * 1000) / 1000;

  let label;
  if (score >= 0.7) label = "very positive";
  else if (score >= 0.55) label = "positive";
  else if (score >= 0.45) label = "neutral";
  else if (score >= 0.3) label = "negative";
  else label = "very negative";

  return { score, label, textWeight: weights.text, engagementWeight: weights.engagement };
}

// ---------------------------------------------------------------------------
// Main analysis entry point
// ---------------------------------------------------------------------------

/**
 * Analyse a collection of technical documents.
 *
 * @param {Array<object>} docs - Each doc: { title, content, hits, avgTimeSpentSec }
 * @param {object} [weights]   - Optional { text, engagement } weights
 * @returns {Array<object>} Analysed docs sorted by composite score (best first)
 */
function analyzeDocs(docs, weights) {
  if (!docs || docs.length === 0) return [];

  // Determine collection-wide maximums for normalisation
  const maxHits = Math.max(...docs.map((d) => d.hits));
  const maxTime = Math.max(...docs.map((d) => d.avgTimeSpentSec));

  const results = docs.map((doc) => {
    const textSentiment = computeTextSentiment(doc.content);
    const engagement = computeEngagementScore(doc.hits, doc.avgTimeSpentSec, maxHits, maxTime);
    const composite = compositeScore(textSentiment, engagement, weights);

    return {
      title: doc.title,
      hits: doc.hits,
      avgTimeSpentSec: doc.avgTimeSpentSec,
      textSentiment,
      engagement,
      composite,
    };
  });

  results.sort((a, b) => b.composite.score - a.composite.score);
  return results;
}

// ---------------------------------------------------------------------------
// Reporting
// ---------------------------------------------------------------------------

/**
 * Print a human-readable report to the console.
 */
function printReport(results) {
  console.log("=".repeat(80));
  console.log("  TECHNICAL DOCUMENTATION SENTIMENT ANALYSIS REPORT");
  console.log("=".repeat(80));
  console.log();

  for (const r of results) {
    console.log(`  Document: ${r.title}`);
    console.log(`  ${"─".repeat(60)}`);
    console.log(`    Hits: ${r.hits}   |   Avg Time Spent: ${r.avgTimeSpentSec}s`);
    console.log(`    Text Sentiment : ${r.textSentiment.score.toFixed(3).padStart(7)} (${r.textSentiment.label})`);
    console.log(`        positive=${r.textSentiment.positive}  negative=${r.textSentiment.negative}  neutral=${r.textSentiment.neutral}`);
    console.log(`    Engagement     : ${r.engagement.score.toFixed(3).padStart(7)} (${r.engagement.label})`);
    console.log(`        hitScore=${r.engagement.hitScore}  timeScore=${r.engagement.timeScore}`);
    console.log(`    Composite      : ${r.composite.score.toFixed(3).padStart(7)} (${r.composite.label})`);
    console.log();
  }

  // Summary
  const avg = results.reduce((s, r) => s + r.composite.score, 0) / results.length;
  console.log("─".repeat(80));
  console.log(`  Overall collection average composite score: ${avg.toFixed(3)}`);
  console.log(`  Best  : "${results[0].title}" (${results[0].composite.score})`);
  console.log(`  Worst : "${results[results.length - 1].title}" (${results[results.length - 1].composite.score})`);
  console.log("=".repeat(80));
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
  analyzeDocs,
  printReport,
  computeTextSentiment,
  computeEngagementScore,
  compositeScore,
  countKeywords,
  POSITIVE_KEYWORDS,
  NEGATIVE_KEYWORDS,
  NEUTRAL_KEYWORDS,
};
