
<script setup>
import { ref, onMounted } from 'vue'
import { obtenerItems, eliminarItem } from '../services/api.js'
import { enLinea } from '../services/conexion.js'
import { guardarPendiente } from '../services/sincronizacion.js'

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

const moneda = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
})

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
    if (cargando.value || numero < 1) return

    pagina.value = numero
    cargarItems()
}

async function borrar(item) {
    if (eliminando.value) return

    const confirmado = window.confirm(
        `¿Eliminar "${item.name}"? Esta acción no se puede deshacer cuando se envíe al servidor.`
    )

    if (!confirmado) return

    eliminando.value = true
    error.value = ''

    try {
        if (!enLinea.value) {
            await guardarPendiente(
                'eliminar',
                item.id,
                { name: item.name }
            )

            items.value = items.value.filter(
                i => i.id !== item.id
            )

            emit('eliminado')
            return
        }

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

onMounted(cargarItems)
</script>

<template>
    <section class="inventario-panel">
        <div class="inventario-encabezado">
            <div>
                <span class="seccion-etiqueta">
                    ADMINISTRACIÓN DE PRODUCTOS
                </span>

                <h2>Inventario de productos</h2>

                <p>
                    Consulta, administra y organiza tus artículos.
                </p>
            </div>

            <button
                type="button"
                class="boton-nuevo"
                @click="emit('nuevo')"
            >
                <span class="simbolo-mas">+</span>
                Nuevo producto
            </button>
        </div>

        <div v-if="!enLinea" class="estado-offline">
            <span class="estado-offline-icono">!</span>

            <span>
                Estás sin conexión. Los cambios que realices
                se guardarán para sincronizarlos después.
            </span>
        </div>

        <div class="inventario-herramientas">
            <form
                class="formulario-busqueda"
                @submit.prevent="buscar"
            >
                <div class="campo-busqueda">
                    <span class="icono-buscar">⌕</span>

                    <input
                        v-model="busqueda"
                        type="search"
                        placeholder="Buscar producto por nombre..."
                        aria-label="Buscar producto por nombre"
                    />
                </div>

                <button
                    type="submit"
                    class="boton-buscar"
                    :disabled="cargando"
                >
                    Buscar
                </button>

                <button
                    type="button"
                    class="boton-limpiar"
                    :disabled="cargando"
                    @click="limpiarBusqueda"
                >
                    Limpiar
                </button>
            </form>

            <div v-if="meta" class="contador-resultados">
                {{ meta.total }} productos
            </div>
        </div>

        <div v-if="cargando" class="estado-tabla">
            <div class="indicador-carga"></div>
            Cargando productos...
        </div>

        <div v-if="error" class="error-tabla" role="alert">
            <strong>Error al consultar los productos</strong>
            <p>{{ error }}</p>

            <button type="button" @click="cargarItems">
                Reintentar
            </button>
        </div>

        <div
            v-if="!cargando && !error && items.length === 0"
            class="estado-tabla"
        >
            No se encontraron productos.
        </div>

        <div
            v-if="!cargando && items.length > 0"
            class="tabla-contenedor"
        >
            <table class="tabla-inventario">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Precio</th>
                        <th>Existencias</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    <tr
                        v-for="item in items"
                        :key="item.id"
                    >
                        <td>
                            <div class="producto-celda">
                                <div class="producto-icono">
                                    ▣
                                </div>

                                <div class="producto-informacion">
                                    <strong>{{ item.name }}</strong>
                                    <small>ID: {{ item.id }}</small>
                                </div>
                            </div>
                        </td>

                        <td>
                            <span class="precio-producto">
                                {{ moneda.format(Number(item.price)) }}
                            </span>
                        </td>

                        <td>
                            <span
                                class="etiqueta-stock"
                                :class="{
                                    'stock-agotado': Number(item.quantity) === 0,
                                    'stock-bajo': Number(item.quantity) > 0 && Number(item.quantity) <= 5
                                }"
                            >
                                {{ item.quantity }} unidades
                            </span>
                        </td>

                        <td>
                            <div class="acciones-producto">
                                <button
                                    type="button"
                                    class="accion-ver"
                                    @click="emit('ver-detalle', item.id)"
                                >
                                    Ver detalle
                                </button>

                                <button
                                    type="button"
                                    class="accion-editar"
                                    @click="emit('editar', item)"
                                >
                                    Editar
                                </button>

                                <button
                                    type="button"
                                    class="accion-eliminar"
                                    :disabled="eliminando"
                                    @click="borrar(item)"
                                >
                                    Eliminar
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-if="!cargando && meta" class="inventario-paginacion">
            <span>
                Página {{ meta.page }} de {{ meta.total_pages }}
                · {{ meta.total }} productos
            </span>

            <div class="paginacion-botones">
                <button
                    type="button"
                    :disabled="pagina <= 1 || cargando"
                    @click="irAPagina(pagina - 1)"
                >
                    ← Anterior
                </button>

                <span class="pagina-actual">{{ pagina }}</span>

                <button
                    type="button"
                    :disabled="pagina >= meta.total_pages || cargando"
                    @click="irAPagina(pagina + 1)"
                >
                    Siguiente →
                </button>
            </div>
        </div>
    </section>
</template>

<style scoped>
.inventario-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 3px 15px rgba(15,23,42,.04);
}

.inventario-encabezado {
    padding: 26px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
}

.seccion-etiqueta {
    color: #2563eb;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1px;
}

.inventario-encabezado h2 {
    color: #172b4d;
    font-size: 23px;
    margin: 5px 0;
}

.inventario-encabezado p {
    font-size: 13px;
    color: #64748b;
    margin: 0;
}

.boton-nuevo {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    white-space: nowrap;
    background: #2563eb;
    border-color: #2563eb;
}

.simbolo-mas {
    font-size: 20px;
    line-height: 1;
}

.estado-offline {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 18px;
    margin: 0 26px 20px;
    border: 1px solid #fde68a;
    border-radius: 10px;
    background: #fffbeb;
    color: #92400e;
    font-size: 13px;
}

.estado-offline-icono {
    display: grid;
    place-items: center;
    width: 23px;
    height: 23px;
    background: #fbbf24;
    color: #78350f;
    border-radius: 50%;
    font-weight: 800;
    flex-shrink: 0;
}

.inventario-herramientas {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding: 20px 26px;
    background: #f8fafc;
    border-top: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
}

.formulario-busqueda {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    margin: 0;
}

.campo-busqueda {
    position: relative;
    flex: 1;
    max-width: 370px;
    margin: 0;
}

.campo-busqueda input {
    width: 100%;
    padding: 11px 14px 11px 38px;
    border: 1px solid #cbd5e1;
    border-radius: 9px;
    background: #ffffff;
}

.icono-buscar {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 22px;
    color: #64748b;
    pointer-events: none;
}

.boton-buscar,
.boton-limpiar {
    margin: 0;
}

.boton-limpiar {
    background: #ffffff;
    color: #475569;
    border-color: #cbd5e1;
}

.boton-limpiar:hover:not(:disabled) {
    background: #f1f5f9;
}

.contador-resultados {
    color: #64748b;
    font-size: 13px;
    white-space: nowrap;
}

.tabla-contenedor {
    overflow-x: auto;
}

.tabla-inventario {
    width: 100%;
    border: none;
    border-collapse: collapse;
    margin: 0;
    box-shadow: none;
    border-radius: 0;
    display: table;
}

.tabla-inventario thead {
    background: #f8fafc;
}

.tabla-inventario th {
    color: #64748b;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: .4px;
    padding: 15px 20px;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
}

.tabla-inventario td {
    padding: 15px 20px;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: middle;
}

.tabla-inventario tr:last-child td {
    border-bottom: none;
}

.producto-celda {
    display: flex;
    align-items: center;
    gap: 12px;
}

.producto-icono {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    background: #eff6ff;
    color: #2563eb;
    border-radius: 10px;
    font-size: 21px;
    flex-shrink: 0;
}

.producto-informacion {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 125px;
}

.producto-informacion strong {
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
    overflow-wrap: anywhere;
}

.producto-informacion small {
    color: #94a3b8;
    font-size: 11px;
}

.precio-producto {
    font-weight: 700;
    color: #334155;
    font-size: 13px;
    white-space: nowrap;
}

.etiqueta-stock {
    display: inline-block;
    background: #dcfce7;
    color: #166534;
    border-radius: 20px;
    padding: 5px 11px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
}

.stock-bajo {
    background: #fef3c7;
    color: #92400e;
}

.stock-agotado {
    background: #fee2e2;
    color: #b91c1c;
}

.acciones-producto {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
}

.acciones-producto button {
    border-radius: 7px;
    padding: 8px 11px;
    font-size: 11px;
    margin: 0;
    white-space: nowrap;
}

.accion-ver {
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
}

.accion-ver:hover:not(:disabled) {
    background: #dbeafe;
}

.accion-editar {
    background: #fff7ed;
    color: #c2410c;
    border: 1px solid #fed7aa;
}

.accion-editar:hover:not(:disabled) {
    background: #ffedd5;
}

.accion-eliminar {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
}

.accion-eliminar:hover:not(:disabled) {
    background: #fee2e2;
}

.inventario-paginacion {
    padding: 18px 26px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
}

.inventario-paginacion > span {
    color: #64748b;
    font-size: 12px;
}

.paginacion-botones {
    display: flex;
    align-items: center;
    gap: 8px;
}

.paginacion-botones button {
    background: #ffffff;
    color: #334155;
    border: 1px solid #cbd5e1;
    margin: 0;
}

.paginacion-botones button:hover:not(:disabled) {
    background: #f1f5f9;
}

.pagina-actual {
    background: #eff6ff;
    color: #2563eb;
    border-radius: 7px;
    padding: 7px 12px;
    font-size: 13px;
    font-weight: 700;
}

.estado-tabla {
    padding: 45px 20px;
    text-align: center;
    color: #64748b;
    font-size: 14px;
}

.indicador-carga {
    width: 28px;
    height: 28px;
    border: 3px solid #dbeafe;
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: girar .7s linear infinite;
    margin: 0 auto 15px;
}

.error-tabla {
    background: #fef2f2;
    color: #b91c1c;
    padding: 20px;
}

.error-tabla p {
    color: inherit;
}

@keyframes girar {
    to {
        transform: rotate(360deg);
    }
}

@media (max-width: 850px) {
    .inventario-encabezado {
        flex-direction: column;
        align-items: stretch;
    }

    .inventario-herramientas {
        flex-direction: column;
        align-items: stretch;
    }

    .campo-busqueda {
        max-width: none;
    }

    .inventario-paginacion {
        flex-wrap: wrap;
    }
}

@media (max-width: 520px) {
    .inventario-encabezado,
    .inventario-herramientas,
    .inventario-paginacion {
        padding: 18px;
    }

    .formulario-busqueda {
        flex-wrap: wrap;
    }

    .campo-busqueda {
        flex-basis: 100%;
    }

    .tabla-inventario th,
    .tabla-inventario td {
        padding: 12px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .indicador-carga {
        animation: none;
    }
}
</style>
