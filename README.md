# Una playlist para Laura

Proyecto React + Vite para una página romántica tipo carta antigua con cassette y reproductor de Spotify.

## Datos incluidos

- Nombre: Laura
- Título: Una playlist para ti
- Fecha de acceso: `23/08/2025`
- Playlist: `https://open.spotify.com/playlist/1kFH0MRExrAeh1RCn1sFoU`

## Cómo probar en tu PC

```bash
npm install
npm run dev
```

Abre la dirección que te muestre Vite.

## Cómo subir a GitHub Pages

1. Crea un repositorio en GitHub, por ejemplo: `playlist-laura`.
2. Sube estos archivos al repositorio.
3. En la terminal, dentro del proyecto:

```bash
npm install
npm run deploy
```

4. En GitHub, entra a:
   - Settings
   - Pages
   - Source: Deploy from a branch
   - Branch: `gh-pages`
   - Folder: `/root`

5. Guarda y abre el enlace que GitHub Pages te muestre.

## Dónde editar textos

Abre `src/App.jsx`.

Puedes cambiar:
- El nombre Laura
- El título
- La carta inicial
- La carta final
- Las fechas válidas
- El enlace de Spotify

## Nota sobre Spotify

Este proyecto usa Spotify Embed/iFrame API. Los controles de play, pausa y reinicio funcionan con el reproductor incrustado. Para pasar o retroceder canción, usa los controles oficiales del reproductor de Spotify.

No pongas usuario, contraseña, client secret ni tokens de Spotify en este proyecto, porque GitHub Pages publica el código.
