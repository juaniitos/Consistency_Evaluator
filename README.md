# ✅ Consistency Evaluator

Design system consistency checker - analyzes UI components to ensure 
they follow design system guidelines and brand standards.

## 🎯 Purpose

Automated tool to evaluate component consistency across:
- Color tokens
- Typography scales
- Spacing system
- Component props
- Accessibility standards

## 🛠️ Tech Stack

- TypeScript
- Node.js
- Design Tokens

## 🚀 Usage

\```bash
npm install
npm run evaluate -- --path ./components
\```

## 📊 Output Example

\```
✅ Colors: 98% consistent
⚠️  Typography: 85% consistent (3 violations)
✅ Spacing: 100% consistent
❌ Accessibility: 72% (5 components missing ARIA labels)
\```

---

*Built as part of Design System work at Banco Guayaquil*
