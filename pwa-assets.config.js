// Configuración para generar los íconos PNG de la PWA a partir de public/favicon.svg
// Se corre con: npm run iconos
import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  preset: {
    ...minimal2023Preset,
    // Ícono "maskable": Android lo recorta en círculo o en otras formas,
    // así que le dejamos margen y fondo azul para que el pin no se corte
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0.3,
      resizeOptions: { background: '#1e3fae' },
    },
    // Ícono para iPhone: también con fondo azul (iOS pone negro si es transparente)
    apple: {
      ...minimal2023Preset.apple,
      padding: 0.3,
      resizeOptions: { background: '#1e3fae' },
    },
  },
  images: ['public/favicon.svg'],
})
