# app.giwa-ia.com — wrapper del portal GIWA (Opción B)

Sirve el portal de demos de Apps Script bajo `https://app.giwa-ia.com` a pantalla
completa, enmascarando que está hecho con Apps Script. El apex `giwa-ia.com`
sigue en Google Sites; esto solo agrega el subdominio `app`.

## Cómo funciona
`index.html` es un iframe a 100vh que carga el `/exec` del portal. El navegador
solo muestra `app.giwa-ia.com`; la app corre dentro del iframe en el dominio de
Google, así que `google.script.run`, el login y la interactividad siguen ok.

App embebida (portal): deployment `AKfycbxz_…/exec` (ya tiene
`setXFrameOptionsMode(ALLOWALL)`). Para cambiar de app, editar el `src` del iframe.

## Setup (una sola vez)
1. **GitHub Pages:** este repo, Settings → Pages → Branch `main` /root.
2. **Custom domain:** el archivo `CNAME` (= `app.giwa-ia.com`) ya lo fija; GitHub
   emite el cert HTTPS solo.
3. **DNS** (en el proveedor de `giwa-ia.com`): agregar un registro
   `CNAME  app  →  <usuario>.github.io`  (NO tocar el apex/www, que van a Google Sites).
4. Esperar propagación + cert (minutos a ~horas). Probar `https://app.giwa-ia.com`.

## Límites
- "Ver código fuente" muestra el `src` apuntando a `script.google.com`. Oculta a
  la vista normal, suficiente para usuarios no técnicos.
- Es enmascaramiento de presentación, no de seguridad: el control de acceso lo
  maneja la propia app (el portal valida dominio @giwa-ia.com).
