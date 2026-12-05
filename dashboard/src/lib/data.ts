import overviewJson from "@/data/overview.json";
import landscapeJson from "@/data/landscape.json";
import designJson from "@/data/design.json";
import endpointsJson from "@/data/endpoints.json";
import endpointMetricsJson from "@/data/endpoint_metrics.json";
import promsJson from "@/data/proms.json";
import trajectoriesJson from "@/data/trajectories.json";
import missingJson from "@/data/missing.json";
import modelsJson from "@/data/models.json";
import responderJson from "@/data/responder.json";
import reportingJson from "@/data/reporting.json";
import methodsJson from "@/data/methods.json";
import trialsJson from "@/data/trials.json";

import type {
  DesignData,
  EndpointMetrics,
  EndpointsData,
  LandscapeData,
  MethodsData,
  MissingData,
  ModelsData,
  OverviewData,
  PromsData,
  ReportingData,
  ResponderData,
  TrajectoryData,
  TrialRow,
} from "./types";

export const overview = overviewJson as unknown as OverviewData;
export const landscape = landscapeJson as unknown as LandscapeData;
export const design = designJson as unknown as DesignData;
export const endpoints = endpointsJson as unknown as EndpointsData;
export const endpointMetrics = endpointMetricsJson as unknown as EndpointMetrics;
export const proms = promsJson as unknown as PromsData;
export const trajectories = trajectoriesJson as unknown as TrajectoryData;
export const missing = missingJson as unknown as MissingData;
export const models = modelsJson as unknown as ModelsData;
export const responder = responderJson as unknown as ResponderData;
export const reporting = reportingJson as unknown as ReportingData;
export const methods = methodsJson as unknown as MethodsData;
export const trials = trialsJson as unknown as TrialRow[];
