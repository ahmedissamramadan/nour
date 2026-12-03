// ثيمات الواجهة: ألوان الأسطح والحبر فقط.
// الشعار والتباين الأساسي ثابتين في كل الثيمات.

export const THEMES = {
  paper: {
    id: 'paper',
    label: 'ورقي',
    en: 'Paper',
    desc: 'دافي وهادئ، أقرب للورق.',
    meta: '#f5f4f0',
    preview: {
      bg: '#f5f4f0',
      surface: '#ffffff',
      ink: '#0a0a0a',
      line: '#d6d5d0'
    }
  },
  midnight: {
    id: 'midnight',
    label: 'ليلي',
    en: 'Midnight',
    desc: 'غامق ومريح للعين بالليل.',
    meta: '#0a0a0a',
    preview: {
      bg: '#0a0a0a',
      surface: '#141416',
      ink: '#ffffff',
      line: '#27272a'
    }
  },
  olive: {
    id: 'olive',
    label: 'زيتوني',
    en: 'Olive',
    desc: 'لمسة طبيعية وهادية.',
    meta: '#f3f1e6',
    preview: {
      bg: '#f3f1e6',
      surface: '#fbfaf2',
      ink: '#11130c',
      line: '#d2d0c0'
    }
  }
};

export const DEFAULT_THEME = 'paper';
