"use client"

import { useCallback, useEffect, useState } from "react"
import { uid, storeKeyFor, progressKeyFor } from "./keto-data"

export type Profile = { id: string; name: string }

const PROFILES_KEY = "keto-profiles-v1"
const ACTIVE_KEY = "keto-active-profile-v1"
const DEFAULT: Profile = { id: "daniel", name: "Daniel" }

function persistList(list: Profile[]) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

function persistActive(id: string) {
  try {
    localStorage.setItem(ACTIVE_KEY, id)
  } catch {
    /* ignore */
  }
}

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([DEFAULT])
  const [activeId, setActiveId] = useState<string>(DEFAULT.id)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let list: Profile[] = [DEFAULT]
    try {
      const raw = localStorage.getItem(PROFILES_KEY)
      const arr = raw ? (JSON.parse(raw) as Profile[]) : null
      if (Array.isArray(arr) && arr.length) list = arr
    } catch {
      /* ignore */
    }
    let active = list[0].id
    try {
      const a = localStorage.getItem(ACTIVE_KEY)
      if (a && list.some((p) => p.id === a)) active = a
    } catch {
      /* ignore */
    }
    setProfiles(list)
    setActiveId(active)
    setReady(true)
  }, [])

  const setActive = useCallback((id: string) => {
    setActiveId(id)
    persistActive(id)
  }, [])

  const addProfile = useCallback((name: string) => {
    const p: Profile = { id: uid(), name: name.trim() || "Persona" }
    setProfiles((prev) => {
      const next = [...prev, p]
      persistList(next)
      return next
    })
    setActiveId(p.id)
    persistActive(p.id)
    return p
  }, [])

  const renameProfile = useCallback((id: string, name: string) => {
    setProfiles((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, name: name.trim() || p.name } : p))
      persistList(next)
      return next
    })
  }, [])

  const removeProfile = useCallback((id: string) => {
    setProfiles((prev) => {
      if (prev.length <= 1) return prev
      const next = prev.filter((p) => p.id !== id)
      persistList(next)
      // borra los datos de esa persona
      try {
        localStorage.removeItem(storeKeyFor(id))
        localStorage.removeItem(progressKeyFor(id))
      } catch {
        /* ignore */
      }
      // si era la activa, pasar a la primera restante
      setActiveId((cur) => {
        if (cur !== id) return cur
        const na = next[0].id
        persistActive(na)
        return na
      })
      return next
    })
  }, [])

  const activeProfile = profiles.find((p) => p.id === activeId) ?? profiles[0]

  return { profiles, activeId, activeProfile, ready, setActive, addProfile, renameProfile, removeProfile }
}
