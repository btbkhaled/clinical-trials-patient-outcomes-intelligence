import rawModel from "@/data/endpoint_model.json";

interface EndpointModelJSON {
  labels: string[];
  vocabulary: Record<string, number>;
  idf: number[];
  coefficients: number[][];
  intercept: number[];
  token_pattern: string;
  ngram_range: [number, number];
  lowercase: boolean;
  sublinear_tf: boolean;
  stop_words: string[];
}

const model = rawModel as unknown as EndpointModelJSON;
const reverseVocabulary = new Map<number, string>();
for (const [term, index] of Object.entries(model.vocabulary)) {
  reverseVocabulary.set(index, term);
}
const stopWords = new Set(model.stop_words);

export interface EndpointClassification {
  label: string;
  confidence: number;
  probabilities: Array<{ label: string; probability: number }>;
  topFeatures: Array<{ term: string; contribution: number }>;
  tokens: string[];
}

function tokenize(text: string): string[] {
  const lowered = model.lowercase ? text.toLowerCase() : text;
  const matches = lowered.match(/[\p{L}\p{N}_]{2,}/gu) ?? [];
  return matches.filter((token) => !stopWords.has(token));
}

function ngrams(tokens: string[]): string[] {
  const terms = [...tokens];
  for (let index = 0; index < tokens.length - 1; index += 1) {
    terms.push(`${tokens[index]} ${tokens[index + 1]}`);
  }
  return terms;
}

function softmax(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

export function classifyEndpoint(text: string): EndpointClassification {
  const tokens = tokenize(text);
  const counts = new Map<string, number>();
  for (const term of ngrams(tokens)) {
    counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  const weights = new Map<number, number>();
  let norm = 0;
  for (const [term, count] of counts) {
    const index = model.vocabulary[term];
    if (index === undefined) continue;
    const tf = model.sublinear_tf ? 1 + Math.log(count) : count;
    const weight = tf * model.idf[index]!;
    weights.set(index, weight);
    norm += weight * weight;
  }
  const denominator = Math.sqrt(norm) || 1;
  for (const [index, weight] of weights) {
    weights.set(index, weight / denominator);
  }

  const scores = model.labels.map((_, classIndex) => {
    let score = model.intercept[classIndex] ?? 0;
    for (const [featureIndex, weight] of weights) {
      score += weight * (model.coefficients[classIndex]?.[featureIndex] ?? 0);
    }
    return score;
  });
  const probabilities = softmax(scores);
  let best = 0;
  probabilities.forEach((probability, index) => {
    if (probability > probabilities[best]!) best = index;
  });

  const contributions: Array<{ term: string; contribution: number }> = [];
  for (const [featureIndex, weight] of weights) {
    const coefficient = model.coefficients[best]?.[featureIndex] ?? 0;
    const contribution = weight * coefficient;
    if (Math.abs(contribution) > 0.0001) {
      contributions.push({ term: reverseVocabulary.get(featureIndex) ?? `f${featureIndex}`, contribution });
    }
  }
  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    label: model.labels[best] ?? "Other",
    confidence: probabilities[best] ?? 0,
    probabilities: model.labels
      .map((label, index) => ({ label, probability: probabilities[index] ?? 0 }))
      .sort((a, b) => b.probability - a.probability),
    topFeatures: contributions.slice(0, 8),
    tokens,
  };
}

export const endpointModelInfo = {
  labels: model.labels,
  vocabularySize: Object.keys(model.vocabulary).length,
};
