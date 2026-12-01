import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { pt } from 'vuetify/locale'

// Paleta oficial do projeto:
//   Beige #E3E7D3 | Silver #BDC2BF | Gray Olive #989C94 | Charcoal Brown #25291C
const tema = {
  dark: false,
  colors: {
    primary: '#25291C',
    'on-primary': '#E3E7D3',
    secondary: '#989C94',
    'on-secondary': '#25291C',
    background: '#E3E7D3',
    'on-background': '#25291C',
    surface: '#F2F4EA', // tom mais claro do Beige (derivado), para cards e barras
    'on-surface': '#25291C',
    error: '#B3412F',
    success: '#4F7A3A',
    warning: '#B7791F',
    info: '#5B7C8D',
  },
  variables: {
    'border-color': '#BDC2BF',
    'border-opacity': 1,
  },
}

export default createVuetify({
  components,
  directives,
  locale: { locale: 'pt', fallback: 'en', messages: { pt } },
  theme: {
    defaultTheme: 'prisma',
    themes: { prisma: tema },
  },
  // Padrões de TODAS as telas. Telas novas já nascem com o mesmo visual.
  defaults: {
    VBtn: { style: 'font-weight: 600;' },
    VCard: { rounded: 'lg', flat: true, border: true },
    VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
    VAlert: { rounded: 'lg' },
    VDataTableServer: { hover: true },
  },
})
