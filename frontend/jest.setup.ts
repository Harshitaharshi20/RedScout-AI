import '@testing-library/jest-dom'

// Mock framer-motion
jest.mock('framer-motion', () => {
  const React = require('react');
  return {
    motion: {
      div: ({ children, ...props }: any) => React.createElement('div', props, children),
      button: ({ children, ...props }: any) => React.createElement('button', props, children),
      span: ({ children, ...props }: any) => React.createElement('span', props, children),
      h1: ({ children, ...props }: any) => React.createElement('h1', props, children),
      h2: ({ children, ...props }: any) => React.createElement('h2', props, children),
      p: ({ children, ...props }: any) => React.createElement('p', props, children),
      nav: ({ children, ...props }: any) => React.createElement('nav', props, children),
      section: ({ children, ...props }: any) => React.createElement('section', props, children),
      li: ({ children, ...props }: any) => React.createElement('li', props, children),
      ul: ({ children, ...props }: any) => React.createElement('ul', props, children),
      svg: ({ children, ...props }: any) => React.createElement('svg', props, children),
      path: ({ children, ...props }: any) => React.createElement('path', props, children),
    },
    AnimatePresence: ({ children }: any) => children,
    useAnimation: () => ({ start: jest.fn(), stop: jest.fn() }),
  };
});

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // Deprecated
    removeListener: jest.fn(), // Deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});




