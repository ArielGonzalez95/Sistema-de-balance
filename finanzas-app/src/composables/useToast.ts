import { ref } from 'vue'

export type ToastType = 'error' | 'success' | 'warning' | 'info'

export interface Toast {
  id: number
  message: string
  type: ToastType
}

const toasts = ref<Toast[]>([])
let _id = 0

export function useToast() {
  function show(message: string, type: ToastType = 'info', duration = 3500) {
    const id = ++_id
    toasts.value.push({ id, message, type })
    setTimeout(() => remove(id), duration)
  }

  function remove(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    toasts,
    remove,
    error:   (msg: string) => show(msg, 'error'),
    success: (msg: string) => show(msg, 'success'),
    warning: (msg: string) => show(msg, 'warning'),
    info:    (msg: string) => show(msg, 'info'),
  }
}

// Convierte errores técnicos en mensajes comprensibles
export function mensajeAmigable(e: any): string {
  const msg = String(e?.message ?? e ?? '')
  if (!msg || msg === 'undefined') return 'Algo salió mal. Intentá de nuevo.'
  if (/fetch|network|Failed to fetch/i.test(msg))  return 'Sin conexión. Revisá tu internet e intentá de nuevo.'
  if (/JWT|token|session|expired/i.test(msg))       return 'Tu sesión expiró. Volvé a iniciar sesión.'
  if (/42501|permission denied/i.test(msg))         return 'No tenés permiso para realizar esta acción.'
  if (/unique|duplicate|already exists/i.test(msg)) return 'Este registro ya existe.'
  if (/foreign key|violates/i.test(msg))            return 'No se puede eliminar porque tiene datos asociados.'
  if (/not found|404/i.test(msg))                   return 'No se encontraron los datos.'
  if (/timeout/i.test(msg))                         return 'La operación tardó demasiado. Intentá de nuevo.'
  return 'Algo salió mal. Intentá de nuevo.'
}
