import React from 'react';
import { locale } from '../i18n/index.js';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';

const money = value => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value / 100);
const formatAxisRupees = value => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
const formatCashAxis = value => {
  if (value === 0) return '₹0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return abs >= 1000 ? `${sign}₹${Math.round(abs / 1000)}k` : `${sign}₹${Math.round(abs)}`;
};

/**
 * Compute Pareto dominance and merge coincident coordinates so stacked plans remain inspectable.
 */
export function buildParetoPoints(plans = []) {
  const data = plans.map((p, idx) => {
    const costPaise = p.knownActionCostPaise || 0;
    const worstCashPaise = p.worstCashPaiseAfter;
    return {
      name: `Plan ${idx + 1}`,
      cost: costPaise / 100,
      worstCash: worstCashPaise / 100,
      costPaise,
      worstCashPaise,
      actionsCount: (p.actions || []).length,
      feasible: Boolean(p.fullyFeasible),
    };
  });

  // Plan A dominates Plan B if Cost(A) <= Cost(B) and WorstCash(A) >= WorstCash(B) with one strict improvement.
  const evaluated = data.map(item => {
    const isDominated = data.some(
      other =>
        other !== item &&
        other.costPaise <= item.costPaise &&
        other.worstCashPaise >= item.worstCashPaise &&
        (other.costPaise < item.costPaise || other.worstCashPaise > item.worstCashPaise)
    );
    return { ...item, isPareto: !isDominated };
  });

  const groups = new Map();
  for (const item of evaluated) {
    const key = `${item.costPaise}:${item.worstCashPaise}`;
    if (!groups.has(key)) {
      groups.set(key, {
        ...item,
        plans: [item],
        count: 1,
      });
    } else {
      const group = groups.get(key);
      group.plans.push(item);
      group.count = group.plans.length;
      group.name = group.plans.map(p => p.name).join(', ');
    }
  }

  return {
    evaluated,
    plotted: Array.from(groups.values()),
  };
}

function renderScatterPoint(props) {
  const { cx, cy, payload } = props;
  if (typeof cx !== 'number' || typeof cy !== 'number' || !payload) return null;
  const fill = payload.isPareto ? '#10b981' : '#94a3b8';
  const stroke = payload.isPareto ? '#059669' : '#64748b';
  const radius = payload.isPareto ? 7 : 5;
  const isStacked = payload.count > 1;

  return (
    <g>
      {isStacked && (
        <circle
          cx={cx}
          cy={cy}
          r={radius + 4}
          fill="none"
          stroke={stroke}
          strokeWidth={1.5}
          strokeDasharray="3 2"
        />
      )}
      <circle cx={cx} cy={cy} r={radius} fill={fill} stroke={stroke} strokeWidth={2} />
      {isStacked && (
        <text
          x={cx + radius + 6}
          y={cy + 4}
          fontSize={11}
          fontWeight={600}
          fill="currentColor"
        >
          {`×${payload.count}`}
        </text>
      )}
    </g>
  );
}

export default function ParetoFrontier({ plans = [], baselineWorstCashPaise = 0, reservePaise = 0 }) {
  if (!plans || plans.length === 0) return null;

  const { evaluated, plotted } = buildParetoPoints(plans);
  const paretoCount = evaluated.filter(d => d.isPareto).length;
  const stackedGroups = plotted.filter(d => d.count > 1);

  return (
    <article className="decision-card pareto-frontier-card" aria-label="Pareto Optimal Frontier">
      <div className="pareto-header">
        <div>
          <span className="decision-kicker">MULTI-OBJECTIVE OPTIMIZATION</span>
          <h2>Pareto Optimization Frontier (Fee Cost vs Liquidity Preservation)</h2>
          <p className="decision-muted">
            Formal Pareto-optimal tradeoff frontier plotting action execution fees against resulting cash headroom. Points on the frontier represent mathematically non-dominated policy options.
          </p>
        </div>
        <span className="decision-badge">
          {paretoCount} of {plans.length} Pareto Efficient
        </span>
      </div>

      <div style={{ width: '100%', height: 270, marginTop: 16 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 32, bottom: 28, left: 28 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              type="number"
              dataKey="cost"
              name="Action Fees"
              tickFormatter={formatAxisRupees}
              padding={{ left: 16, right: 16 }}
              label={{ value: 'Total Incurred Action Fees (₹)', position: 'insideBottom', offset: -16, fontSize: 12, fill: 'var(--muted)' }}
            />
            <YAxis
              type="number"
              dataKey="worstCash"
              name="Lowest Cash"
              width={68}
              tickFormatter={formatCashAxis}
              padding={{ top: 12, bottom: 12 }}
              label={{ value: 'Projected Lowest Cash (₹)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: 'var(--muted)' }, dx: -8, fontSize: 12 }}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const d = payload[0].payload;
                  return (
                    <div className="custom-chart-tooltip" style={{ background: 'var(--surface)', padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
                      <strong>{d.name}</strong>
                      {d.count > 1 && (
                        <div className="decision-muted" style={{ fontSize: 11 }}>
                          {d.count} plans share identical cost &amp; headroom
                        </div>
                      )}
                      <div>Cost: {money(d.costPaise)}</div>
                      <div>Lowest Cash: {money(d.worstCashPaise)}</div>
                      {d.count > 1 ? (
                        <div>
                          Actions: {d.plans.map(p => `${p.name} (${p.actionsCount})`).join(', ')}
                        </div>
                      ) : (
                        <div>Actions: {d.actionsCount}</div>
                      )}
                      <div>Status: {d.isPareto ? 'Pareto Optimal' : 'Sub-Optimal'}</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            {baselineWorstCashPaise < 0 && <ReferenceLine y={0} stroke="#a43d41" strokeDasharray="4 4" />}
            {reservePaise > 0 && <ReferenceLine y={reservePaise / 100} stroke="#f59e0b" strokeDasharray="3 3" label="Reserve" />}
            <Scatter name="Rescue Plans" data={plotted} shape={renderScatterPoint} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="pareto-legend-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8, fontSize: 12 }}>
        <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#10b981', marginRight: 4 }} /> Pareto Efficient Plan</span>
        <span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#94a3b8', marginRight: 4 }} /> Dominated Candidate</span>
        {stackedGroups.length > 0 && (
          <span className="decision-muted">
            Dashed ring marks plans with identical coordinates ({stackedGroups.map(g => g.name).join('; ')})
          </span>
        )}
      </div>
    </article>
  );
}
