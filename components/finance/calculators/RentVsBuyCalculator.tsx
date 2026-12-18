"use client";

import { useMemo } from "react";
import { calculateRentVsBuy } from "@/lib/finance/rentVsBuy";
import { formatINR, formatINRCompact } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { LineChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function RentVsBuyCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    homePrice: { defaultValue: 10000000, min: 0, max: 1e11 },
    downPct: { defaultValue: 20, min: 0, max: 100 },
    costsPct: { defaultValue: 7, min: 0, max: 30 },
    loanRate: { defaultValue: 8.5, min: 0, max: 30 },
    loanYears: { defaultValue: 20, min: 1, max: 40, integer: true },
    maintenancePct: { defaultValue: 0.5, min: 0, max: 10 },
    appreciation: { defaultValue: 5, min: 0, max: 30 },
    rent: { defaultValue: 30000, min: 0, max: 1e9 },
    rentIncrease: { defaultValue: 5, min: 0, max: 30 },
    returnPct: { defaultValue: 11, min: 0, max: 30 },
    years: { defaultValue: 20, min: 1, max: 40, integer: true },
    inflation: { defaultValue: 6, min: 0, max: 20 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateRentVsBuy({
      homePrice: values.homePrice,
      downPaymentPct: values.downPct,
      buyingCostsPct: values.costsPct,
      loanRatePct: values.loanRate,
      loanYears: values.loanYears,
      maintenancePct: values.maintenancePct,
      appreciationPct: values.appreciation,
      monthlyRent: values.rent,
      rentIncreasePct: values.rentIncrease,
      investmentReturnPct: values.returnPct,
      years: values.years,
      inflationPct: values.inflation,
    });
  }, [values]);

  const buyAhead = !!result && result.final.difference > 0;
  const winner = !result ? "" : result.final.difference === 0 ? "They come out even" : buyAhead ? "Buying comes out ahead" : "Renting comes out ahead";

  return (
    <CalculatorGrid
      announce={result && values ? `${winner} by ${formatINRCompact(Math.abs(result.final.difference))} after ${values.years} years` : undefined}
      inputs={
        <Panel title="Inputs">
          <div className="space-y-5">
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Buying</p>
            <NumberField label="Home price" value={raw.homePrice} onChange={(v) => setField("homePrice", v)} min={0} max={1e11} step={100000} sliderMax={50000000} error={errors.homePrice} />
            <NumberField label="Down payment" unit="pct" value={raw.downPct} onChange={(v) => setField("downPct", v)} min={0} max={100} step={1} hint="of the price" error={errors.downPct} />
            <NumberField label="Buying costs" unit="pct" value={raw.costsPct} onChange={(v) => setField("costsPct", v)} min={0} max={30} step={0.5} sliderMax={15} hint="stamp duty, registration" error={errors.costsPct} />
            <NumberField label="Loan rate" unit="pct" value={raw.loanRate} onChange={(v) => setField("loanRate", v)} min={0} max={30} step={0.05} sliderMax={15} error={errors.loanRate} />
            <NumberField label="Loan tenure" unit="years" value={raw.loanYears} onChange={(v) => setField("loanYears", v)} min={1} max={40} error={errors.loanYears} />
            <NumberField label="Maintenance" unit="pct" value={raw.maintenancePct} onChange={(v) => setField("maintenancePct", v)} min={0} max={10} step={0.1} sliderMax={3} hint="of home value, yearly" error={errors.maintenancePct} />
            <NumberField label="Home price growth" unit="pct" value={raw.appreciation} onChange={(v) => setField("appreciation", v)} min={0} max={30} step={0.1} sliderMax={15} hint="per year" error={errors.appreciation} />
            <p className="pt-2 text-xs font-mono uppercase tracking-widest text-zinc-500">Renting</p>
            <NumberField label="Monthly rent" value={raw.rent} onChange={(v) => setField("rent", v)} min={0} max={1e9} step={1000} sliderMax={200000} hint="for a similar home" error={errors.rent} />
            <NumberField label="Rent increase" unit="pct" value={raw.rentIncrease} onChange={(v) => setField("rentIncrease", v)} min={0} max={30} step={0.5} sliderMax={15} hint="per year" error={errors.rentIncrease} />
            <NumberField label="Investment return" unit="pct" value={raw.returnPct} onChange={(v) => setField("returnPct", v)} min={0} max={30} step={0.1} sliderMax={20} hint="on money not spent on the home" error={errors.returnPct} />
            <p className="pt-2 text-xs font-mono uppercase tracking-widest text-zinc-500">Comparison</p>
            <NumberField label="Compare over" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={1} max={40} error={errors.years} />
            <NumberField label="Inflation" unit="pct" value={raw.inflation} onChange={(v) => setField("inflation", v)} min={0} max={20} step={0.1} hint="for today's money" error={errors.inflation} />
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values ? (
          <InvalidNotice />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat
                emphasis
                label={`After ${values.years} years`}
                value={winner}
                sub={`by ${formatINRCompact(Math.abs(result.final.difference))}, or ${formatINRCompact(Math.abs(result.finalDifferenceToday))} in today's money`}
              />
              <Stat label="Monthly EMI" value={formatINR(result.emi)} sub={`plus ${formatINRCompact(result.upfront)} paid upfront`} />
              <Stat
                label="Buying pulls ahead"
                tone={result.breakEvenYear ? "good" : "default"}
                value={result.breakEvenYear ? `Year ${result.breakEvenYear}` : "Not in this period"}
                sub={result.breakEvenYear ? "and stays ahead after that" : `within ${values.years} years`}
              />
            </div>
            <Panel title="Net worth over time">
              <LineChart
                title="Net worth if you buy vs if you rent and invest"
                summary={`After ${values.years} years, buying leaves ${formatINRCompact(result.final.buyerNetWorth)} and renting leaves ${formatINRCompact(result.final.renterNetWorth)}.`}
                labels={result.rows.map((r) => `Y${r.year}`)}
                lines={[
                  { series: SERIES.buy, values: result.rows.map((r) => r.buyerNetWorth) },
                  { series: SERIES.rent, values: result.rows.map((r) => r.renterNetWorth) },
                ]}
              />
            </Panel>
            <YearTable
              caption="Year-by-year comparison"
              rows={result.rows}
              rowKey={(r) => r.year}
              columns={[
                { header: "Year", cell: (r) => String(r.year) },
                { header: "Home value", cell: (r) => formatINR(r.homeValue) },
                { header: "Loan left", cell: (r) => formatINR(r.loanBalance) },
                { header: "Buy", cell: (r) => formatINR(r.buyerNetWorth) },
                { header: "Rent", cell: (r) => formatINR(r.renterNetWorth) },
              ]}
            />
          </>
        )
      }
    />
  );
}
