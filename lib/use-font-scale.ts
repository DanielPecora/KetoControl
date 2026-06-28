"use client"

import { useEffect, useState } from "react"

// Escala global de tipografía: cambia el font-size raíz (todo usa rem, así escala todo).
const KEY = "keto-font-scale"
const DEFAULT = 18 // un poco más grande que el 16 por defecto

export const FONT_SIZES = [16, 18, 20, 22]

function apply(px: number) {
  if (typeof document !== "undefined") {
    document.documentElement.style.fontSize = `${px}px`
  }
}

export function useFontScale() {
  const [size, setSize] = useState(DEFAULT)

  useEffect(() => {
    let s = DEFAULT
    try {
      const raw = localStorage.getItem(KEY)
      if (raw && FONT_SIZES.includes(Number(raw))) s = Number(raw)
    } catch {
      /* ignore */
    }
    setSize(s)
    apply(s)
  }, [])

  function setFont(px: number) {
    setSize(px)
    apply(px)
    try {
      localStorage.setItem(KEY, String(px))
    } catch {
      /* ignore */
    }
  }

  return { size, setFont }
}
