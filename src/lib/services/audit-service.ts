import { AIFactory } from './ai-factory';
import { FigmaService } from './figma-service';
import { AuditResult, DesignSystem, AIProvider } from '@/types/audit';
import fs from 'fs';
import path from 'path';

export class AuditService {
  private static instance: AuditService;
  private designTokens: any;
  private figmaService: FigmaService | null = null;
  private figmaComponentHierarchy: any = null;
  private figmaFileKey: string | null = null;
  
  private constructor() {
    try {
      // Cargar tokens de diseño
      const tokensPath = path.join(process.cwd(), 'tokens.json');
      this.designTokens = JSON.parse(fs.readFileSync(tokensPath, 'utf-8'));
      console.log('Design tokens cargados correctamente');
      
      // Inicializar Figma service si hay API key
      const figmaApiKey = process.env.FIGMA_API_KEY;
      if (figmaApiKey) {
        this.figmaService = new FigmaService(figmaApiKey);
        
        // Extraer la clave del archivo Figma de la URL del sistema de diseño
        const figmaUrl = process.env.FIGMA_DESIGN_URL || 'https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web';
        this.figmaFileKey = this.figmaService.getFileKey(figmaUrl);
        
        if (this.figmaFileKey) {
          // Precargamos la jerarquía de componentes para tenerla disponible (async)
          this.loadFigmaComponentHierarchy();
        }
      }
    } catch (error) {
      console.error('Error al inicializar el servicio de auditoría:', error);
      this.designTokens = null;
    }
  }
  
  private async loadFigmaComponentHierarchy() {
    try {
      if (this.figmaService && this.figmaFileKey) {
        console.log('Cargando jerarquía de componentes de Figma...');
        this.figmaComponentHierarchy = await this.figmaService.buildComponentHierarchy(this.figmaFileKey);
        console.log('Jerarquía de componentes cargada:', Object.keys(this.figmaComponentHierarchy).length, 'componentes');
      }
    } catch (error) {
      console.error('Error al cargar la jerarquía de componentes de Figma:', error);
    }
  }

  static getInstance(): AuditService {
    if (!AuditService.instance) {
      AuditService.instance = new AuditService();
    }
    return AuditService.instance;
  }

  async analyzeImage(
    imageBuffer: Buffer,
    pageUrl: string,
    designSystem: DesignSystem | null,
    provider: AIProvider
  ): Promise<AuditResult> {
    const apiKey = this.getAPIKey(provider);
    const aiProvider = AIFactory.create(provider, apiKey);
    
    // Siempre usamos el sistema de diseño basado en tokens.json
    let tokenBasedDesignSystem = this.getDefaultDesignSystem();
    
    // Si tenemos información de Figma, la añadimos al sistema de diseño
    if (this.figmaComponentHierarchy) {
      tokenBasedDesignSystem = {
        ...tokenBasedDesignSystem,
        figma: {
          url: process.env.FIGMA_DESIGN_URL || 'https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web',
          fileKey: this.figmaFileKey,
          components: this.figmaComponentHierarchy
        }
      };
    }
    
    return await aiProvider.analyzeImage(imageBuffer, pageUrl, tokenBasedDesignSystem);
  }

  /**
   * Obtiene una URL específica para un tipo de componente en Figma
   * @param componentType El tipo de componente (button, input, card, etc.)
   * @param componentName Nombre opcional del componente específico
   * @returns URL al componente en Figma o null si no está disponible
   */
  async getComponentFigmaUrl(componentType: string, componentName?: string): Promise<string | null> {
    if (!this.figmaService || !this.figmaFileKey) {
      return process.env.FIGMA_DESIGN_URL || null;
    }
    
    try {
      // Intentar obtener una URL específica para este componente
      const specificUrl = await this.figmaService.getComponentUrl(
        this.figmaFileKey, 
        componentType, 
        componentName
      );
      
      // Si encontramos una URL específica, la devolvemos
      if (specificUrl) {
        return specificUrl;
      }
      
      // Si no, devolvemos la URL general del sistema de diseño
      return process.env.FIGMA_DESIGN_URL || null;
    } catch (error) {
      console.error('Error al obtener URL de componente:', error);
      return process.env.FIGMA_DESIGN_URL || null;
    }
  }

  private getAPIKey(provider: AIProvider): string {
    const key = provider === 'claude' 
      ? process.env.ANTHROPIC_API_KEY 
      : process.env.OPENAI_API_KEY;

    if (!key) {
      throw new Error(`API key not configured for ${provider}`);
    }

    return key;
  }

  getDefaultDesignSystem(): DesignSystem {
    // Si los tokens de diseño están disponibles, los usamos para crear el sistema de diseño
    if (this.designTokens) {
      try {
        return this.createDesignSystemFromTokens();
      } catch (error) {
        console.error('Error al crear sistema de diseño a partir de tokens:', error);
        // Si hay un error, devolvemos el sistema de diseño predeterminado como respaldo
      }
    }

    // Sistema de diseño predeterminado basado en tokens.json
    return {
      colors: {
        // Colores del brand según tokens.json
        primary: '#d2006e',       // Primary-light.primary
        secondary: '#9fdcee',     // Secondary-light.secondary
        success: '#24a148',       // Success-light.success-default
        warning: '#ffb400',       // Warning-light.warning-default
        danger: '#da1e28'         // Critical-light.critical-default
      },
      typography: {
          fontFamily: 'Nunito Sans, sans-serif',  // Typography/Web.Font family.font-family
          headingWeight: 700,
          bodyWeight: 400,
          fontSize: '',
          fontWeight: ''
      },
      spacing: {
          unit: 8,
          scale: [8, 16, 24, 32, 40, 48],
          small: '4px',
          medium: '8px',
          large: '16px'
      }
    };
  }

  private createDesignSystemFromTokens(): DesignSystem {
    // Extraemos los colores principales del archivo tokens.json
    const primaryColor = this.designTokens["Primitives/Main"]?.Primary?.["Primary-light"]?.primary?.value || '#d2006e';
    const secondaryColor = this.designTokens["Primitives/Main"]?.Secondary?.["Secondary-light"]?.secondary?.value || '#9fdcee';
    const successColor = this.designTokens["Success"]?.["Success-light"]?.["success-default"]?.value || '#24a148';
    const warningColor = this.designTokens["Warning"]?.["Warning-light"]?.["warning-default"]?.value || '#ffb400';
    const dangerColor = this.designTokens["Critical"]?.["Critical-light"]?.["critical-default"]?.value || '#da1e28';

    // Extrae información de tipografía
    const fontFamily = this.designTokens["Typography/Web"]?.["Font family"]?.["font-family"]?.value || 'Nunito Sans, sans-serif';
    const headingWeight = 700; // Valor predeterminado para encabezados
    const bodyWeight = 400; // Valor predeterminado para texto del cuerpo
    
    // Valores de espaciado predeterminados
    const spacingUnit = 8;
    const spacingScale = [8, 16, 24, 32, 40, 48];

    return {
      colors: {
        primary: primaryColor,
        secondary: secondaryColor,
        success: successColor,
        warning: warningColor,
        danger: dangerColor
      },
      typography: {
        fontFamily: fontFamily,
        headingWeight: headingWeight,
        bodyWeight: bodyWeight,
        fontSize: '',  // Valor por defecto
        fontWeight: '' // Valor por defecto
      },
      spacing: {
        unit: spacingUnit,
        scale: spacingScale,
        small: '4px',   // Valor por defecto
        medium: '8px',  // Valor por defecto
        large: '16px'   // Valor por defecto
      }
    };
  }
}