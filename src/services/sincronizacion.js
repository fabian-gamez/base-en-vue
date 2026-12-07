
import { ref } from 'vue'

import {
    agregarPendiente,
    obtenerPendientes,
    borrarPendiente,
    borrarTodosLosPendientes
} from './db.js'

import {
    crearItem,
    actualizarItem,
    eliminarItem
} from './api.js'

export const pendientes = ref([])
export const sincronizando = ref(false)

export async function cargarPendientes() {
    pendientes.value = await obtenerPendientes()
}

export async function guardarPendiente(tipo, idItem, datos = null) {
    await agregarPendiente({
        tipo,
        idItem,
        datos,
        fecha: new Date().toISOString()
    })

    await cargarPendientes()
}

export async function sincronizarPendientes() {
    if (sincronizando.value || !navigator.onLine) {
        return null
    }

    sincronizando.value = true

    const resultado = {
        enviados: 0,
        rechazados: 0,
        detenido: false
    }

    try {
        const lista = await obtenerPendientes()

        for (const op of lista) {
            try {
                if (op.tipo === 'crear') {
                    await crearItem(op.datos)
                } else if (op.tipo === 'editar') {
                    await actualizarItem(op.idItem, op.datos)
                } else if (op.tipo === 'eliminar') {
                    await eliminarItem(op.idItem)
                } else {
                    await borrarPendiente(op.idLocal)
                    resultado.rechazados++
                    continue
                }

                await borrarPendiente(op.idLocal)
                resultado.enviados++

            } catch (e) {
                if (
                    !e.status ||
                    e.status === 401 ||
                    e.status === 429 ||
                    e.status >= 500
                ) {
                    resultado.detenido = true
                    break
                }

                await borrarPendiente(op.idLocal)
                resultado.rechazados++
            }
        }
    } finally {
        await cargarPendientes()
        sincronizando.value = false
    }

    return resultado
}

export async function descartarPendientes() {
    await borrarTodosLosPendientes()
    await cargarPendientes()
}
