import { MetricTypeInterface } from "./metric-type.interface";

export interface MetricTypeResults {
  item: number;
  itemOf: number;
  numElements: number;
  totalPages: number;
  metric: MetricTypeInterface[]
}