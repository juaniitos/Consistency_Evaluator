# Configuración del Token de API de Figma

Este documento explica cómo obtener y configurar un token de API de Figma para mejorar las referencias a componentes en el sistema de auditoría visual.

## Obtener un Token de API de Figma

1. Inicia sesión en tu cuenta de Figma.
2. Ve a la página de configuración de tu cuenta: https://www.figma.com/settings
3. Desplázate hacia abajo hasta la sección "Personal Access Tokens".
4. Haz clic en "Create a new personal access token".
5. Dale un nombre descriptivo a tu token (por ejemplo, "Audit System").
6. Copia el token generado. **¡IMPORTANTE!** Este token solo se mostrará una vez, así que asegúrate de guardarlo en un lugar seguro.

## Configurar el Token en la Aplicación

1. Crea un archivo `.env.local` en la raíz del proyecto si aún no existe.
2. Añade la siguiente línea al archivo:

```
FIGMA_API_KEY=tu_token_aquí
FIGMA_DESIGN_URL=https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0
```

3. Reinicia la aplicación para que los cambios surtan efecto.

## Beneficios de Usar el Token de API de Figma

Al configurar un token de API de Figma, el sistema de auditoría podrá:

1. **Acceder a componentes específicos**: Obtener información detallada sobre componentes, estilos y colores directamente desde Figma.
2. **Referencias precisas**: Generar URLs que apunten directamente a componentes específicos en tu sistema de diseño.
3. **Información actualizada**: Siempre tener acceso a la versión más reciente de tu sistema de diseño en Figma.
4. **Mejor contexto para la IA**: Proporcionar información más detallada a los modelos de IA para evaluar la consistencia con mayor precisión.

## Seguridad

- El token de API de Figma tiene acceso a todos tus archivos en Figma, así que mantenlo seguro.
- No compartas el archivo `.env.local` en repositorios públicos.
- Considera usar variables de entorno en tu plataforma de despliegue en lugar de archivos de configuración para entornos de producción.

## Permisos Necesarios

El token de API de Figma que generes necesita los siguientes permisos:
- Lectura de archivos (files:read)

## Solución de Problemas

Si enfrentas algún problema con la integración de Figma:

1. Verifica que el token sea válido y tenga los permisos correctos.
2. Asegúrate de que la URL del archivo de Figma sea correcta.
3. Consulta los logs del servidor para ver si hay errores específicos relacionados con la API de Figma.
