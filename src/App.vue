
<script setup>
import { ref } from 'vue'

// Importar los componentes
import LoginForm from './components/LoginForm.vue'
import PerfilUsuario from './components/PerfilUsuario.vue'
import ListaItems from './components/ListaItems.vue'
import DetalleItem from './components/DetalleItem.vue'

// Recuperar el token guardado
const token = ref(localStorage.getItem('token'))

// Guardar el ID del producto seleccionado
const itemSeleccionado = ref(null)

// Iniciar sesión
function alIniciarSesion(nuevoToken) {
    token.value = nuevoToken
}

// Cerrar sesión
function alCerrarSesion() {
    localStorage.removeItem('token')
    token.value = null
    itemSeleccionado.value = null
}

// Mostrar detalle del producto seleccionado
function verDetalle(id) {
    itemSeleccionado.value = id
}

// Regresar a la lista de productos
function volverALista() {
    itemSeleccionado.value = null
}
</script>

<template>
    <!-- Mostrar el perfil cuando existe sesión -->
    <template v-if="token">

        <PerfilUsuario
            @sesion-cerrada="alCerrarSesion"
        />

        <!-- Mostrar detalle si seleccionamos un producto -->
        <DetalleItem
            v-if="itemSeleccionado !== null"
            :id="itemSeleccionado"
            @volver="volverALista"
        />

        <!-- Mostrar lista cuando no hay producto seleccionado -->
        <ListaItems
            v-else
            @ver-detalle="verDetalle"
        />

    </template>

    <!-- Mostrar el formulario si no existe sesión -->
    <LoginForm
        v-else
        @sesion-iniciada="alIniciarSesion"
    />
</template>
