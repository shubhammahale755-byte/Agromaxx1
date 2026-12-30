import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MarketPriceRecord } from "../data/storage";
import type { Translations } from "../i18n/translations";

interface MarketComparisonPageProps {
  t: Translations;
  records: MarketPriceRecord[];
}

const MARKET_COLORS = ["#176236", "#269650", "#46b56d", "#74c990", "#9ad9ad"];

export function MarketComparisonPage({
  t,
  records,
}: MarketComparisonPageProps) {
  const cropList = useMemo(
    () => Array.from(new Set(records.map((r) => r.crop))).sort(),
    [records]
  );

  const [selectedCrop, setSelectedCrop] = useState<string>(
    () => cropList[0] || ""
  );

  const effectiveCrop = cropList.includes(selectedCrop)
    ? selectedCrop
    : cropList[0] || "";

  const comparison = useMemo(() => {
    if (!effectiveCrop) return [];
    const grouped = new Map<string, { sum: number; count: number }>();
    for (const row of records) {
      if (row.crop !== effectiveCrop || !Number.isFinite(row.price)) continue;
      const entry = grouped.get(row.market) || { sum: 0, count: 0 };
      entry.sum += row.price;
      entry.count += 1;
      grouped.set(row.market, entry);
    }
    return Array.from(grouped.entries())
      .map(([market, stat]) => ({
        market,
        avgPrice: Math.round((stat.sum / stat.count) * 100) / 100,
      }))
      .sort((a, b) => b.avgPrice - a.avgPrice);
  }, [records, effectiveCrop]);

  if (records.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#174d2b]">
          {t.comparison.title}
        </h2>
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-4 text-sm text-amber-900">
          {t.comparison.noData}
        </div>
      </div>
    );
  }

  const highest = comparison[0];
  const lowest = comparison[comparison.length - 1];
  const difference = highest && lowest ? highest.avgPrice - lowest.avgPrice : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#174d2b]">
          {t.comparison.title}
        </h2>
        <p className="text-sm text-[#546b5c]">{t.comparison.subtitle}</p>
      </div>

      <div className="bg-white border border-[#dce9df] rounded-xl p-4 max-w-sm">
        <label
          htmlFor="comparison-crop"
          className="block text-sm font-medium text-[#2b4234] mb-1.5"
        >
          {t.comparison.selectCrop}
        </label>
        <select
          id="comparison-crop"
          value={effectiveCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
          className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-sm"
        >
          {cropList.map((crop) => (
            <option key={crop} value={crop}>
              {crop}
            </option>
          ))}
        </select>
      </div>

      {highest && lowest && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#5c7465]">
                {t.comparison.highestPrice}
              </p>
              <p className="text-2xl font-bold text-[#176236] tabular-nums">
                ₹{highest.avgPrice.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-[#5d7566]">{highest.market}</p>
            </div>

            <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#5c7465]">
                {t.comparison.lowestPrice}
              </p>
              <p className="text-2xl font-bold text-[#176236] tabular-nums">
                ₹{lowest.avgPrice.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-[#5d7566]">{lowest.market}</p>
            </div>

            <div className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-1">
              <p className="text-xs font-medium text-[#5c7465]">
                {t.comparison.priceDifference}
              </p>
              <p className="text-2xl font-bold text-[#176236] tabular-nums">
                ₹{difference.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-[#5d7566]">
                {t.common.rupeesPerQuintal}
              </p>
            </div>
          </div>

          <section className="bg-white border border-[#dce9df] rounded-2xl p-5 space-y-3">
            <h3 className="text-base font-semibold text-[#174d2b]">
              {effectiveCrop} — {t.comparison.chartTitleSuffix}
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparison}
                  margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6efe8" />
                  <XAxis
                    dataKey="market"
                    tick={{ fill: "#2e4a38", fontSize: 12 }}
                  />
                  <YAxis tick={{ fill: "#546e5d", fontSize: 12 }} />
                  <Tooltip
                    formatter={(val: unknown) => [
                      `₹${Number(val).toLocaleString("en-IN")}`,
                      t.comparison.colAvgPrice,
                    ]}
                  />
                  <Bar dataKey="avgPrice" radius={[8, 8, 0, 0]} maxBarSize={72}>
                    {comparison.map((row, idx) => (
                      <Cell
                        key={row.market}
                        fill={MARKET_COLORS[idx % MARKET_COLORS.length]}
                      />
                    ))}
                    <LabelList
                      dataKey="avgPrice"
                      position="top"
                      formatter={(val: unknown) =>
                        `₹${Math.round(Number(val)).toLocaleString("en-IN")}`
                      }
                      style={{ fill: "#174d2b", fontSize: 12, fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="bg-white border border-[#dce9df] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    {t.comparison.colMarket}
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">
                    {t.comparison.colAvgPrice}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebf2ed]">
                {comparison.map((row) => (
                  <tr key={row.market} className="hover:bg-[#f8fbf9]">
                    <td className="px-4 py-2.5 font-medium text-[#174d2b]">
                      {row.market}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      ₹{row.avgPrice.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[#607769]">{t.comparison.caption}</p>
        </>
      )}
    </div>
  );
}
