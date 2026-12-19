/**
 * Headline numbers for the home page. Every item restates a fact already in
 * content/career.ts; add new ones only from real, checkable sources.
 */
import { careerStart, yearsOfExperience } from "./career";

export interface Highlight {
  value: string;
  label: string;
  context: string;
}

export const highlights: Highlight[] = [
  { value: `${yearsOfExperience()} yrs`, label: "Building production systems", context: `HCLTech and Crest Data, since ${careerStart().year}` },
  { value: "700+", label: "Enterprise customers", context: "Service Insights at Crest Data" },
  { value: "90%", label: "Less search time", context: "Nightly data recalculation" },
  { value: "250+", label: "Concurrent drivers", context: "Real-time geospatial tracking" },
];
