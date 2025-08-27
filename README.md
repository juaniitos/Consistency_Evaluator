# Consistency Evaluator

Una herramienta para evaluar la consistencia de interfaces de usuario con un sistema de diseño definido, utilizando IA.

## Características

- Análisis de capturas de pantalla de páginas web usando modelos de IA (OpenAI y Anthropic)
- Evaluación de consistencia con sistema de diseño
- Comparación con componentes de Figma
- Generación de reportes detallados

## Configuración

1. Clona el repositorio
2. Instala las dependencias: `npm install`
3. Copia el archivo `.env.example` a `.env.local` y rellena las variables de entorno necesarias:
   - Claves API para OpenAI y/o Anthropic
   - Configuración de Figma (API Key y URL del Design System)
   - Configuración de NextAuth

## Ejecución

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) con tu navegador para ver la aplicación.

## Tecnologías utilizadas

- Next.js
- TypeScript
- OpenAI API
- Anthropic API (Claude)
- Figma API

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
