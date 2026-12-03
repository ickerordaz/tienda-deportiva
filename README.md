# Catálogo de la tienda

Catálogo de ropa con pedidos por WhatsApp. Los datos (prendas, precios, tallas, stock, colores y fotos) se leen de una hoja de Google Sheets.

## Conectar la hoja

1. Sube `Catalogo-tienda.xlsx` a Google Drive y ábrelo con Google Sheets. Luego usa **Archivo → Guardar como Hoja de cálculo de Google**.
2. En la hoja nueva: **Compartir → Acceso general → Cualquier persona con el enlace → Lector**.
3. Copia el código del enlace, que está entre `/d/` y `/edit`:
   `https://docs.google.com/spreadsheets/d/ESTE_CODIGO/edit`
4. En `index.html`, busca `const SHEET_ID="";` y pega el código entre las comillas.
5. Sube los cambios a GitHub. Vercel publica la nueva versión sola.

## Dar permiso a otras personas

En la hoja: **Compartir → su correo → Editor**. Esa persona puede cambiar el catálogo, y para quitarle el permiso lo cambias a Lector o lo eliminas. En **Archivo → Historial de versiones** ves quién cambió qué.

## Fotos

- Las fotos de `img/` se pueden usar en la columna fotos así: `img/chamarra.jpg`.
- Para fotos nuevas, súbelas a Google Drive, compártelas como "Cualquier persona con el enlace" y pega el enlace en la columna **fotos**.
