// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import EngineExplainer from '../../client/src/components/EngineExplainer.jsx';

afterEach(cleanup);

it.each([['monteCarlo', 'What is Monte Carlo Risk?'], ['section43b', 'What is the Section 43B(h) Auditor?']])(
  'explains %s in plain language and only continues on I understand', (engine, title) => {
    const onAccept = vi.fn(); const onClose = vi.fn();
    render(<EngineExplainer engine={engine} onAccept={onAccept} onClose={onClose} />);
    expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'I understand' }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });
