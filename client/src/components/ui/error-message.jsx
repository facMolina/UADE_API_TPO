import { AlertCircle, RefreshCcw } from "lucide-react"

export function ErrorMessage({ title = "¡Ups! Tuvimos un problema", message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-[#18181b] border border-[#27272a] rounded-xl max-w-md mx-auto my-8">
      <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
        <AlertCircle className="w-6 h-6 text-red-400" />
      </div>
      <h3 className="text-lg font-bold text-[#fafafa] mb-2">{title}</h3>
      <p className="text-[#a1a1aa] text-sm mb-6 max-w-[280px]">
        {message || "No pudimos cargar la información en este momento. Por favor, intenta de nuevo en unos instantes."}
      </p>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#fafafa] text-sm font-medium rounded-lg transition-colors"
        >
          <RefreshCcw className="w-4 h-4" />
          Reintentar
        </button>
      )}
    </div>
  )
}
