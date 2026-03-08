module.exports = {
  ci: {
    collect: {
      url: [
        'https://coachlymancom.lovable.app/',
        'https://coachlymancom.lovable.app/focus-driven-coaching',
        'https://coachlymancom.lovable.app/sacred-greeks',
        'https://coachlymancom.lovable.app/focused-driven-compliance',
        'https://coachlymancom.lovable.app/results',
        'https://coachlymancom.lovable.app/books',
      ],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        throttling: {
          cpuSlowdownMultiplier: 1,
        },
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.90 }],
        'categories:accessibility': ['error', { minScore: 0.90 }],
        'categories:best-practices': ['warn', { minScore: 0.90 }],
        'categories:seo': ['error', { minScore: 0.95 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
