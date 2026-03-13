export interface DesignStyle {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  promptTemplate: string;
  colorHint: string; // CSS gradient for preview
}

export const DESIGN_STYLES: DesignStyle[] = [
  {
    id: 'xiaohongshu',
    name: '小红书风格',
    nameEn: 'Xiaohongshu',
    icon: '📕',
    description: '明亮清新，适合种草分享',
    colorHint: 'linear-gradient(135deg, #FF6B6B, #FFE66D)',
    promptTemplate: `Xiaohongshu (Little Red Book) style illustration. Vibrant colors, beautiful layout, suitable for social media. Clean modern design with soft pastel accents. Text should be clear and readable. Portrait 3:4 ratio.`,
  },
  {
    id: 'mondo-minimal',
    name: 'Mondo 极简',
    nameEn: 'Mondo Minimal',
    icon: '🎬',
    description: 'Olly Moss 风格，负空间叙事',
    colorHint: 'linear-gradient(135deg, #2C3E50, #E74C3C)',
    promptTemplate: `Mondo poster style, Olly Moss inspired. Ultra-minimal negative space design, clever figure-ground inversion. 2-3 color screen print aesthetic, limited edition poster art. Single focal point, clean uncluttered composition. Vintage 1970s aesthetic, halftone dot texture. Portrait 3:4 ratio.`,
  },
  {
    id: 'mondo-retro',
    name: 'Mondo 复古',
    nameEn: 'Mondo Retro',
    icon: '🎞️',
    description: 'Saul Bass 风格，几何抽象',
    colorHint: 'linear-gradient(135deg, #F39C12, #8E44AD)',
    promptTemplate: `Mondo poster style, Saul Bass inspired. Minimalist geometric abstraction, bold visual metaphors. Flat color blocks, strong diagonal compositions. 3-4 color screen print: warm orange, deep purple, cream, black. Vintage 1960s film poster aesthetic, paper texture grain. Portrait 3:4 ratio.`,
  },
  {
    id: 'art-deco',
    name: 'Art Deco',
    nameEn: 'Art Deco',
    icon: '🏛️',
    description: 'Martin Ansin 风格，优雅线条',
    colorHint: 'linear-gradient(135deg, #D4AF37, #1A1A2E)',
    promptTemplate: `Art Deco poster style, Martin Ansin inspired. Elegant refined line work, muted vintage tones. Gold and deep navy color scheme, geometric symmetry. Ornate borders, sophisticated typography. Screen print aesthetic with metallic accents. Portrait 3:4 ratio.`,
  },
  {
    id: 'cyberpunk',
    name: '赛博朋克',
    nameEn: 'Cyberpunk',
    icon: '🌃',
    description: 'Kilian Eng 风格，霓虹未来',
    colorHint: 'linear-gradient(135deg, #0F0C29, #FF00FF, #00F0FF)',
    promptTemplate: `Cyberpunk poster style, Kilian Eng inspired. Geometric futurism, precise technical lines. Neon magenta and cyan on dark background, glowing light effects. Digital grid patterns, holographic elements. High-tech dystopian atmosphere. Portrait 3:4 ratio.`,
  },
  {
    id: 'mucha',
    name: '新艺术',
    nameEn: 'Art Nouveau',
    icon: '🌸',
    description: 'Alphonse Mucha 风格，华丽花卉',
    colorHint: 'linear-gradient(135deg, #DAA520, #8FBC8F, #DEB887)',
    promptTemplate: `Art Nouveau poster style, Alphonse Mucha inspired. Flowing organic curves, ornate floral borders, elegant feminine figures. Rich earth tones with gold accents, intricate decorative patterns. Stained glass aesthetic, botanical elements. Portrait 3:4 ratio.`,
  },
  {
    id: 'pop-art',
    name: '波普艺术',
    nameEn: 'Pop Art',
    icon: '🎨',
    description: 'Milton Glaser 风格，大胆配色',
    colorHint: 'linear-gradient(135deg, #FF1493, #FFD700, #00CED1)',
    promptTemplate: `Pop Art poster style, Milton Glaser inspired. Psychedelic bold colors, innovative playful typography. High saturation primary colors, Ben-Day dots pattern. Flat graphic design, strong outlines, comic book influence. Energetic and eye-catching. Portrait 3:4 ratio.`,
  },
  {
    id: 'japanese',
    name: '日式和风',
    nameEn: 'Japanese',
    icon: '🏯',
    description: '浮世绘风格，东方美学',
    colorHint: 'linear-gradient(135deg, #C41E3A, #F5F5DC, #2F4F4F)',
    promptTemplate: `Japanese ukiyo-e woodblock print style poster. Flat color areas, bold outlines, wave patterns. Traditional Japanese color palette: vermillion red, indigo blue, gold, cream. Cherry blossom or wave motifs, elegant calligraphic elements. Zen minimalist composition. Portrait 3:4 ratio.`,
  },
  {
    id: 'swiss',
    name: '瑞士风格',
    nameEn: 'Swiss Design',
    icon: '🔲',
    description: '网格系统，数学精确',
    colorHint: 'linear-gradient(135deg, #FF0000, #FFFFFF, #000000)',
    promptTemplate: `Swiss International Typographic Style poster, Josef Müller-Brockmann inspired. Mathematical grid precision, clean sans-serif typography. Asymmetric layout, geometric shapes. Limited color palette: red, black, white. Objective photography, clear visual hierarchy. Portrait 3:4 ratio.`,
  },
];