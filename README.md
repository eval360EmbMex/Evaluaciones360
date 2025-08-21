# Ejecuta y despliega tu aplicación de AI Studio

Esto contiene todo lo que necesitas para ejecutar tu aplicación localmente.

## Ejecutar Localmente

**Prerequisitos:** Node.js

1.  Instala las dependencias:
    `npm install`
2.  Establece las siguientes variables de entorno en el archivo [.env.local](.env.local):
    *   `VITE_GEMINI_API_KEY`: Tu clave de API de Gemini.
    *   `VITE_SUPABASE_URL`: La URL de tu proyecto de Supabase.
    *   `VITE_SUPABASE_ANON_KEY`: La clave anónima (anon key) de tu proyecto de Supabase.
3.  Ejecuta la aplicación:
    `npm run dev`