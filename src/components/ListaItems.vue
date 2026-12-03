
<script setup>
import { ref, onMounted, watch } from 'vue'
import { obtenerItems, eliminarItem } from '../services/api.js'
import { enLinea } from '../services/conexion.js'

const emit = defineEmits([
    'ver-detalle',
    'nuevo',
    'editar',
    'eliminado'
])

const items = ref([])
const meta = ref(null)
const busqueda = ref('')
const filtro = ref('')
const pagina = ref(1)
const cargando = ref(true)
const eliminando = ref(false)
const error = ref('')

async function cargarItems() {
    cargando.value = true
    error.value = ''

    try {
        const respuesta = await obtenerItems(
            filtro.value,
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

function buscar() {
    filtro.value = busqueda.value.trim()
    pagina.value = 1
    cargarItems()
}

function limpiarBusqueda() {
    busqueda.value = ''
    filtro.value = ''
    pagina.value = 1
    cargarItems()
}

function irAPagina(numero) {
    if (cargando.value) return

    pagina.value = numero
    cargarItems()
}

async function borrar(item) {
    if (!enLinea.value || eliminando.value) return

    const confirmado = window.confirm(
        `¿Eliminar "${item.name}"? Esta acción no se puede deshacer.`
    )

    if (!confirmado) return

    if (!enLinea.value) return

    eliminando.value = true
    error.value = ''

    try {
        await eliminarItem(item.id)

        if (items.value.length === 1 && pagina.value > 1) {
            pagina.value--
        }

        await cargarItems()
        emit('eliminado')
    } catch (e) {
        error.value = e.message
    } finally {
        eliminando.value = false
    }
}

watch(enLinea, (hayConexion) => {
    if (hayConexion) {
        cargarItems()
    }
})

onMounted(cargarItems)
</script>

<template>
    <h2>Mis items</h2>

    <button
        type="button"
        :disabled="!enLinea"
        @click="emit('nuevo')"
    >
        + Nuevo item
    </button>

    <p v-if="!enLinea">
        Para crear, editar o eliminar necesitas conexión.
    </p>

    <form @submit.prevent="buscar">
        <input
            v-model="busqueda"
            type="search"
            placeholder="Buscar por nombre"
        />

        <button type="submit" :disabled="cargando">
            Buscar
        </button>

        <button
            type="button"
            :disabled="cargando"
            @click="limpiarBusqueda"
        >
            Limpiar
        </button>
    </form>

    <p v-if="cargando">
        Cargando items...
    </p>

    <p v-if="error" role="alert">
        Error: {{ error }}
    </p>

    <p v-if="!cargando && !error && items.length === 0">
        No hay items para mostrar.
    </p>

    <table
        v-if="!cargando && items.length > 0"
        border="1"
    >
        <thead>
            <tr>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Acciones</th>
            </tr>
        </thead>

        <tbody>
            <tr v-for="item in items" :key="item.id">
                <td>{{ item.name }}</td>

                <td>
                    ${{ Number(item.price).toFixed(2) }}
                </td>

                <td>{{ item.quantity }}</td>

                <td>
                    <button
                        type="button"
                        @click="emit('ver-detalle', item.id)"
                    >
                        Ver detalle
                    </button>

                    <button
                        type="button"
                        :disabled="!enLinea"
                        @click="emit('editar', item)"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        :disabled="!enLinea || eliminando"
                        @click="borrar(item)"
                    >
                        Eliminar
                    </button>
                </td>
            </tr>
        </tbody>
    </table>

    <p v-if="!cargando && meta">
        <button
            type="button"
            :disabled="pagina <= 1 || cargando"
            @click="irAPagina(pagina - 1)"
        >
            Anterior
        </button>

        Página {{ meta.page }}
        de {{ meta.total_pages }}
        ({{ meta.total }} items)

        <button
            type="button"
            :disabled="pagina >= meta.total_pages || cargando"
            @click="irAPagina(pagina + 1)"
        >
            Siguiente
        </button>
    </p>
</template>
