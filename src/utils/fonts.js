// Demo typography — the fixed UI demo uses Google Fonts (Plus Jakarta
// Sans, Hind Siliguri, Noto Serif Bengali). Bundling all three families
// would add ~1.5 MB of font files to a ~4.6 MB bundle, which breaks the
// user's lightweight rule — so only the single most distinctive face is
// bundled: Noto Serif Bengali SemiBold, used for Bengali story titles
// (covers, detail, reader, trending). Everything else stays on the
// system font (Roboto on Android), which renders the demo's Latin and
// Bengali UI text near-identically.
export const SERIF = 'NotoSerifBengali_600SemiBold';
