import { useEffect } from 'react';

// Dialogs stay visible so an explainer or modal opened by the search is never hidden.
const keep = element => element.matches('[role="dialog"], .inspector-overlay, [data-search-keep]');

const nextFrame = callback => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(callback) : setTimeout(callback, 16));
const cancelFrame = id => (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame(id) : clearTimeout(id));

/**
 * While `targetId` is set, hides every element inside `scopeRef` except the element marked
 * `data-search-id={targetId}` and its ancestors. Pages load data asynchronously, so a
 * MutationObserver re-applies the isolation whenever the page re-renders. Purely visual:
 * nothing is unmounted, and clearing the target restores the page exactly.
 */
export default function useSearchIsolation(scopeRef, targetId, token) {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || !targetId) return undefined;
    let hidden = [];
    let hit = null;
    let frame = 0;
    let scrolled = false;

    const apply = () => {
      frame = 0;
      const target = scope.querySelector(`[data-search-id="${targetId}"]`);
      const next = [];
      for (let node = target; node && node !== scope && node.parentElement; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
          if (sibling !== node && !keep(sibling)) next.push(sibling);
        }
      }
      hidden.forEach(element => { if (!next.includes(element)) element.classList.remove('search-isolated'); });
      next.forEach(element => element.classList.add('search-isolated'));
      hidden = next;
      if (target && target !== hit) {
        hit?.classList.remove('search-hit');
        target.classList.add('search-hit');
        hit = target;
      }
      if (target && !scrolled) {
        scrolled = true;
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* jsdom and old browsers */ }
      }
    };

    apply();
    const observer = typeof MutationObserver === 'function'
      ? new MutationObserver(() => { if (!frame) frame = nextFrame(apply); })
      : null;
    observer?.observe(scope, { childList: true, subtree: true });

    return () => {
      observer?.disconnect();
      if (frame) cancelFrame(frame);
      hidden.forEach(element => element.classList.remove('search-isolated'));
      hit?.classList.remove('search-hit');
    };
  }, [scopeRef, targetId, token]);
}
