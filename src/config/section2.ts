/* ==========================================================================
   Section 2 Design Option — Development-Level Configuration
   Preserves Design Option 1 (ExploreEnvironment / Living Environmental Worlds)
   while enabling Design Option 2 (Environmental Data Lens) as the active view.

   Switch via:
   - Default constant below: 'data-lens' | 'living-worlds'
   - Or dev URL parameter:   ?section2=option1  or  ?section2=option2
   ========================================================================== */

export type Section2Option = 'living-worlds' | 'data-lens';

export const DEFAULT_SECTION2_OPTION: Section2Option = 'data-lens';

export function resolveSection2Option(): Section2Option {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('section2');
    if (param === 'option1' || param === 'living-worlds') return 'living-worlds';
    if (param === 'option2' || param === 'data-lens') return 'data-lens';
  }
  return DEFAULT_SECTION2_OPTION;
}
