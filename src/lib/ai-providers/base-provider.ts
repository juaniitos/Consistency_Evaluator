import { AuditResult, DesignSystem } from "@/types/audit";

export abstract class AIProvider {
    protected name: string;
    protected config: any;

    constructor(name: string, config: any) {
        this.name = name;
        this.config = config;
    }

    abstract analyzeImage(
        imageBuffer: Buffer,
        pageUrl: string,
        designSystem: DesignSystem
    ): Promise<AuditResult>;

    protected generatePrompt(pageUrl: string, designSystem: DesignSystem): string {
        return `
        Actúa como un experto UI/UX Senior. Analiza detalladamente esta interfaz del Banco Guayaquil (${pageUrl}) y evalúa su consistencia con nuestro design system. IMPORTANTE: Realiza un análisis real de la imagen proporcionada, NO devuelvas el formato de ejemplo sin modificar.

        DESIGN SYSTEM DE REFERENCIA:
        ${JSON.stringify(designSystem, null, 2)}

        COMPONENTES WEB DE REFERENCIA:
        Los componentes web deben ser evaluados según el Design System de Cleo.DS para web disponible en Figma:
        ${designSystem.figma?.url || 'https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0'}

        IMPORTANTE SOBRE REFERENCIAS A FIGMA:
        1. NO te limites a proporcionar solo la URL general del sistema de diseño.
        2. DEBES navegar por el Cleo.DS en Figma para localizar los componentes específicos que estás evaluando.
        3. Proporciona URLs directas a los componentes específicos usando el formato: 
           https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?node-id=COMPONENT_ID_AQUÍ
        4. Estructura los paths de componentes siguiendo la jerarquía: "Categoría > Subcategoría > Componente" 
           (Por ejemplo: "Componentes > Botones > Primario").
        5. Proporciona siempre un nombre descriptivo para cada componente en el campo "name".
        
        ${designSystem.figma?.components ? `COMPONENTES DISPONIBLES EN EL SISTEMA DE DISEÑO:
        ${JSON.stringify(designSystem.figma.components, null, 2)}` : ''}

        CRITERIOS DE EVALUACIÓN:
        1. Colores: Analiza si los colores en la interfaz coinciden con la paleta del sistema de diseño. Identifica cualquier color incorrecto o inconsistente. Referencia la sección específica de colores en Figma.
        2. Tipografía: Evalúa si la familia de fuentes, tamaños y pesos son consistentes con el sistema de diseño. Referencia la sección específica de tipografía en Figma.
        3. Espaciado: Verifica si los márgenes y rellenos siguen el sistema de espaciado definido. Referencia la sección específica de espaciado en Figma.
        4. Componentes: Revisa si los componentes siguen el estándar del design system de Cleo.DS. Para cada tipo de componente encontrado en la interfaz:
           - Identifica el componente específico en el sistema de diseño de Figma
           - Evalúa la consistencia de implementación
           - Proporciona la referencia exacta a la sección de Figma donde se documenta ese componente
           - Tipos de componentes a verificar:
             * Botones: Estilos, tamaños, estados y variantes
             * Inputs: Formatos, estados, etiquetas y mensajes de error
             * Tarjetas: Estructura, sombras y padding
             * Navegación: Menús, tabs y breadcrumbs
             * Modales y diálogos: Estructura y comportamiento
        5. Iconografía: Determina si los iconos son coherentes con la librería del sistema. Referencia la sección específica de iconografía en Figma.

        IMPORTANTE: 
        - Tu respuesta debe ser un análisis REAL y detallado de la imagen proporcionada, con hallazgos específicos.
        - TODAS las respuestas, issues, recomendaciones y soluciones DEBEN estar escritas EXCLUSIVAMENTE EN ESPAÑOL.

        RESPONDE ÚNICAMENTE CON UN JSON CON ESTA ESTRUCTURA (sin texto adicional):
        {
            "overallScore": 0-100,
            "colorCompliance": {
                "score": 0-100, 
                "issues": ["Listado de problemas específicos encontrados EN ESPAÑOL"],
                "figmaReferences": [
                    {
                        "name": "Nombre de la paleta o conjunto de colores", 
                        "path": "Ruta en Figma (ej: 'Foundations > Colores > Primarios')", 
                        "url": "URL específica a esta sección en Figma si es posible"
                    }
                ]
            },
            "typographyScore": {
                "score": 0-100, 
                "issues": ["Listado de problemas específicos encontrados EN ESPAÑOL"],
                "figmaReferences": [
                    {
                        "name": "Nombre del estilo tipográfico", 
                        "path": "Ruta en Figma (ej: 'Foundations > Tipografía > Headings')", 
                        "url": "URL específica a esta sección en Figma si es posible"
                    }
                ]
            },
            "spacingAccuracy": {
                "score": 0-100, 
                "issues": ["Listado de problemas específicos encontrados EN ESPAÑOL"],
                "figmaReferences": [
                    {
                        "name": "Nombre del sistema de espaciado", 
                        "path": "Ruta en Figma (ej: 'Foundations > Spacing > Grid')", 
                        "url": "URL específica a esta sección en Figma si es posible"
                    }
                ]
            },
            "componentFidelity": {
                "score": 0-100, 
                "issues": ["Listado de problemas específicos encontrados EN ESPAÑOL"],
                "figmaReferences": [
                    {
                        "name": "Nombre del componente", 
                        "path": "Ruta en Figma (ej: 'Components > Buttons > Primary')", 
                        "url": "URL específica a esta sección en Figma si es posible",
                        "componentType": "Tipo de componente (button, input, card, etc.)"
                    }
                ]
            },
            "recommendations": [
                {
                    "priority": "high/medium/low", 
                    "issue": "Descripción del problema EN ESPAÑOL", 
                    "solution": "Solución recomendada EN ESPAÑOL",
                    "figmaReference": {
                        "name": "Nombre del componente/elemento a consultar", 
                        "path": "Ruta en Figma (ej: 'Components > Forms > Input > Error State')", 
                        "url": "URL específica a esta sección en Figma"
                    }
                }
            ]
        }`;
    }

    protected parseResponse(content: string, pageUrl: string): AuditResult {
        try {
            // Extraer JSON del contenido
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            let parsed;
            
            if (jsonMatch) {
                parsed = JSON.parse(jsonMatch[0]);
                // Verificar que no sea una respuesta que coincida con el ejemplo
                const isTemplateResponse = 
                    parsed.overallScore === 85 && 
                    parsed.colorCompliance?.score === 90 &&
                    parsed.typographyScore?.score === 80 &&
                    parsed.spacingAccuracy?.score === 85 &&
                    parsed.componentFidelity?.score === 90;
                
                if (isTemplateResponse) {
                    console.warn('La IA parece haber devuelto el ejemplo del prompt sin modificar');
                    // Forzar a que se note que es una respuesta de ejemplo
                    parsed.recommendations = [
                        {priority: 'high', issue: 'RESPUESTA AUTOMÁTICA', solution: 'La IA devolvió el ejemplo sin analizar la imagen'},
                        ...parsed.recommendations
                    ];
                }
            } else {
                // Fallback si no encuentra JSON
                parsed = {
                overallScore: 0,
                colorCompliance: { score: 0, issues: ['Error parsing response'], figmaReferences: [] },
                typographyScore: { score: 0, issues: ['Error parsing response'], figmaReferences: [] },
                spacingAccuracy: { score: 0, issues: ['Error parsing response'], figmaReferences: [] },
                componentFidelity: { score: 0, issues: ['Error parsing response'], figmaReferences: [] },
                recommendations: [{priority: 'high', issue: 'ERROR DE FORMATO', solution: 'La IA no respondió en formato JSON', figmaReference: null}]
                };
            }

            return {
                pageUrl,
                timestamp: new Date().toISOString(),
                aiProvider: this.name,
                overallScore: parsed.overallScore || 0,
                colorCompliance: {
                    score: parsed.colorCompliance?.score || 0, 
                    issues: parsed.colorCompliance?.issues || [],
                    figmaReferences: parsed.colorCompliance?.figmaReferences || []
                },
                typographyScore: {
                    score: parsed.typographyScore?.score || 0, 
                    issues: parsed.typographyScore?.issues || [],
                    figmaReferences: parsed.typographyScore?.figmaReferences || []
                },
                spacingAccuracy: {
                    score: parsed.spacingAccuracy?.score || 0, 
                    issues: parsed.spacingAccuracy?.issues || [],
                    figmaReferences: parsed.spacingAccuracy?.figmaReferences || []
                },
                componentFidelity: {
                    score: parsed.componentFidelity?.score || 0, 
                    issues: parsed.componentFidelity?.issues || [],
                    figmaReferences: parsed.componentFidelity?.figmaReferences || []
                },
                recommendations: parsed.recommendations ? parsed.recommendations.map((rec: any) => ({
                    priority: rec.priority || 'medium',
                    issue: rec.issue || '',
                    solution: rec.solution || '',
                    figmaReference: rec.figmaReference || null
                })) : [],
                rawContent: content
            };
        } catch (error) {
            console.error('Error parsing AI response:', error);
            return {
                pageUrl,
                timestamp: new Date().toISOString(),
                aiProvider: this.name,
                overallScore: 0,
                colorCompliance: { score: 0, issues: ['Parse error'], figmaReferences: [] },
                typographyScore: { score: 0, issues: ['Parse error'], figmaReferences: [] },
                spacingAccuracy: { score: 0, issues: ['Parse error'], figmaReferences: [] },
                componentFidelity: { score: 0, issues: ['Parse error'], figmaReferences: [] },
                recommendations: [],
                rawContent: content
            };
        }
    }
}