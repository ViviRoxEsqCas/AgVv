# AgVv — escritorio romántico interactivo

Sitio estático (HTML, CSS y JavaScript). No necesita base de datos, dependencias ni servicios de pago.

## Aplicar el PATCH

En la raíz del proyecto original (commit `Inicio: Solo diseño`):

```bash
git apply --check agvv-funcionalidad.patch
git apply agvv-funcionalidad.patch
git add -A
git commit -m "Chat por horario, reproductor y notificaciones"
git push
```

Usa `git apply` (no el comando `patch`): el parche también mueve los MP3.

## Probar en tu computadora

No abras `index.html` con doble clic: los JSON necesitan un servidor.

```bash
npx http-server . -c-1
```

(`python3 -m http.server` también sirve, pero no permite adelantar las canciones.)

## Publicar en Render (gratis)

1. En Render: **New → Static Site** y conecta el repositorio de GitHub.
2. Build Command: vacío. Publish Directory: `.`
3. **Create Static Site**.

`render.yaml` es opcional (para crear el sitio como *Blueprint*); también define el caché.
Las cabeceras del archivo no se aplican si creas el sitio a mano.
El plan gratuito tiene un límite mensual de transferencia: revísalo en render.com/pricing.

## Estructura de contenido

```
data/
  conversaciones/index.json      horario y orden de las conversaciones
  conversaciones/NNN-nombre.json un guion por archivo
  musica/conversaciones.json     canciones que se pueden enviar en el chat
  musica/especiales.json         playlist fuera de horario
  mensajes.json                  burbujas del escritorio y notificaciones
  fondos.json                    fondos y minutos entre cambios
assets/
  musica/conversaciones/<GRUPO>/ MP3 u OGG
  musica/especiales/<GRUPO>/     MP3 u OGG
  music/<GRUPO>.png              portada del grupo
  wallpapers/                    fondos
```

## Agregar una conversación

1. Crea `data/conversaciones/005-mi-titulo.json`:

```json
{
  "id": "005-mi-titulo",
  "titulo": "Mi título",
  "mensajes": [
    { "id": "m01", "hora": "20:15", "de": "love", "texto": "Hola." },
    { "id": "m02", "hora": "20:19", "de": "me", "texto": "Aquí estoy." },
    { "id": "m03", "hora": "21:40", "de": "love", "cancion": "esta-noche" }
  ]
}
```

2. Añade `"005-mi-titulo.json"` al final de `conversaciones` en `index.json`.

| Campo | Regla |
|---|---|
| `id` (conversación) | Único. No lo cambies después de publicarlo. |
| `id` (mensaje) | Único dentro del archivo. No lo cambies después de publicarlo. |
| `hora` | Hora de La Paz, entre `20:00` y `02:59`, en orden (las de madrugada van al final). |
| `de` | `"love"` (izquierda) o `"me"` (derecha). |
| `texto` / `cancion` | Uno de los dos. `cancion` es el `id` de una canción. |

Para un ritmo natural: grupos de respuestas con 1–5 minutos entre sí y pausas de 20–60 minutos.

## Agregar canciones

1. Copia el audio a `assets/musica/conversaciones/<GRUPO>/` o `assets/musica/especiales/<GRUPO>/`.
   Evita tildes, ñ y espacios en los nombres de archivo. MP3 es lo más compatible (OGG falla en algunos iPhone).
2. Copia la portada a `assets/music/<GRUPO>.png`.
3. Añade la entrada en `data/musica/conversaciones.json` o `especiales.json`:

```json
{
  "id": "nombre-unico",
  "titulo": "Título visible",
  "artista": "Artista",
  "archivo": "assets/musica/conversaciones/GRUPO/Archivo.mp3",
  "portada": "assets/music/GRUPO.png"
}
```

## Cómo se comporta

- El chat funciona de 20:00 a 03:00 (America/La_Paz), según el reloj del dispositivo.
- Cada noche corresponde a **una** conversación, en el orden de `index.json`. Se asigna la primera noche
  en que se visita la página; las noches sin visita no consumen conversaciones.
- Lo que quedó pendiente se reproduce mensaje por mensaje al volver dentro del horario.
  Si era de una noche anterior, después empieza la conversación de esta noche.
- Cuando se acaban las conversaciones no llegan mensajes nuevos hasta que agregues otra.
- Fuera de horario el chat no se abre y se ofrece la playlist especial.
- La canción enviada en el chat suena una vez. Desde el reproductor o la tarjeta se puede repetir siempre.
- El aviso del concierto aparece cuando todas las canciones (ambas listas) han sonado hasta el final.
- Lo que se escribe en la barra del chat se guarda en el historial; nadie responde automáticamente.
- El progreso se guarda en cada navegador. No se comparte entre dispositivos, y se pierde al borrar
  los datos del sitio o en modo incógnito.

### Reiniciar el progreso (para pruebas)

En la consola del navegador:

```js
localStorage.removeItem("agvv.chat.v1");
localStorage.removeItem("agvv.player.v1");
location.reload();
```
