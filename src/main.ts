import { createApp } from 'vue'
import App from './App.vue'

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faUser, faUserSecret, faServer, faLock, faSpinner } from '@fortawesome/free-solid-svg-icons'
import { faFirefoxBrowser } from '@fortawesome/free-brands-svg-icons'
library.add(faUser, faUserSecret, faServer, faFirefoxBrowser, faLock, faSpinner)

// 粒子插件安装
import Particles from '@tsparticles/vue3'
import { loadSlim } from '@tsparticles/slim'
import { loadParticlesCollisionsInteraction } from '@tsparticles/interaction-particles-collisions'
import JsonViewer from 'vue3-json-viewer'
import 'vue3-json-viewer/dist/vue3-json-viewer.css'
import 'bulma/css/bulma.css'
import './assets/main.css'

const app = createApp(App)
app.component('font-awesome-icon', FontAwesomeIcon)

app.use(Particles, {
  async init(engine) {
    await loadSlim(engine)
    await loadParticlesCollisionsInteraction(engine)  // 支持 collisions 交互效果
  }
})

app.use(JsonViewer)

app.mount('#app')

