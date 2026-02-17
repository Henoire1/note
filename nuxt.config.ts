// https://nuxt.com/docs/api/configuration/nuxt-config
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Tag from 'primevue/tag'
import Card from 'primevue/card'
import ConfirmDialog from 'primevue/confirmdialog'
import Toast from 'primevue/toast'


import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['./app/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },
  modules: [
    '@primevue/nuxt-module', '@prisma/nuxt'
  ],
 
})



