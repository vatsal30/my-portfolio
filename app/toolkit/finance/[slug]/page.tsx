import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorLayout } from "@/components/finance/CalculatorLayout";
import { calculatorContent } from "@/components/finance/content";
import { BudgetCalculator } from "@/components/finance/calculators/BudgetCalculator";
import { SipCalculator } from "@/components/finance/calculators/SipCalculator";
import { GoalSipCalculator } from "@/components/finance/calculators/GoalSipCalculator";
import { CorpusByAgeCalculator } from "@/components/finance/calculators/CorpusByAgeCalculator";
import { FiNumberCalculator } from "@/components/finance/calculators/FiNumberCalculator";
import { SwpCalculator } from "@/components/finance/calculators/SwpCalculator";
import { EmergencyFundCalculator } from "@/components/finance/calculators/EmergencyFundCalculator";
import { EmiCalculator } from "@/components/finance/calculators/EmiCalculator";
import { RentVsBuyCalculator } from "@/components/finance/calculators/RentVsBuyCalculator";
import { CarCalculator } from "@/components/finance/calculators/CarCalculator";
import { XirrCalculator } from "@/components/finance/calculators/XirrCalculator";
import { calculatorHref, calculators, type CalculatorSlug } from "@/lib/finance/catalog";
import { pageMetadata } from "@/lib/seo";

const components: Record<CalculatorSlug, React.ComponentType> = {
  budget: BudgetCalculator,
  sip: SipCalculator,
  "goal-sip": GoalSipCalculator,
  "corpus-by-age": CorpusByAgeCalculator,
  "fi-number": FiNumberCalculator,
  swp: SwpCalculator,
  "emergency-fund": EmergencyFundCalculator,
  emi: EmiCalculator,
  "rent-vs-buy": RentVsBuyCalculator,
  car: CarCalculator,
  xirr: XirrCalculator,
};

type Params = { slug: string };

function find(slug: string) {
  return calculators.find((c) => c.slug === slug);
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return calculators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const meta = find((await params).slug);
  if (!meta) return {};
  const title = `${meta.title} (India, ₹)`;
  return pageMetadata({
    path: calculatorHref(meta.slug),
    title,
    description: `${meta.question} ${meta.description} Free, runs in your browser, nothing stored.`,
    image: "/toolkit/finance/opengraph-image",
  });
}

export default async function CalculatorPage({ params }: { params: Promise<Params> }) {
  const meta = find((await params).slug);
  if (!meta) notFound();
  const Calculator = components[meta.slug];
  const content = calculatorContent[meta.slug];
  const llmContent = `# ${meta.title}\n\n${meta.question}\n\n${meta.description}\n\n## Formula\n\n${content.formulaMd}\n\nEducational only, not financial advice. Runs entirely in the browser; nothing is stored or sent.`;

  return (
    <CalculatorLayout slug={meta.slug} assumptions={content.assumptions} llmContent={llmContent}>
      <Calculator />
    </CalculatorLayout>
  );
}
