
<script setup>
import { ref, onMounted, computed } from 'vue'
import { obtenerPerfil } from '../services/api.js'

const emit = defineEmits(['sesion-cerrada'])

const perfil = ref(null)
const cargando = ref(true)
const error = ref('')

const nombreCompleto = computed(() => {
    if (!perfil.value) return ''
    return `${perfil.value.first_name || ''} ${perfil.value.last_name || ''}`.trim()
})

const iniciales = computed(() => {
    return nombreCompleto.value
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(nombre => nombre.charAt(0).toUpperCase())
        .join('')
})

const porcentaje = computed(() => {
    if (!perfil.value || !perfil.value.items_limit) return 0

    return Math.min(
        100,
        Math.max(
            0,
            (perfil.value.items_count / perfil.value.items_limit) * 100
        )
    )
})

const disponibles = computed(() => {
    if (!perfil.value) return 0

    return Math.max(
        0,
        perfil.value.items_limit - perfil.value.items_count
    )
})

async function cargarPerfil() {
    cargando.value = true
    error.value = ''

    try {
        perfil.value = await obtenerPerfil()
    } catch (e) {
        error.value = e.message
    } finally {
        cargando.value = false
    }
}

function cerrarSesion() {
    emit('sesion-cerrada')
}

onMounted(cargarPerfil)
</script>

<template>
    <section class="perfil-dashboard">
        <div class="perfil-encabezado">
            <div>
                <span class="seccion-etiqueta">PANEL ADMINISTRATIVO</span>
                <h1>Resumen general</h1>
                <p>Información de tu cuenta y estado del inventario.</p>
            </div>

            <div class="perfil-acciones">
                <button
                    type="button"
                    class="boton-actualizar"
                    :disabled="cargando"
                    @click="cargarPerfil"
                >
                    {{ cargando ? 'Actualizando...' : '↻ Actualizar' }}
                </button>

                <button
                    type="button"
                    class="boton-salir"
                    @click="cerrarSesion"
                >
                    Cerrar sesión
                </button>
            </div>
        </div>

        <div v-if="cargando" class="perfil-estado">
            Cargando información de tu perfil...
        </div>

        <div v-else-if="error" class="perfil-error">
            <strong>No se pudo cargar el perfil</strong>
            <p>{{ error }}</p>

            <button type="button" @click="cargarPerfil">
                Reintentar
            </button>
        </div>

        <template v-else-if="perfil">
            <div class="perfil-grid">
                <article class="tarjeta-usuario">
                    <div class="tarjeta-usuario-superior">
                        <div class="avatar-usuario">
                            {{ iniciales || 'U' }}
                        </div>

                        <span class="etiqueta-cuenta">
                            Cuenta Rubrika
                        </span>
                    </div>

                    <h2>{{ nombreCompleto }}</h2>
                    <p class="correo-usuario">{{ perfil.email }}</p>

                    <div class="perfil-separador"></div>

                    <div class="dato-usuario">
                        <span>Institución educativa</span>
                        <strong>{{ perfil.school || 'No especificada' }}</strong>
                    </div>

                    <div class="dato-usuario">
                        <span>Estado de la cuenta</span>
                        <strong class="estado-cuenta">
                            <span class="punto-verde"></span>
                            Perfil consultado
                        </strong>
                    </div>
                </article>

                <div class="indicadores-grid">
                    <article class="tarjeta-indicador">
                        <div class="indicador-superior">
                            <span>Productos registrados</span>
                            <span class="icono-indicador azul">▣</span>
                        </div>

                        <strong class="numero-indicador">
                            {{ perfil.items_count }}
                        </strong>

                        <p>Artículos registrados en Rubrika</p>
                    </article>

                    <article class="tarjeta-indicador">
                        <div class="indicador-superior">
                            <span>Capacidad total</span>
                            <span class="icono-indicador morado">▤</span>
                        </div>

                        <strong class="numero-indicador">
                            {{ perfil.items_limit }}
                        </strong>

                        <p>Límite de artículos disponibles</p>
                    </article>

                    <article class="tarjeta-indicador tarjeta-capacidad">
                        <div class="indicador-superior">
                            <span>Espacio disponible</span>
                            <span class="icono-indicador verde">✓</span>
                        </div>

                        <strong class="numero-indicador">
                            {{ disponibles }}
                        </strong>

                        <div
                            class="barra-progreso"
                            role="progressbar"
                            :aria-valuenow="perfil.items_count"
                            aria-valuemin="0"
                            :aria-valuemax="perfil.items_limit"
                            aria-label="Capacidad utilizada del inventario"
                        >
                            <div
                                class="barra-progreso-valor"
                                :style="{ width: porcentaje + '%' }"
                            ></div>
                        </div>

                        <p>{{ porcentaje.toFixed(1) }}% de capacidad utilizada</p>
                    </article>
                </div>
            </div>
        </template>
    </section>
</template>

<style scoped>
.perfil-dashboard {
    margin-bottom: 32px;
}

.perfil-encabezado {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 26px;
}

.seccion-etiqueta {
    color: #2563eb;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.5px;
}

.perfil-encabezado h1 {
    font-size: 29px;
    margin: 5px 0 6px;
    color: #172b4d;
}

.perfil-encabezado p {
    font-size: 14px;
    color: #64748b;
    margin: 0;
}

.perfil-acciones {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.perfil-acciones button {
    margin: 0;
    white-space: nowrap;
}

.boton-actualizar {
    background: white;
    color: #334155;
    border: 1px solid #cbd5e1;
}

.boton-actualizar:hover:not(:disabled) {
    background: #f1f5f9;
}

.boton-salir {
    background: #fff1f2;
    color: #be123c;
    border: 1px solid #fecdd3;
}

.boton-salir:hover:not(:disabled) {
    background: #ffe4e6;
}

.perfil-grid {
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: 18px;
}

.tarjeta-usuario,
.tarjeta-indicador {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 3px 12px rgba(15,23,42,.03);
}

.tarjeta-usuario-superior {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 20px;
}

.avatar-usuario {
    height: 60px;
    width: 60px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #dbeafe;
    color: #1d4ed8;
    font-size: 21px;
    font-weight: 800;
}

.etiqueta-cuenta {
    background: #eff6ff;
    color: #1d4ed8;
    border-radius: 20px;
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 700;
}

.tarjeta-usuario h2 {
    font-size: 21px;
    margin: 0 0 5px;
    overflow-wrap: anywhere;
}

.correo-usuario {
    color: #64748b;
    font-size: 13px;
    overflow-wrap: anywhere;
}

.perfil-separador {
    height: 1px;
    background: #e2e8f0;
    margin: 22px 0;
}

.dato-usuario {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 15px;
}

.dato-usuario > span {
    color: #64748b;
    font-size: 12px;
}

.dato-usuario strong {
    color: #334155;
    font-size: 14px;
}

.estado-cuenta {
    display: flex;
    align-items: center;
    gap: 7px;
}

.punto-verde {
    width: 8px;
    height: 8px;
    background: #22c55e;
    border-radius: 50%;
}

.indicadores-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

.tarjeta-indicador {
    display: flex;
    flex-direction: column;
}

.indicador-superior {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    color: #64748b;
    font-size: 13px;
    font-weight: 600;
}

.icono-indicador {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 19px;
    flex-shrink: 0;
}

.azul {
    background: #dbeafe;
    color: #2563eb;
}

.morado {
    background: #f3e8ff;
    color: #9333ea;
}

.verde {
    background: #dcfce7;
    color: #16a34a;
}

.numero-indicador {
    display: block;
    font-size: 36px;
    color: #172b4d;
    line-height: 1.2;
    margin: 12px 0 6px;
}

.tarjeta-indicador p {
    color: #64748b;
    font-size: 12px;
    margin: auto 0 0;
}

.tarjeta-capacidad {
    grid-column: 1 / -1;
}

.barra-progreso {
    height: 9px;
    width: 100%;
    background: #e2e8f0;
    border-radius: 20px;
    overflow: hidden;
    margin: 10px 0;
}

.barra-progreso-valor {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #2563eb, #06b6d4);
    transition: width .3s ease;
}

.perfil-estado,
.perfil-error {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 20px;
    border-radius: 12px;
}

.perfil-error {
    color: #b91c1c;
}

@media (max-width: 850px) {
    .perfil-grid {
        grid-template-columns: 1fr;
    }

    .perfil-encabezado {
        flex-direction: column;
    }
}

@media (max-width: 520px) {
    .indicadores-grid {
        grid-template-columns: 1fr;
    }

    .tarjeta-capacidad {
        grid-column: auto;
    }

    .tarjeta-usuario,
    .tarjeta-indicador {
        padding: 18px;
    }

    .perfil-acciones {
        width: 100%;
    }
}
</style>
