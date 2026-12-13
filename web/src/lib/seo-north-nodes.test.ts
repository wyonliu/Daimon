import { describe, expect, it } from 'vitest';
import {
  NORTH_NODE_GUIDES,
  getNorthNodeGuide,
} from './seo-north-nodes';

describe('seo-north-nodes', () => {
  it('contains all 12 unique bilingual North Node guides', () => {
    expect(NORTH_NODE_GUIDES).toHaveLength(12);
    const slugs = new Set(NORTH_NODE_GUIDES.map((g) => g.slug));
    expect(slugs.size).toBe(12);
    for (const guide of NORTH_NODE_GUIDES) {
      expect(guide.slug).toMatch(/-north-node$/);
      expect(guide.nodeZh.length).toBeGreaterThan(2);
      expect(guide.nodeEn.length).toBeGreaterThan(6);
      expect(guide.baziMirrorZh.length).toBeGreaterThan(4);
      expect(guide.destinyCallZh.length).toBeGreaterThan(10);
      expect(guide.dingWei2027Zh).toContain('2027');
      expect(guide.vowAnchorEn.length).toBeGreaterThan(10);
    }
  });

  it('resolves known North Node slugs and returns undefined for unknown', () => {
    const aqua = getNorthNodeGuide('aquarius-north-node');
    expect(aqua?.nodeZh).toBe('北交點水瓶座');
    expect(aqua?.nodeEn).toBe('Aquarius North Node');
    expect(getNorthNodeGuide('unknown-north-node')).toBeUndefined();
  });
});
