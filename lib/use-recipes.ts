"use client"

import { useCallback, useEffect, useState } from "react"
import { type Recipe } from "./recipes"
import { DEFAULT_RECIPES } from "./default-recipes"
import { supabase } from "./supabase"

// Recetas en Supabase (tabla "recipes"), cargadas al entrar a la solapa.
export function useRecipes(userId: string | null) {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setRecipes([])
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("recipes")
      .select("data")
      .then(({ data, error }) => {
        if (!active) return
        if (error) console.error("cargar recetas:", error.message)
        setRecipes(data ? data.map((r) => (r as { data: Recipe }).data) : [])
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId])

  // primero las tuyas (más nuevas arriba), después la biblioteca incorporada
  const sortedUser = [...recipes].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
  const merged = [...sortedUser, ...DEFAULT_RECIPES]

  const addRecipe = useCallback(
    (recipe: Recipe) => {
      setRecipes((prev) => [recipe, ...prev])
      if (userId) {
        supabase
          .from("recipes")
          .insert({ id: recipe.id, user_id: userId, data: recipe })
          .then(({ error }) => {
            if (error) console.error("guardar receta:", error.message)
          })
      }
    },
    [userId],
  )

  const removeRecipe = useCallback(
    (id: string) => {
      setRecipes((prev) => prev.filter((r) => r.id !== id))
      if (userId) {
        supabase
          .from("recipes")
          .delete()
          .eq("id", id)
          .then(({ error }) => {
            if (error) console.error("borrar receta:", error.message)
          })
      }
    },
    [userId],
  )

  return { recipes: merged, ready, addRecipe, removeRecipe }
}
