/** Illustrated card preview for the finance calculators (no screenshot needed). */
export function FinancePreview() {
    const bars = [8, 14, 21, 29, 38, 48, 60, 73, 88, 100];
    return (
        <div className="absolute inset-0 flex flex-col gap-3 p-4 sm:p-5 bg-gradient-to-br from-[#1c1c22] via-[#1f1a2e] to-[#14241f]" aria-hidden="true">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">SIP calculator</span>
                <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-mono text-purple-200">₹ · lakh / crore</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {[
                    ["Final value", "₹23.23 L", "text-purple-200"],
                    ["Invested", "₹12 L", "text-zinc-100"],
                    ["Today's money", "₹12.97 L", "text-emerald-300"],
                ].map(([label, value, cls]) => (
                    <div key={label} className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5">
                        <p className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-zinc-400 truncate">{label}</p>
                        <p className={`text-xs sm:text-sm font-bold tabular-nums ${cls}`}>{value}</p>
                    </div>
                ))}
            </div>
            <div className="flex flex-1 items-end gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2 pt-2">
                {bars.map((h, i) => (
                    <div key={i} className="flex flex-1 flex-col justify-end" style={{ height: `${h}%` }}>
                        <div className="rounded-t-sm bg-emerald-400/80" style={{ height: `${(i / (bars.length - 1)) * 48}%` }} />
                        <div className="flex-1 bg-purple-400/80" />
                    </div>
                ))}
            </div>
        </div>
    );
}
