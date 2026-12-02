// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ParetoFrontier, { buildParetoPoints } from '../../client/src/components/ParetoFrontier.jsx';

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) { this.callback = callback; }
    observe() { this.callback([{ contentRect: { width: 760, height: 270 } }]); }
    unobserve() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ParetoFrontier', () => {
  it('groups overlapping plans with identical cost and worst cash while preserving pareto counts', () => {
    const plans = [
      { knownActionCostPaise: 600000, worstCashPaiseAfter: 2750000, actions: [{}], fullyFeasible: true },
      { knownActionCostPaise: 650000, worstCashPaiseAfter: 7750000, actions: [{}], fullyFeasible: true },
      { knownActionCostPaise: 650000, worstCashPaiseAfter: 7750000, actions: [{}, {}], fullyFeasible: true },
    ];

    const { evaluated, plotted } = buildParetoPoints(plans);
    expect(evaluated.every(p => p.isPareto)).toBe(true);
    expect(plotted).toHaveLength(2);
    expect(plotted[1].count).toBe(2);
    expect(plotted[1].name).toBe('Plan 2, Plan 3');

    const { container } = render(<ParetoFrontier plans={plans} baselineWorstCashPaise={-20000000} reservePaise={0} />);
    expect(screen.getByText('3 of 3 Pareto Efficient')).toBeTruthy();
    expect(screen.getByText(/Plan 2, Plan 3/)).toBeTruthy();
    const ticks = Array.from(container.querySelectorAll('.recharts-cartesian-axis-tick-value')).map(node => node.textContent);
    expect(ticks.length).toBeGreaterThan(0);
    ticks.forEach(tick => expect(tick).not.toMatch(/₹.*₹/));
    expect(ticks).toContain('₹6,000');
    expect(container.textContent).not.toContain('⭐');
    expect(container.textContent).toContain('Projected Lowest Cash (₹)');
    expect(container.textContent).toContain('Total Incurred Action Fees (₹)');
  });

  it('marks strictly dominated plans accurately', () => {
    const plans = [
      { knownActionCostPaise: 400000, worstCashPaiseAfter: 5000000, actions: [{}], fullyFeasible: true },
      { knownActionCostPaise: 700000, worstCashPaiseAfter: 3000000, actions: [{}], fullyFeasible: true },
    ];

    const { evaluated } = buildParetoPoints(plans);
    expect(evaluated[0].isPareto).toBe(true);
    expect(evaluated[1].isPareto).toBe(false);
    render(<ParetoFrontier plans={plans} />);
    expect(screen.getByText('1 of 2 Pareto Efficient')).toBeTruthy();
  });
});
