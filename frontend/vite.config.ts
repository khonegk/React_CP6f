import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // этот адрес указан в FRONTEND_URL бэкенда (CORS), поэтому порт фиксированный
    strictPort: true, // если порт занят, Vite не выбирает другой, а сообщает об ошибке
  },
})
