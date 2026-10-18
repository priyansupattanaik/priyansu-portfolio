/** Keep in sync with src/styles/tokens.css */
export const designTokens = {
  light: {
    background: '#FFFFFF',
    foreground: '#101215',
    muted: '#545860',
    subtle: '#6A6F77',
    line: '#EAEBEE',
    border: '#DDE0E4',
    statusCompleted: '#D8261B',
    cover: ['#FFFFFF', '#EEF4FC', '#D2E3F9', '#9BC1F1'],
  },
  dark: {
    background: '#000000',
    foreground: '#F4F5F7',
    muted: '#A5A9B1',
    subtle: '#888C94',
    line: '#18191C',
    border: '#222428',
    statusCompleted: '#FF6961',
    cover: ['#000000', '#071526', '#0A2D55', '#165DB0'],
  },
} as const;
