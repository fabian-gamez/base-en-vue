
<script setup>
import { ref, watch, onMounted } from 'vue'

import LoginForm from './components/LoginForm.vue'
import PerfilUsuario from './components/PerfilUsuario.vue'
import ListaItems from './components/ListaItems.vue'
import DetalleItem from './components/DetalleItem.vue'
import FormularioItem from './components/FormularioItem.vue'
import PendientesSync from './components/PendientesSync.vue'

import { enLinea } from './services/conexion.js'

import {
    pendientes,
    cargarPendientes,
    sincronizarPendientes,
    descartarPendientes
} from './services/sincronizacion.js'

const token = ref(localStorage.getItem('token'))
const itemSeleccionado = ref(null)
const mostrarFormulario = ref(false)
const itemEditando = ref(null)
const recargarPerfil = ref(0)
const recargarLista = ref(0)
const mensaje = ref('')

async function sincronizar() {
    if (!token.value || !enLinea.value) return

    try {
        const resultado = await sincronizarPendientes()

        if (!resultado) return

        if (resultado.detenido) {
            mensaje.value =
                'Algunos cambios no se pudieron enviar. Se intentará de nuevo.'
        } else if (
            resultado.enviados > 0 ||
            resultado.rechazados > 0
        ) {
            mensaje.value =
                `Sincronización: ${resultado.enviados} enviados, ` +
                `${resultado.rechazados} rechazados.`
        }

        if (
            resultado.enviados > 0 ||
            resultado.rechazados > 0
        ) {
            recargarPerfil.value++
            recargarLista.value++
        }
    } catch (e) {
        mensaje.value = 'Error de sincronización: ' + e.message
    }
}

watch(enLinea, (hayConexion) => {
    if (hayConexion && token.value) {
        sincronizar()
    }
})

onMounted(async () => {
    try {
        await cargarPendientes()

        if (
            token.value &&
            enLinea.value &&
            pendientes.value.length > 0
        ) {
            await sincronizar()
        }
    } catch (e) {
        mensaje.value = 'Error: ' + e.message
    }
})

async function alIniciarSesion(nuevoToken) {
    token.value = nuevoToken
    mensaje.value = ''

    await cargarPendientes()

    if (enLinea.value && pendientes.value.length > 0) {
        await sincronizar()
    }
}

async function alCerrarSesion() {
    if (pendientes.value.length > 0) {
        const seguro = window.confirm(
            `Tienes ${pendientes.value.length} cambios sin enviar. ` +
            'Si cierras sesión se perderán. ¿Continuar?'
        )

        if (!seguro) return
    }

    try {
        await descartarPendientes()

        if ('caches' in window) {
            await caches.delete('api-rubrika')
        }

        localStorage.removeItem('token')

        token.value = null
        itemSeleccionado.value = null
        mensaje.value = ''

        cerrarFormulario()
    } catch (e) {
        mensaje.value = 'Error al cerrar sesión: ' + e.message
    }
}

function verDetalle(id) {
    itemSeleccionado.value = id
}

function volverALista() {
    itemSeleccionado.value = null
}

function nuevoItem() {
    itemEditando.value = null
    mostrarFormulario.value = true
}

function editarItem(item) {
    itemEditando.value = item
    mostrarFormulario.value = true
}

function cerrarFormulario() {
    mostrarFormulario.value = false
    itemEditando.value = null
}

function alGuardar(texto) {
    cerrarFormulario()
    mensaje.value = texto
    recargarPerfil.value++
    recargarLista.value++
}

function alEliminar() {
    mensaje.value = enLinea.value
        ? 'Item eliminado.'
        : 'Eliminación guardada. Se enviará cuando vuelva Internet.'

    if (enLinea.value) {
        recargarPerfil.value++
    }
}
</script>

<template>
    <div class="aplicacion">
        <header class="barra-superior">
            <div class="marca">
                <div class="marca-icono">▣</div>

                <div class="marca-texto">
                    <strong>MI INVENTARIO</strong>
                    <small>Sistema de gestión</small>
                </div>
            </div>

            <div class="cabecera-derecha">
                <span
                    class="indicador-conexion"
                    :class="{ desconectado: !enLinea }"
                >
                    <span class="indicador-punto"></span>
                    {{ enLinea ? 'Con conexión' : 'Sin conexión' }}
                </span>

                <span v-if="token" class="etiqueta-panel">
                    Administración
                </span>
            </div>
        </header>

        <main class="contenido-principal">
            <div v-if="!enLinea" class="aviso-offline">
                Sin conexión. Estás viendo los últimos datos guardados.
                Tus cambios se enviarán cuando regrese Internet.
            </div>

            <div v-if="mensaje" class="mensaje" role="status">
                {{ mensaje }}
            </div>

            <template v-if="token">
                <PerfilUsuario
                    :key="recargarPerfil"
                    @sesion-cerrada="alCerrarSesion"
                />

                <PendientesSync
                    @sincronizar="sincronizar"
                />

                <section class="seccion-contenido">
                    <FormularioItem
                        v-if="mostrarFormulario"
                        :item="itemEditando"
                        @guardado="alGuardar"
                        @cancelar="cerrarFormulario"
                    />

                    <DetalleItem
                        v-else-if="itemSeleccionado !== null"
                        :id="itemSeleccionado"
                        @volver="volverALista"
                    />

                    <ListaItems
                        v-else
                        :key="recargarLista"
                        @ver-detalle="verDetalle"
                        @nuevo="nuevoItem"
                        @editar="editarItem"
                        @eliminado="alEliminar"
                    />
                </section>
            </template>

            <div v-else class="contenedor-login">
                <LoginForm
                    @sesion-iniciada="alIniciarSesion"
                />
            </div>
        </main>

        <footer class="pie-aplicacion">
            <span>Mi Inventario · Aplicación Web Progresiva</span>
            <span>Desarrollado con Vue y Rubrika API</span>
        </footer>
    </div>
</template>

<style scoped>
.aplicacion {
    width: 100%;
}

.barra-superior {
    background: #172b4d;
    color: #ffffff;
    padding: 22px 28px;
    border-radius: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 32px;
}

.marca {
    display: flex;
    align-items: center;
    gap: 13px;
}

.marca-icono {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 44px;
    height: 44px;
    background: #2563eb;
    border-radius: 12px;
    font-size: 26px;
    color: #ffffff;
}

.marca-texto {
    display: flex;
    flex-direction: column;
    line-height: 1.4;
}

.marca-texto strong {
    font-size: 16px;
    letter-spacing: .7px;
}

.marca-texto small {
    color: #cbd5e1;
    font-size: 11px;
}

.cabecera-derecha {
    display: flex;
    align-items: center;
    gap: 12px;
}

.indicador-conexion {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(34,197,94,.15);
    color: #bbf7d0;
    border: 1px solid rgba(34,197,94,.25);
    padding: 7px 12px;
    border-radius: 30px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
}

.indicador-punto {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #4ade80;
}

.indicador-conexion.desconectado {
    background: rgba(245,158,11,.15);
    color: #fde68a;
    border-color: rgba(245,158,11,.3);
}

.desconectado .indicador-punto {
    background: #fbbf24;
}

.etiqueta-panel {
    background: rgba(255,255,255,.1);
    padding: 7px 12px;
    border-radius: 8px;
    font-size: 12px;
    color: #e2e8f0;
}

.contenido-principal {
    min-height: 55vh;
}

.contenedor-login {
    max-width: 540px;
    margin: 65px auto;
    background: #ffffff;
    padding: 32px;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(15,23,42,.05);
}

.seccion-contenido {
    margin-top: 26px;
}

.pie-aplicacion {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    flex-wrap: wrap;
    border-top: 1px solid #e2e8f0;
    margin-top: 40px;
    padding-top: 20px;
    color: #94a3b8;
    font-size: 12px;
}

@media (max-width: 700px) {
    .barra-superior {
        flex-direction: column;
        align-items: flex-start;
        padding: 20px;
    }

    .cabecera-derecha {
        width: 100%;
        justify-content: space-between;
        flex-wrap: wrap;
    }

    .contenedor-login {
        padding: 20px;
        margin: 25px auto;
    }
}
</style>
