// En Next.js, podemos usar fetch directamente sin necesidad de importarlo
import { FigmaComponentInfo } from '@/types/audit';

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  absoluteBoundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  children?: FigmaNode[];
  componentId?: string;
  componentSetId?: string;
  style?: any;
  fills?: any[];
}

export interface FigmaFile {
  name: string;
  lastModified: string;
  thumbnailUrl: string;
  version: string;
  document: FigmaNode;
  components: {
    [key: string]: {
      name: string;
      description: string;
      key: string;
    };
  };
  styles: {
    [key: string]: {
      name: string;
      description: string;
      key: string;
    };
  };
}

export interface FigmaComponentSet {
  name: string;
  description: string;
  key: string;
}

export class FigmaService {
  private apiKey: string;
  private baseUrl = 'https://api.figma.com/v1';
  private fileCache: Map<string, FigmaFile> = new Map();

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getFile(fileKey: string): Promise<FigmaFile> {
    // Usar caché si ya hemos obtenido este archivo previamente
    if (this.fileCache.has(fileKey)) {
      return this.fileCache.get(fileKey) as FigmaFile;
    }

    const response = await fetch(`${this.baseUrl}/files/${fileKey}`, {
      headers: {
        'X-Figma-Token': this.apiKey
      }
    });

    if (!response.ok) {
      throw new Error(`Error fetching Figma file: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as FigmaFile;
    this.fileCache.set(fileKey, data);
    return data;
  }

  async getComponentByName(fileKey: string, componentName: string): Promise<FigmaNode | null> {
    const file = await this.getFile(fileKey);
    
    const findComponentByName = (node: FigmaNode): FigmaNode | null => {
      if (node.name.toLowerCase() === componentName.toLowerCase() && 
          (node.type === 'COMPONENT' || node.type === 'INSTANCE')) {
        return node;
      }

      if (node.children) {
        for (const child of node.children) {
          const found = findComponentByName(child);
          if (found) return found;
        }
      }

      return null;
    };

    return findComponentByName(file.document);
  }

  async getColorStyles(fileKey: string): Promise<any[]> {
    const file = await this.getFile(fileKey);
    const colorStyles: any[] = [];

    for (const styleId in file.styles) {
      const style = file.styles[styleId];
      if (style.name.toLowerCase().includes('color') || 
          style.description.toLowerCase().includes('color')) {
        colorStyles.push(style);
      }
    }

    return colorStyles;
  }

  async getTypographyStyles(fileKey: string): Promise<any[]> {
    const file = await this.getFile(fileKey);
    const typographyStyles: any[] = [];

    for (const styleId in file.styles) {
      const style = file.styles[styleId];
      if (style.name.toLowerCase().includes('text') || 
          style.name.toLowerCase().includes('font') ||
          style.name.toLowerCase().includes('typography') ||
          style.description.toLowerCase().includes('text') ||
          style.description.toLowerCase().includes('font') ||
          style.description.toLowerCase().includes('typography')) {
        typographyStyles.push(style);
      }
    }

    return typographyStyles;
  }

  getFileKey(figmaUrl: string): string | null {
    // Extraer la clave del archivo de la URL de Figma
    const matches = figmaUrl.match(/file\/([^\/\?]+)/);
    if (matches && matches[1]) {
      return matches[1];
    }
    
    // Intentar con el formato de URL de diseño
    const designMatches = figmaUrl.match(/design\/([^\/\?]+)/);
    if (designMatches && designMatches[1]) {
      return designMatches[1];
    }
    
    return null;
  }

  async buildComponentHierarchy(fileKey: string): Promise<Record<string, FigmaComponentInfo>> {
    const file = await this.getFile(fileKey);
    const hierarchy: Record<string, FigmaComponentInfo> = {};

    const processNode = (node: FigmaNode, path: string[] = []) => {
      // Si es una página o un frame que podría contener componentes
      if (node.type === 'CANVAS' || node.type === 'FRAME' || node.type === 'GROUP') {
        const currentPath = [...path, node.name];
        
        if (node.children) {
          node.children.forEach(child => {
            processNode(child, currentPath);
          });
        }
      }
      
      // Si es un componente o una instancia de componente
      if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET' || node.type === 'INSTANCE') {
        const fullPath = [...path, node.name].join(' > ');
        
        // Construir la URL que apunta directamente al componente específico
        const designUrl = process.env.FIGMA_DESIGN_URL || '';
        let componentUrl;
        
        // Si tenemos una URL de diseño, intentamos mantener ese formato pero añadiendo el node-id
        if (designUrl.includes('design/')) {
          componentUrl = `${designUrl.split('?')[0]}?node-id=${encodeURIComponent(node.id)}`;
        } else {
          // Fallback al formato de URL de archivo
          componentUrl = `https://www.figma.com/file/${fileKey}?node-id=${encodeURIComponent(node.id)}`;
        }
        
        hierarchy[node.name] = {
          id: node.id,
          type: node.type,
          path: fullPath,
          url: componentUrl
        };
      }
    };

    processNode(file.document);
    return hierarchy;
  }
  
  /**
   * Busca una URL de Figma para un tipo específico de componente
   * @param componentType El tipo de componente a buscar (button, input, card, etc.)
   * @param componentName Nombre opcional del componente específico
   * @returns URL que apunta al componente en Figma o null si no se encuentra
   */
  async getComponentUrl(fileKey: string, componentType: string, componentName?: string): Promise<string | null> {
    if (!this.apiKey || !fileKey) return null;
    
    try {
      const hierarchy = await this.buildComponentHierarchy(fileKey);
      
      // Primero intentamos encontrar el componente específico por nombre si se proporciona
      if (componentName) {
        const exactMatch = hierarchy[componentName];
        if (exactMatch) {
          return exactMatch.url;
        }
      }
      
      // Buscar por tipo de componente (buscando coincidencias parciales en nombres o rutas)
      const typeMatches = Object.values(hierarchy).filter((comp) => {
        const compNameLower = comp.path.toLowerCase();
        const typeToFind = componentType.toLowerCase();
        return compNameLower.includes(typeToFind);
      });
      
      // Si encontramos coincidencias, devolvemos la primera
      if (typeMatches.length > 0) {
        return typeMatches[0].url;
      }
      
      // Si no hay coincidencias, devolvemos null
      return null;
    } catch (error) {
      console.error('Error al buscar URL de componente:', error);
      return null;
    }
  }
}
