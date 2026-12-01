
<script setup>
import { ref, onMounted } from 'vue'
import { obtenerItems } from '../services/api.js'

// Evento para mostrar el detalle de un producto
const emit = defineEmits(['ver-detalle'])

// Variables
const items = ref([])
const meta = ref(null)
const busqueda = ref('')
const pagina = ref(1)
const cargando = ref(true)
const error = ref('')

// Consultar productos en Rubrika
async function cargarItems() {
    cargando.value = true
    error.value = ''

    try {
        const respuesta = await obtenerItems(
            busqueda.value,
            pagina.value
        )

        items.value = respuesta.data
        meta.value = respuesta.meta

    } catch (e) {
        error.value = e.message

    } finally {
        cargando.value = false
    }
}

// Buscar por nombre desde la página 1
function buscar() {
    pagina.value = 1
    cargarItems()
}

// Limpiar la búsqueda
function limpiarBusqueda() {
    busqueda.value = ''
    buscar()
}

// Cambiar de página
function irAPagina(numero) {
    pagina.value = numero
    cargarItems()
}

// Cargar los productos al abrir el componente
onMounted(cargarItems)
</script>

<template>
    <h2>Mis items</h2>

    <!-- Buscador -->
    <form @submit.prevent="buscar">
        <input
            v-model="busqueda"
            type="search"
            placeholder="Buscar por nombre"
        />

        <button type="submit">Buscar</button>

        <button
            type="button"
            @click="limpiarBusqueda"
        >
            Limpiar
        </button>
    </form>

    <!-- Estados -->
    <p v-if="cargando">Cargando items...</p>

    <p v-else-if="error">
        Error: {{ error }}
    </p>

    <p v-else-if="items.length === 0">
        No hay items para mostrar.
    </p>

    <!-- Tabla -->
    <template v-else>
        <table border="1">
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Cantidad</th>
                    <th>Acciones</th>
                </tr>
            </thead>

            <tbody>
                <tr
                    v-for="item in items"
                    :key="item.id"
                >
                    <td>{{ item.name }}</td>

                    <td>
                        ${{ Number(item.price).toFixed(2) }}
                    </td>

                    <td>{{ item.quantity }}</td>

                    <td>
                        <button
                            @click="emit('ver-detalle', item.id)"
                        >
                            Ver detalle
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- Paginación -->
        <p v-if="meta">
            <button
                :disabled="pagina <= 1"
                @click="irAPagina(pagina - 1)"
            >
                Anterior
            </button>

            Página {{ meta.page }}
            de {{ meta.total_pages }}
            ({{ meta.total }} items)

            <button
                :disabled="pagina >= meta.total_pages"
                @click="irAPagina(pagina + 1)"
            >
                Siguiente
            </button>
        </p>
    </template>
</template>
