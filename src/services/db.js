
import { openDB } from 'idb'

const dbPromesa = openDB('mi-inventario', 1, {
    upgrade(db) {
        db.createObjectStore('pendientes', {
            keyPath: 'idLocal',
            autoIncrement: true
        })
    }
})

export async function agregarPendiente(operacion) {
    const db = await dbPromesa
    return db.add('pendientes', operacion)
}

export async function obtenerPendientes() {
    const db = await dbPromesa
    return db.getAll('pendientes')
}

export async function borrarPendiente(idLocal) {
    const db = await dbPromesa
    return db.delete('pendientes', idLocal)
}

export async function borrarTodosLosPendientes() {
    const db = await dbPromesa
    return db.clear('pendientes')
}
