// import i18n from '../i18n'; 

// Helper to get translated tips dynamically
// Note: Since these are constants, they won't react to language changes automatically if exported as strings.
// Instead, components should use useTranslation() and keys from 'tips.motivational', etc.
// But for compatibility with existing code structure, we can export keys or functions.

export const MOTIVATIONAL_QUOTES = [
  'tips.motivational.0',
  'tips.motivational.1',
  'tips.motivational.2',
  'tips.motivational.3',
  'tips.motivational.4',
  'tips.motivational.5',
];

export const PLAN_FOOTER_TIP = 'tips.planFooter';

export const EDUCATIONAL_CONTENT_KEYS = {
  intro: 'tips.education.intro',
  points: [
    'tips.education.points.0',
    'tips.education.points.1',
    'tips.education.points.2',
    'tips.education.points.3',
  ]
};

// Deprecated: Keeping hardcoded object for temporary backward compatibility if needed, 
// but components should migrate to useTranslation + keys above.
export const EDUCATIONAL_CONTENT = {
  intro: "Deprecated: Use EDUCATIONAL_CONTENT_KEYS with t()",
  points: []
};
