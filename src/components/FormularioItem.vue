
<script setup>
import { ref } from 'vue'
import { crearItem, actualizarItem } from '../services/api.js'
import { enLinea } from '../services/conexion.js'
import { guardarPendiente } from '../services/sincronizacion.js'

const props = defineProps({
    item: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(['guardado', 'cancelar'])

const editando = props.item !== null

const nombre = ref(editando ? props.item.name : '')
const descripcion = ref(
    editando ? (props.item.description || '') : ''
)
const precio = ref(editando ? Number(props.item.price) : 0)
const cantidad = ref(editando ? props.item.quantity : 0)

const guardando = ref(false)
const error = ref('')
const errores = ref({})

function mensajeCampo(campo) {
    const valor = errores.value[campo]

    if (!valor) return ''

    return Array.isArray(valor)
        ? valor.join(', ')
        : String(valor)
}

async function guardar() {
    if (guardando.value) return

    error.value = ''
    errores.value = {}

    if (!nombre.value.trim()) {
        errores.value = {
            name: ['El nombre es obligatorio']
        }
        return
    }

    if (!Number.isFinite(Number(precio.value)) || Number(precio.value) < 0) {
        errores.value = {
            price: ['El precio debe ser mayor o igual a 0']
        }
        return
    }

    if (
        !Number.isInteger(Number(cantidad.value)) ||
        Number(cantidad.value) < 0
    ) {
        errores.value = {
            quantity: ['La cantidad debe ser un entero mayor o igual a 0']
        }
        return
    }

    guardando.value = true

    const datos = {
        name: nombre.value.trim(),
        description: descripcion.value || null,
        price: Number(precio.value),
        quantity: Number(cantidad.value)
    }

    try {
        if (!enLinea.value) {
            await guardarPendiente(
                editando ? 'editar' : 'crear',
                editando ? props.item.id : null,
                datos
            )

            emit(
                'guardado',
                'Guardado sin conexión. Se enviará cuando vuelva Internet.'
            )

            return
        }

        if (editando) {
            await actualizarItem(props.item.id, datos)
        } else {
            await crearItem(datos)
        }

        emit(
            'guardado',
            editando ? 'Item actualizado.' : 'Item creado.'
        )

    } catch (e) {
        error.value = e.message
        errores.value = e.detalles || {}
    } finally {
        guardando.value = false
    }
}
</script>

<template>
    <h2>
        {{ editando ? 'Editar item' : 'Nuevo item' }}
    </h2>

    <form @submit.prevent="guardar">
        <div>
            <label for="nombre">Nombre</label>

            <input
                id="nombre"
                v-model="nombre"
                type="text"
            />

            <small v-if="mensajeCampo('name')">
                {{ mensajeCampo('name') }}
            </small>
        </div>

        <div>
            <label for="descripcion">
                Descripción (opcional)
            </label>

            <textarea
                id="descripcion"
                v-model="descripcion"
                rows="3"
            ></textarea>

            <small v-if="mensajeCampo('description')">
                {{ mensajeCampo('description') }}
            </small>
        </div>

        <div>
            <label for="precio">Precio</label>

            <input
                id="precio"
                v-model.number="precio"
                type="number"
                step="0.01"
            />

            <small v-if="mensajeCampo('price')">
                {{ mensajeCampo('price') }}
            </small>
        </div>

        <div>
            <label for="cantidad">Cantidad</label>

            <input
                id="cantidad"
                v-model.number="cantidad"
                type="number"
                step="1"
            />

            <small v-if="mensajeCampo('quantity')">
                {{ mensajeCampo('quantity') }}
            </small>
        </div>

        <div>
            <button
                type="submit"
                :disabled="guardando"
            >
                {{ guardando ? 'Guardando...' : 'Guardar' }}
            </button>

            <button
                type="button"
                :disabled="guardando"
                @click="emit('cancelar')"
            >
                Cancelar
            </button>
        </div>
    </form>

    <p v-if="error" role="alert">
        Error: {{ error }}
    </p>
</template>
