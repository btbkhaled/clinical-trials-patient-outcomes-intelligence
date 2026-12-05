import raw from "@/data/responder.json";

import type { ResponderData, ResponderModel } from "./types";

const data = raw as unknown as ResponderData;
const model: ResponderModel = data.model;

function sigmoid(value: number): number {
  return 1 / (1 + Math.exp(-value));
}

function logitFor(modelToUse: Pick<ResponderModel, "coefficients" | "intercept" | "mean" | "scale">, values: number[]): number {
  let logit = modelToUse.intercept;
  for (let index = 0; index < modelToUse.coefficients.length; index += 1) {
    const standardized = (values[index]! - (modelToUse.mean[index] ?? 0)) / (modelToUse.scale[index] || 1);
    logit += standardized * (modelToUse.coefficients[index] ?? 0);
  }
  return logit;
}

export function predictResponder(input: {
  comi_0: number;
  comi_6w: number;
  promis_0: number;
  nrs_0: number;
  age: number;
  female: number;
  depression: number;
  fusion: number;
  complication: number;
}) {
  const values = [
    input.comi_0,
    input.comi_6w,
    input.comi_6w - input.comi_0,
    input.promis_0,
    input.nrs_0,
    input.age,
    input.female,
    input.depression,
    input.fusion,
    input.complication,
  ];
  const logit = logitFor(model, values);
  const probability = sigmoid(model.platt_a * logit + model.platt_b);
  const bootstrap = model.bootstrap
    .map((candidate) => sigmoid(model.platt_a * logitFor(candidate, values) + model.platt_b))
    .sort((a, b) => a - b);
  const quantile = (value: number) => {
    if (!bootstrap.length) return probability;
    const index = Math.min(bootstrap.length - 1, Math.max(0, Math.round(value * (bootstrap.length - 1))));
    return bootstrap[index] ?? probability;
  };
  const contributions = model.features.map((feature, index) => {
    const standardized = (values[index]! - (model.mean[index] ?? 0)) / (model.scale[index] || 1);
    return {
      feature,
      contribution: standardized * (model.coefficients[index] ?? 0) * model.platt_a,
    };
  });
  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
  return {
    probability,
    low: quantile(0.05),
    high: quantile(0.95),
    contributions: contributions.slice(0, 6),
  };
}

export const responderDefaults = data.defaults;
export const responderModelMetadata = data.model.metadata;
export const responderMetrics = data.metrics;
