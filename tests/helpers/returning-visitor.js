// The first-visit appearance pointer (js/ui-appearance.js) would sit on top of
// the headers these specs click and screenshot, so they start as someone who has
// already seen it. tests/p1-appearance.spec.js covers the first visit itself.
export const returningVisitor = (baseURL) => ({
  cookies: [],
  origins: [
    {
      origin: new URL(baseURL).origin,
      localStorage: [{ name: 'vts_ui_hint_seen', value: '1' }],
    },
  ],
});
