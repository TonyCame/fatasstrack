# FatAssTrack Style Guide

## Design Philosophy

Sharp. Minimal. Industrial. No soft edges, no comfort, no fluff. Think spacecraft control panel meets luxury watch interface.

---

## Color Palette

```css
:root {
  /* Core */
  --bg-primary: #000000;
  --bg-secondary: #0a0a0a;
  --bg-card: #111111;
  
  /* Text */
  --text-primary: #ffffff;
  --text-secondary: #a0a0a0;
  --text-muted: #666666;
  
  /* Chrome/Silver (the signature look) */
  --chrome-light: #ffffff;
  --chrome-mid: #c0c0c0;
  --chrome-dark: #888888;
  --chrome-glow: rgba(255, 255, 255, 0.3);
  
  /* Functional accents (muted, not neon) */
  --accent-success: #4a7c59;    /* muted green */
  --accent-danger: #8b3a3a;     /* muted red */
  --accent-warning: #8b7355;    /* muted amber */
  --accent-water: #4a6a8b;      /* muted blue */
}
```

---

## Typography

```css
:root {
  --font-primary: 'Inter', 'Segoe UI', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Consolas', monospace;
  
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.5rem;
  --text-2xl: 2rem;
  --text-display: 3.5rem;
}

/* Use monospace for all numbers, timers, stats */
.timer, .stat-value, .calorie-count {
  font-family: var(--font-mono);
  letter-spacing: -0.02em;
}
```

---

## Buttons

### Base Button

```css
.btn {
  /* Shape: SHARP, not rounded */
  border-radius: 2px;
  padding: 12px 24px;
  
  /* Colors */
  background: var(--bg-primary);
  color: var(--text-primary);
  
  /* The chrome border with shine */
  border: 1px solid var(--chrome-mid);
  box-shadow: 
    inset 1px 1px 0 rgba(255, 255, 255, 0.25),
    inset -1px -1px 0 rgba(0, 0, 0, 0.4),
    0 0 8px rgba(255, 255, 255, 0.1);
  
  /* Typography */
  font-family: var(--font-primary);
  font-size: var(--text-sm);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  
  /* Interaction */
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn:hover {
  border-color: var(--chrome-light);
  box-shadow: 
    inset 1px 1px 0 rgba(255, 255, 255, 0.4),
    inset -1px -1px 0 rgba(0, 0, 0, 0.4),
    0 0 12px rgba(255, 255, 255, 0.2);
}

.btn:active {
  transform: scale(0.98);
  box-shadow: 
    inset -1px -1px 0 rgba(255, 255, 255, 0.25),
    inset 1px 1px 0 rgba(0, 0, 0, 0.4);
}
```

### Button Variants

```css
/* Primary action (e.g., Save, Submit) */
.btn-primary {
  background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 100%);
  border-color: var(--chrome-light);
}

/* Success (e.g., Start Work) */
.btn-success {
  border-color: var(--accent-success);
  color: var(--accent-success);
}
.btn-success:hover {
  box-shadow: 0 0 12px rgba(74, 124, 89, 0.3);
}

/* Danger (e.g., End Rest, Delete) */
.btn-danger {
  border-color: var(--accent-danger);
  color: var(--accent-danger);
}
.btn-danger:hover {
  box-shadow: 0 0 12px rgba(139, 58, 58, 0.3);
}
```

---

## Cards / Containers

```css
.card {
  background: var(--bg-card);
  border: 1px solid #222222;
  border-radius: 2px;
  padding: 24px;
  
  /* Subtle chrome edge on top */
  box-shadow: 
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 4px 20px rgba(0, 0, 0, 0.5);
}
```

---

## Inputs

```css
input, select, textarea {
  background: var(--bg-primary);
  border: 1px solid #333333;
  border-radius: 2px;
  padding: 12px 16px;
  color: var(--text-primary);
  font-family: var(--font-primary);
  font-size: var(--text-base);
  transition: all 0.15s ease;
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--chrome-mid);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.1);
}

input::placeholder {
  color: var(--text-muted);
}
```

---

## Background: Starfield

Pure black with subtle, scattered white stars. Not a galaxy, not space wallpaper — just hints of stars.

### CSS Implementation

```css
body {
  background-color: var(--bg-primary);
  min-height: 100vh;
  position: relative;
}

/* Stars via pseudo-element with radial gradients */
body::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
  background-image: 
    radial-gradient(1px 1px at 100px 50px, rgba(255,255,255,0.4), transparent),
    radial-gradient(1px 1px at 200px 150px, rgba(255,255,255,0.3), transparent),
    radial-gradient(1px 1px at 400px 80px, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 600px 200px, rgba(255,255,255,0.35), transparent),
    radial-gradient(1px 1px at 800px 100px, rgba(255,255,255,0.25), transparent),
    radial-gradient(1px 1px at 150px 300px, rgba(255,255,255,0.3), transparent),
    radial-gradient(1px 1px at 350px 400px, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 550px 350px, rgba(255,255,255,0.4), transparent),
    radial-gradient(1px 1px at 750px 450px, rgba(255,255,255,0.15), transparent),
    radial-gradient(1px 1px at 50px 500px, rgba(255,255,255,0.3), transparent),
    radial-gradient(1px 1px at 250px 550px, rgba(255,255,255,0.25), transparent),
    radial-gradient(1px 1px at 450px 600px, rgba(255,255,255,0.35), transparent),
    radial-gradient(1px 1px at 650px 520px, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 850px 580px, rgba(255,255,255,0.3), transparent),
    radial-gradient(1px 1px at 950px 250px, rgba(255,255,255,0.25), transparent),
    radial-gradient(1px 1px at 1050px 400px, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 1150px 150px, rgba(255,255,255,0.35), transparent),
    radial-gradient(1px 1px at 1000px 550px, rgba(255,255,255,0.15), transparent),
    radial-gradient(1px 1px at 300px 250px, rgba(255,255,255,0.2), transparent),
    radial-gradient(1px 1px at 700px 320px, rgba(255,255,255,0.3), transparent);
}
```

### Alternative: JavaScript Generated Stars

```javascript
function createStarfield(container, count = 80) {
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.cssText = `
      position: fixed;
      width: 1px;
      height: 1px;
      background: white;
      border-radius: 50%;
      opacity: ${Math.random() * 0.4 + 0.1};
      left: ${Math.random() * 100}vw;
      top: ${Math.random() * 100}vh;
      pointer-events: none;
      z-index: -1;
    `;
    container.appendChild(star);
  }
}

// Call on page load
createStarfield(document.body, 80);
```

---

## Food Entry Color Coding

```css
/* Border colors for food categories */
.food-entry--danger {
  border-left: 3px solid var(--accent-danger);
}

.food-entry--warning {
  border-left: 3px solid var(--accent-warning);
}

.food-entry--healthy {
  border-left: 3px solid var(--accent-success);
}

.food-entry--water {
  border-left: 3px solid var(--accent-water);
}
```

---

## Timer Display

```css
.timer-display {
  font-family: var(--font-mono);
  font-size: var(--text-display);
  font-weight: 300;
  letter-spacing: 0.05em;
  color: var(--text-primary);
  
  /* Subtle chrome text effect */
  text-shadow: 
    0 0 20px rgba(255, 255, 255, 0.1),
    0 1px 0 rgba(255, 255, 255, 0.1);
}
```

---

## Spacing Scale

```css
:root {
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
}
```

---

## Summary: The Rules

1. **No border-radius above 4px** — everything sharp
2. **No bright colors** — muted accents only
3. **No shadows for depth** — use subtle chrome/shine instead
4. **Monospace for numbers** — always
5. **Black background** — pure #000000
6. **Stars are subtle** — low opacity, small, scattered
7. **Chrome borders shine** — gradient or inset shadows
8. **Uppercase labels** — with letter-spacing
9. **Minimal hover effects** — just glow, no bounce or scale
10. **High contrast text** — white on black, no gray-on-gray

---

## Quick Reference: Copy-Paste Starter

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', system-ui, sans-serif;
  background: #000000;
  color: #ffffff;
  min-height: 100vh;
}

button {
  background: #000000;
  color: #ffffff;
  border: 1px solid #c0c0c0;
  border-radius: 2px;
  padding: 12px 24px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 
    inset 1px 1px 0 rgba(255,255,255,0.25),
    inset -1px -1px 0 rgba(0,0,0,0.4),
    0 0 8px rgba(255,255,255,0.1);
}

button:hover {
  border-color: #ffffff;
  box-shadow: 
    inset 1px 1px 0 rgba(255,255,255,0.4),
    inset -1px -1px 0 rgba(0,0,0,0.4),
    0 0 12px rgba(255,255,255,0.2);
}
```
