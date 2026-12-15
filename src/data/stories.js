// The 12 demo stories — exact match with the fixed UI demo.
// Fields mirror the demo: id, t (title), a (author), g (genre), r
// (rating), c (coin cost to unlock, 7 days), ch (chapters), c1/c2
// (cover gradient), m (cover motif), free (Chapter 1 free), month
// (12 = December, 11 = November, 10 = October 2026).
export const STORIES = [
  { id: 1, t: 'চাঁদের আলোয় শেষ ট্রেন', a: 'রাহাত হাসান', g: 'mystery', r: 4.9, c: 50, ch: 24, c1: '#1d4a72', c2: '#0d2742', m: 'moon', free: true, month: 12 },
  { id: 2, t: 'নদীর ধারে ছোট্ট বাড়ি', a: 'মেহজাবিন আক্তার', g: 'romance', r: 4.8, c: 40, ch: 18, c1: '#b85f3a', c2: '#6b2d18', m: 'sun', month: 12 },
  { id: 3, t: 'পুরান ঢাকার গলি', a: 'তানভীর রহমান', g: 'thriller', r: 4.9, c: 60, ch: 31, c1: '#403873', c2: '#1a1538', m: 'lamp', month: 12 },
  { id: 4, t: 'বৃষ্টিভেজা বিকেল', a: 'সুমাইয়া নূর', g: 'romance', r: 4.7, c: 35, ch: 15, c1: '#247a74', c2: '#0f3f3c', m: 'rain', free: true, month: 12 },
  { id: 5, t: 'The Last Lighthouse', a: 'Arif Chowdhury', g: 'adventure', r: 4.8, c: 55, ch: 27, c1: '#96671f', c2: '#4a2f0d', m: 'lamp', month: 11 },
  { id: 6, t: 'হারানো চিঠি', a: 'ফারহানা ইসলাম', g: 'drama', r: 4.6, c: 30, ch: 12, c1: '#7a3560', c2: '#3d1830', m: 'moon', month: 11 },
  { id: 7, t: 'মেঘের ওপারে গ্রাম', a: 'কবির হোসেন', g: 'fantasy', r: 4.9, c: 65, ch: 36, c1: '#26784a', c2: '#103d22', m: 'sun', month: 11 },
  { id: 8, t: 'Midnight in Motijheel', a: 'Nusrat Jahan', g: 'thriller', r: 4.7, c: 45, ch: 21, c1: '#3d4c5e', c2: '#1a2430', m: 'rain', month: 11 },
  { id: 9, t: 'শিউলি ফুলের গন্ধ', a: 'অনন্যা দাস', g: 'romance', r: 4.8, c: 38, ch: 16, c1: '#ad4a70', c2: '#571f3a', m: 'sun', free: true, month: 10 },
  { id: 10, t: 'অন্ধকারের যাত্রী', a: 'রাহাত হাসান', g: 'horror', r: 4.6, c: 42, ch: 19, c1: '#2c2c3a', c2: '#0c0c14', m: 'moon', month: 10 },
  { id: 11, t: 'কাগজের নৌকা', a: 'মেহজাবিন আক্তার', g: 'drama', r: 4.9, c: 33, ch: 14, c1: '#3578bd', c2: '#173f6b', m: 'rain', month: 10 },
  { id: 12, t: "The Clockmaker's Secret", a: 'Arif Chowdhury', g: 'mystery', r: 4.8, c: 58, ch: 29, c1: '#6b5626', c2: '#33280f', m: 'lamp', month: 10 },
];

// Back-compat aliases (same 12 stories, same shape as the old exports).
export const DEMO_STORIES = STORIES;
export const LIBRARY_STORIES = STORIES;

export function storyById(id) {
  return STORIES.find((s) => s.id === id) || null;
}

// Demo chapter titles — Chapter N uses chTitles[min(N, 5) - 1].
export const CHAPTER_TITLES_EN = ['Where it begins', 'The unknown passenger', 'The midnight signal', 'The lost ticket', 'The last station'];
export const CHAPTER_TITLES_BN = ['শুরুটা যেখানে', 'অজানা যাত্রী', 'মাঝরাতের সিগন্যাল', 'হারানো টিকিট', 'শেষ স্টেশন'];

export function chapterTitle(n, lang) {
  const list = lang === 'Bengali' ? CHAPTER_TITLES_BN : CHAPTER_TITLES_EN;
  return list[Math.min(n, 5) - 1];
}

// Demo synopsis — the same text for every story (viewDetail in the demo
// renders t('syn') for all stories).
export const SYNOPSIS_EN = 'When the last midnight train left the station, no one knew this journey would change a life. Moonlight, an empty carriage, and one unknown passenger — the story begins exactly where everyone thought it had ended.';
export const SYNOPSIS_BN = 'মাঝরাতের শেষ ট্রেনটা যখন স্টেশন ছাড়ল, তখনো কেউ জানত না — এই যাত্রাটা কারো জীবন বদলে দেবে। চাঁদের আলো, ফাঁকা কামরা, আর একজন অজানা যাত্রী… গল্পটা শুরু হয় সেখান থেকেই, যেখানে সবাই ভেবেছিল সব শেষ।';

export function synopsisFor(lang) {
  return lang === 'Bengali' ? SYNOPSIS_BN : SYNOPSIS_EN;
}

// Reader text — the same 3 Bengali paragraphs for every chapter
// (verbatim from the fixed UI demo).
export const READER_PARAGRAPHS = [
  'রাত তখন প্রায় বারোটা। স্টেশনের ঘড়িটা থেমে ছিল ঠিক এগারোটা ঊনষাটে — যেন সময় নিজেই অপেক্ষা করছিল কারো জন্য।',
  'আরিফ প্ল্যাটফর্মে দাঁড়িয়ে চাঁদের দিকে তাকাল। শেষ ট্রেনটা আসার কথা ছিল আধঘণ্টা আগে। ঠিক তখনই দূরে শোনা গেল হুইসেলের শব্দ — কিন্তু ট্রেনটা এল উল্টো দিক থেকে, যেদিকে কোনো লাইনই নেই।',
  'দরজা খুলতেই দেখা গেল, পুরো কামরা ফাঁকা। শুধু জানালার পাশের সিটে বসে আছে একজন — যার মুখটা হুবহু আরিফের নিজের মতো।',
];

export function chapterText(story, chapter) {
  return READER_PARAGRAPHS.join('\n\n');
}
