---
name: "clean-frontend-dev"
description: "Clean frontend development skill following Google/ChatGPT/Quark minimal design. Invoke when building or improving React web apps."
---

# Clean Frontend Development

A frontend development skill that blends the design philosophy of Google, ChatGPT, and Quark Browser — clean, purposeful, and frictionless.

## Core Design Principles

### 1. Visual Minimalism (Google + Quark)
- **Remove all visual noise**: No decorative borders, gradients on backgrounds, or unnecessary shadows
- **Purposeful whitespace**: Generous padding/margin creates breathing room without waste
- **Single accent color**: One primary color (or subtle gradient) for CTAs only; everything else in neutral tones
- **Typography hierarchy**: Large, bold headings; regular body text; never more than 3 font sizes per view
- **Icon discipline**: Use icons sparingly — only when they add meaning beyond the label

### 2. ChatGPT-style Dark Mode
- **True dark background**: `#0a0a0f` or `#111827`, not gray
- **Subtle contrast**: Text at `#e2e8f0` on dark, never pure white `#ffffff`
- **Functional glassmorphism**: Glass only on cards/panels that need elevation; never everywhere
- **Soft borders**: `border-white/5` to `border-white/10`, never solid white borders
- **One accent glow**: Gradient button with subtle shadow only on primary CTA

### 3. Interaction Design
- **Instant feedback**: Every click, hover has an immediate visual response (200ms transitions max)
- **No loading spinners where avoidable**: Use skeleton loaders or optimistic updates
- **Micro-animations with purpose**: `translateY(2px)` on press, `translateY(-1px)` on hover
- **Error states**: Red border + icon + helper text, never just red text

## Project Stack Convention

This workspace uses:

| Concern | Technology |
|---------|-----------|
| Framework | React 18 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS 3 |
| State | Zustand |
| Icons | Lucide React |

### Component Patterns

#### Glass Card (for elevated panels)
```tsx
// src/components/GlassCard.tsx
// Use backdrop-filter: blur() + semi-transparent bg
// Variants: light (nav), default, heavy (main panels)
// Animation delay for staggered entrance
```

#### Tool Panel (for feature modules)
```tsx
// src/components/<ToolName>Tool.tsx
// Structure: Header → Input Zone → Output/Result Zone
// Always: Upload → Process → Result/Copy/Download
```

### State Management
```tsx
// Global (Zustand): App-level routing, theme
// Local (useState): Component-specific UI state
// NEVER mix concerns
```

## Code Style Rules

### File Structure
```
src/
  components/       # UI components (one file per component)
  stores/           # Zustand stores
  utils/            # Pure functions
  App.tsx           # Root — minimal logic here
  index.css         # Global styles, CSS vars, animations
```

### Naming
- Components: `PascalCase.tsx` (e.g., `PDFTool.tsx`)
- Stores: `camelCase.ts` (e.g., `appStore.ts`)
- Props interfaces: `ComponentNameProps`
- Event handlers: `handle<EventName>`

### CSS/Tailwind
- Use Tailwind utility classes directly in JSX
- Custom CSS only for: animations, custom properties, complex gradients
- No inline styles except dynamic values
- Responsive: `sm:` (640px) → `md:` (768px) → `lg:` (1024px)

## Performance Checklist

- [ ] `useCallback` on event handlers passed as props
- [ ] `useMemo` on expensive computations
- [ ] `URL.revokeObjectURL()` called on component unmount or cleanup
- [ ] No memory leaks from `setInterval` / `setTimeout` without cleanup
- [ ] Lazy loading for large dependencies (e.g., `pdfjs-dist` via `import()`)
- [ ] `alt` text on all images

## Accessibility Baseline

- All interactive elements have `:focus-visible` styles
- Color contrast ratio ≥ 4.5:1 for text
- Keyboard navigable (Tab, Enter, Escape)
- `aria-label` on icon-only buttons
- `role="status"` on dynamic content regions

## When to Invoke This Skill

Use this skill when:
- Building or improving a React web application
- Making UI/UX decisions about layout, color, or interaction
- Writing new React components
- Reviewing frontend code for design consistency
- Refactoring to reduce visual complexity while maintaining function
