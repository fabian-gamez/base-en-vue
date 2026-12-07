
const API_URL = 'https://rubrika.mx/api/v1'

export async function obtenerToken(correo, licencia) {
    let respuesta

    try {
        respuesta = await fetch(`${API_URL}/auth/token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify({
                email: correo,
                license_key: licencia
            })
        })
    } catch {
        throw new Error('No se pudo conectar con la API.')
    }

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        const error = new Error(
            datos.message ||
            datos.error ||
            'No se pudo obtener el token'
        )

        error.status = respuesta.status
        throw error
    }

    return datos
}

async function peticionConToken(ruta, opciones = {}) {
    const token = localStorage.getItem('token')

    if (!token) {
        const error = new Error(
            'No hay token guardado. Inicia sesión primero.'
        )

        error.status = 401
        throw error
    }

    let respuesta

    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            ...opciones,
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
                ...opciones.headers
            }
        })
    } catch {
        throw new Error(
            navigator.onLine
                ? 'No se pudo conectar con la API. Intenta de nuevo.'
                : 'Sin conexión y sin datos guardados para esta consulta.'
        )
    }

    if (respuesta.status === 401) {
        localStorage.removeItem('token')

        const error = new Error(
            'Tu token no es válido o ya expiró. Vuelve a iniciar sesión.'
        )

        error.status = 401
        throw error
    }

    if (respuesta.status === 204) {
        return null
    }

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        const error = new Error(
            datos.error ||
            datos.message ||
            `Error ${respuesta.status}`
        )

        error.detalles = datos.details || {}
        error.status = respuesta.status

        throw error
    }

    return datos
}

export async function obtenerPerfil() {
    return peticionConToken('/me')
}

export async function obtenerItems(busqueda = '', pagina = 1) {
    const parametros = new URLSearchParams({
        page: String(pagina),
        per_page: '5'
    })

    if (busqueda) {
        parametros.append('q', busqueda)
    }

    return peticionConToken(`/items?${parametros}`)
}

export async function obtenerItem(id) {
    return peticionConToken(`/items/${id}`)
}

export async function crearItem(datos) {
    return peticionConToken('/items', {
        method: 'POST',
        body: JSON.stringify(datos)
    })
}

export async function actualizarItem(id, datos) {
    return peticionConToken(`/items/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(datos)
    })
}

export async function eliminarItem(id) {
    return peticionConToken(`/items/${id}`, {
        method: 'DELETE'
    })
}
