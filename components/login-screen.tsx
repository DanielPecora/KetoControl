"use client"

import { useState } from "react"
import Image from "next/image"
import { LogIn, UserPlus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/use-auth"

export function LoginScreen() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<"entrar" | "registrar">("entrar")
  const [name, setName] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const validPin = /^\d{6}$/.test(pin)
  const canSubmit = name.trim().length >= 2 && validPin && !loading

  async function submit() {
    if (!canSubmit) return
    setLoading(true)
    setError(null)
    const fn = mode === "entrar" ? signIn : signUp
    const { error } = await fn(name, pin)
    setLoading(false)
    if (error) setError(error)
    // si sale bien, onAuthStateChange cambia la vista solo
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-[430px] flex-col justify-center gap-6 px-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1>
          <Image
            src="/logo-mark.png"
            alt="Keto Control"
            width={440}
            height={204}
            priority
            className="h-auto w-50"
          />
        </h1>
        <div>
          <p className="text-sm text-muted-foreground">
            {mode === "entrar" ? "Entrá con tu nombre y PIN" : "Creá tu acceso con nombre y PIN"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Nombre</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            autoCapitalize="words"
            className="rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">PIN (6 dígitos)</span>
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            inputMode="numeric"
            placeholder="••••••"
            className="rounded-lg border border-input bg-background px-3 py-2.5 text-lg tracking-[0.4em] tabular-nums outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        {error && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
        )}

        <Button onClick={submit} disabled={!canSubmit} size="lg" className="mt-1 h-12 w-full text-base">
          {loading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : mode === "entrar" ? (
            <>
              <LogIn className="size-5" /> Entrar
            </>
          ) : (
            <>
              <UserPlus className="size-5" /> Crear acceso
            </>
          )}
        </Button>
      </div>

      <button
        onClick={() => {
          setMode((m) => (m === "entrar" ? "registrar" : "entrar"))
          setError(null)
        }}
        className="text-center text-sm text-muted-foreground"
      >
        {mode === "entrar" ? (
          <>
            ¿Primera vez? <span className="font-semibold text-primary">Creá tu acceso</span>
          </>
        ) : (
          <>
            ¿Ya tenés acceso? <span className="font-semibold text-primary">Entrá</span>
          </>
        )}
      </button>

      <p className="px-2 text-center text-[11px] text-muted-foreground">
        Tus datos quedan guardados en la nube y solo vos los ves con tu PIN.
      </p>
    </main>
  )
}
