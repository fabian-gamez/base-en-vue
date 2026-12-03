
import { ref } from 'vue'

export const enLinea = ref(navigator.onLine)

window.addEventListener('online', () => {
    enLinea.value = true
})

window.addEventListener('offline', () => {
    enLinea.value = false
})
