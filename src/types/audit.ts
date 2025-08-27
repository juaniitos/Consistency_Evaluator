export interface AuditResult {
    pageUrl: string;
    timestamp: string;
    aiProvider: string;
    overallScore: number;
    colorCompliance: MetricScore;
    typographyScore: MetricScore;
    spacingAccuracy: MetricScore;
    componentFidelity: MetricScore;
    recommendations: Recommendation[];
    rawContent: string;
}

export interface FigmaReference {
    name: string;
    path: string;
    url?: string;
    componentType?: string;
}

export interface MetricScore {
    score: number;
    issues: string[];
    figmaReferences?: FigmaReference[];
}

export interface Recommendation {
    priority: 'high' | 'medium' | 'low';
    issue: string;
    solution: string;
    figmaReference?: FigmaReference;
}

export interface FigmaComponentInfo {
    id: string;
    type: string;
    path: string;
    url: string;
}

export interface DesignSystem {
    colors: {
        primary: string;
        secondary: string;
        success: string;
        warning: string;
        danger: string;
    };
    typography: {
        fontFamily: string;
        fontSize: string;
        fontWeight: string;
        headingWeight: number;
        bodyWeight: number;
    };
    spacing: {
        small: string;
        medium: string;
        large: string;
        unit: number;
        scale: number[];
    };
    figma?: {
        url: string;
        fileKey?: string | null;
        components?: {
            [key: string]: FigmaComponentInfo;
        };
    };
}

export type AIProvider = 'claude' | 'openai';