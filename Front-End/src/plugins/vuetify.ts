import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

// Paleta oficial do projeto:
//   Beige #E3E7D3 | Silver #BDC2BF | Gray Olive #989C94 | Charcoal Brown #25291C
// Para trocar a identidade visual do sistema inteiro, edite só este bloco.
const tema = {
  dark: false,
  colors: {
    primary: '#25291C', // Charcoal Brown
    'on-primary': '#E3E7D3', // texto sobre primary
    secondary: '#989C94', // Gray Olive
    'on-secondary': '#25291C',
    background: '#E3E7D3', // Beige
    'on-background': '#25291C',
    surface: '#F2F4EA', // tom mais claro do Beige (derivado), para cards e barras
    'on-surface': '#25291C',
    // status (derivados, em tons terrosos que combinam com a paleta)
    error: '#B3412F',
    success: '#4F7A3A',
    warning: '#B7791F',
    info: '#5B7C8D',
  },
  variables: {
    'border-color': '#BDC2BF', // Silver
    'border-opacity': 1,
  },
}

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'prisma',
    themes: { prisma: tema },
  },
  defaults: {
    VBtn: { style: 'text-transform: none; letter-spacing: normal;' },
  },
})