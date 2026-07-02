# Illyrian AI — Design System

## 1. Design Philosophy

Premium AI SaaS product aesthetic. Apple/OpenAI-level polish with glassmorphism, subtle depth, and buttery animations. Dark-mode first with an optional light mode.

---

## 2. Colors

### Dark Theme (Default)
- `--bg-primary`: #0a0a0f (deep charcoal)
- `--bg-secondary`: #12121a (card/sidebar background)
- `--bg-tertiary`: #1a1a26 (hover, elevated surfaces)
- `--bg-glass`: rgba(18, 18, 26, 0.7) (glass surfaces)
- `--border`: rgba(255, 255, 255, 0.06)
- `--border-hover`: rgba(255, 255, 255, 0.12)
- `--text-primary`: #f1f1f6
- `--text-secondary`: #9d9db0
- `--text-tertiary`: #6b6b80
- `--accent`: #8b5cf6 (purple-500)
- `--accent-hover`: #a78bfa (purple-400)
- `--accent-glow`: rgba(139, 92, 246, 0.3)
- `--user-bubble`: #8b5cf6
- `--ai-bubble`: #1a1a26
- `--success`: #22c55e
- `--warning`: #f59e0b
- `--error`: #ef4444

### Light Theme
- `--bg-primary`: #f8f8fc
- `--bg-secondary`: #ffffff
- `--bg-tertiary`: #f0f0f6
- `--bg-glass`: rgba(255, 255, 255, 0.8)
- `--border`: rgba(0, 0, 0, 0.08)
- `--border-hover`: rgba(0, 0, 0, 0.15)
- `--text-primary`: #0a0a0f
- `--text-secondary`: #5a5a6e
- `--text-tertiary`: #9d9db0
- `--accent`: #7c3aed (purple-600)
- `--accent-hover`: #6d28d9 (purple-700)
- `--accent-glow`: rgba(124, 58, 237, 0.2)
- `--user-bubble`: #7c3aed
- `--ai-bubble`: #ffffff

---

## 3. Typography

- **Font Family**: `Inter`, system-ui, -apple-system, sans-serif
- **Font for code**: `JetBrains Mono`, 'Fira Code', monospace

### Scale
| Token        | Size  | Weight       | Line Height |
|-------------|-------|-------------|-------------|
| `text-xs`   | 11px  | 500         | 1.2         |
| `text-sm`   | 13px  | 400/500/600 | 1.4         |
| `text-base` | 15px  | 400         | 1.5         |
| `text-lg`   | 17px  | 500/600     | 1.4         |
| `text-xl`   | 20px  | 600         | 1.3         |
| `text-2xl`  | 24px  | 600/700     | 1.2         |
| `text-3xl`  | 30px  | 700         | 1.15        |

---

## 4. Spacing

8px base grid:
| Token   | Pixels |
|---------|--------|
| `space-1` | 4px  |
| `space-2` | 8px  |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10`| 40px |
| `space-12`| 48px |
| `space-16`| 64px |

---

## 5. Border Radius

| Token      | Value  | Usage                    |
|-----------|--------|--------------------------|
| `radius-sm`  | 6px  | Small elements, inputs   |
| `radius-md`  | 10px | Cards, containers        |
| `radius-lg`  | 14px | Chat bubbles, modals     |
| `radius-xl`  | 20px | Large surfaces           |
| `radius-full`| 9999px | Pill buttons, avatars  |

---

## 6. Shadows

### Dark Theme
- `shadow-sm`: `0 1px 3px rgba(0,0,0,0.4)`
- `shadow-md`: `0 4px 12px rgba(0,0,0,0.5)`
- `shadow-lg`: `0 8px 32px rgba(0,0,0,0.6)`
- `shadow-glow`: `0 0 20px rgba(139,92,246,0.25)`

### Light Theme
- `shadow-sm`: `0 1px 3px rgba(0,0,0,0.06)`
- `shadow-md`: `0 4px 12px rgba(0,0,0,0.08)`
- `shadow-lg`: `0 8px 32px rgba(0,0,0,0.1)`
- `shadow-glow`: `0 0 20px rgba(124,58,237,0.15)`

### Blur
- `blur-xs`: `4px`
- `blur-sm`: `8px`
- `blur-md`: `16px`
- `blur-lg`: `24px`

---

## 7. Animations

### Timing
- Default: `200ms ease-out`
- Enter/exit: `300ms cubic-bezier(0.16, 1, 0.3, 1)`
- Heavy: `400ms cubic-bezier(0.16, 1, 0.3, 1)`

### Keyframes
- `fadeIn`: opacity 0→1
- `slideUp`: translateY(12px)→translateY(0) + fadeIn
- `slideInLeft`: translateX(-100%)→translateX(0)
- `scaleIn`: scale(0.95)→scale(1) + fadeIn
- `typingBounce`: scale animation for typing dots
- `pulseGlow`: box-shadow pulse on accent

---

## 8. Components

### Sidebar
- Width: 280px (open), 0px (closed)
- Background: `--bg-secondary`
- Border-right: `--border`
- Z-index: 40
- Transition: `300ms cubic-bezier(0.16, 1, 0.3, 1)`

### Top Bar
- Height: 56px
- Background: `--bg-glass` with `backdrop-filter: blur(16px)`
- Border-bottom: `--border`
- Z-index: 30

### Input Bar
- Background: `--bg-glass` with `backdrop-filter: blur(20px)`
- Border: `--border`
- Border-radius: `radius-lg` (14px)
- Shadow: `shadow-lg`
- Max width: 720px
- Margin: 0 auto

### Chat Bubbles
- User: `--user-bubble`, text white, `radius-lg` with `rounded-br-md`
- AI: `--ai-bubble`, `radius-lg` with `rounded-bl-md`
- Max width: 75%

### Buttons
- Primary: `--accent` bg, white text, `radius-sm`
- Ghost: transparent bg, `--text-secondary` text
- Icon: 36x36px, `radius-sm`, hover `--bg-tertiary`

---

## 9. Glassmorphism

Applied to overlay surfaces:
```
background: var(--bg-glass);
backdrop-filter: blur(16px);
-webkit-backdrop-filter: blur(16px);
border: 1px solid var(--border);
```

---

## 10. Breakpoints

- Mobile: < 640px
- Tablet: 640px — 1024px
- Desktop: > 1024px

---

## 11. Z-Index Scale

| Layer        | Value |
|-------------|-------|
| base        | 0     |
| dropdown    | 10    |
| sticky      | 20    |
| sidebar     | 40    |
| modal       | 50    |
| toast       | 60    |
