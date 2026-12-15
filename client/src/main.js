import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.js'
import { i18n } from './i18n.js'
import { rise, letters, magnet } from './motion/index.js'
import './styles/base.css'

createApp(App)
  .use(i18n)
  .use(router)
  .directive('rise', rise)
  .directive('letters', letters)
  .directive('magnet', magnet)
  .mount('#app')
