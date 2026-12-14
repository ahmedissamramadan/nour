// ثيمات الواجهة: ألوان الأسطح والحبر فقط.
// الشعار والتباين الأساسي ثابتين في كل الثيمات.

export const THEMES = {
  paper: {
    id: 'paper',
    label: 'ورقي',
    en: 'Paper',
    desc: 'دافي وهادئ، أقرب للورق.',
    meta: '#FAF7F2',
    preview: {
      bg: '#FAF7F2',
      surface: '#FFFFFF',
      ink: '#161A1D',
      line: '#E6DFD3'
    }
  },
  midnight: {
    id: 'midnight',
    label: 'ليلي',
    en: 'Midnight',
    desc: 'غامق ومريح للعين بالليل.',
    meta: '#121418',
    preview: {
      bg: '#121418',
      surface: '#1A1E24',
      ink: '#F5F2EB',
      line: '#2D343E'
    }
  },
  gray: {
    id: 'gray',
    label: 'رمادي',
    en: 'Gray',
    desc: 'حيادي وهادئ، بدرجات الحجر.',
    meta: '#F2ECE1',
    preview: {
      bg: '#F2ECE1',
      surface: '#FAF7F2',
      ink: '#161A1D',
      line: '#D5CCBC'
    }
  }
};

export const DEFAULT_THEME = 'paper';
