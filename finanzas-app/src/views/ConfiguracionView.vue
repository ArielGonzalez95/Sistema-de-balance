<template>
  <div class="container py-3">
    <h2 class="mb-3">Configuración</h2>

    <!-- Categorías -->
    <div class="card mb-3">
      <div class="card-header">Categorías</div>
      <div class="list-group">
        <button class="list-group-item list-group-item-action" @click="go('/categorias-gastos-diarios')">
          Editar categorías de gastos diarios
        </button>
        <button class="list-group-item list-group-item-action" @click="go('/categorias-gastos-fijos')">
          Editar categorías de gastos fijos
        </button>
        <button class="list-group-item list-group-item-action" @click="go('/categorias-ingresos')">
          Editar categorías de ingresos
        </button>
      </div>
    </div>

    <!-- Opciones avanzadas -->
    <div class="card mb-3">
      <div class="card-header">Opciones avanzadas</div>
      <div class="card-body">
        <button class="btn btn-outline-primary w-100 mb-2" @click="exportar">
          Exportar datos
        </button>
        <button class="btn btn-outline-secondary w-100 mb-2" @click="importar">
          Importar datos
        </button>
        <button class="btn btn-outline-danger w-100" @click="resetear">
          Restablecer la aplicación
        </button>
      </div>
    </div>

    <NavbarMobile />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router"
import { saveAs } from "file-saver"
import * as XLSX from "xlsx"
import NavbarMobile from "@/components/NavbarMobile.vue"

const router = useRouter()

// NAVEGACIÓN
function go(path: string) {
  router.push(path)
}

// EXPORTAR DATOS A EXCEL
async function exportar() {
  const { data, error } = await supabase.from("gastos").select("*")
  if (error) return alert("Error al exportar: " + error.message)

  const ws = XLSX.utils.json_to_sheet(data || [])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Gastos")
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" })
  saveAs(new Blob([excelBuffer], { type: "application/octet-stream" }), "gastos.xlsx")
}

// PLACEHOLDER
function importar() { alert("Importación no implementada") }
function resetear() {
  if (confirm("¿Seguro que deseas reiniciar la app?")) {
    alert("App reiniciada (placeholder)")
  }
}
</script>
