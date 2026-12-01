
 // Dirección base de la API
const API_URL = 'https://rubrika.mx/api/v1'


// 

export async function obtenerToken(correo, licencia) {

    const respuesta = await fetch(`${API_URL}/auth/token`, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },

        body: JSON.stringify({
            email: correo,
            license_key: licencia
        })
    })

    const datos = await respuesta.json()

    if (!respuesta.ok) {
        throw new Error(
            datos.error || 'No se pudo obtener el token'
        )
    }

    return datos
}


// 

export async function obtenerPerfil() {

    // Recuperar el token del navegador
    const token = localStorage.getItem('token')

    if (!token) {
        throw new Error(
            'No hay token guardado. Inicia sesión primero.'
        )
    }

    // Consultar los datos del usuario
    const respuesta = await fetch(`${API_URL}/me`, {
        method: 'GET',

        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    })

    // Comprobar si el token expiró
    if (respuesta.status === 401) {

        localStorage.removeItem('token')

        throw new Error(
            'Tu token no es válido o ya expiró. Vuelve a iniciar sesión.'
        )
    }

    const datos = await respuesta.json()

    // Comprobar otros errores
    if (!respuesta.ok) {
        throw new Error(
            datos.error || 'No se pudo consultar el perfil'
        )
    }

    return datos
}


/// Función reutilizable para consultar la API
async function peticionConToken(ruta, opciones = {}) {

    // Recuperar el token guardado
    const token = localStorage.getItem('token')

    if (!token) {
        throw new Error(
            'No hay token guardado. Inicia sesión primero.'
        )
    }

    // Realizar la petición
    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,

        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    })

    // Token inválido o expirado
    if (respuesta.status === 401) {

        localStorage.removeItem('token')

        throw new Error(
            'Tu token no es válido o ya expiró. Vuelve a iniciar sesión.'
        )
    }

    // Respuesta sin contenido
    if (respuesta.status === 204) {
        return null
    }

    // Convertir la respuesta a JSON
    const datos = await respuesta.json()

    // Comprobar errores
    if (!respuesta.ok) {
        throw new Error(
            datos.error || `Error ${respuesta.status}`
        )
    }

    return datos
}


//

// Obtener items con búsqueda y paginación
export async function obtenerItems(busqueda = '', pagina = 1) {

    const parametros = new URLSearchParams({
        page: pagina,
        per_page: 5
    })

    // Agregar búsqueda si existe
    if (busqueda) {
        parametros.append('q', busqueda)
    }

    return peticionConToken(`/items?${parametros}`)
}



// Obtener un item específico por su ID
export async function obtenerItem(id) {

    return peticionConToken(`/items/${id}`)
}
