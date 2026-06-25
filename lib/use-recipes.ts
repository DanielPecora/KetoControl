"use client"

import { useCallback, useEffect, useState } from "react"
import { type Recipe, loadRecipes, saveRecipes } from "./recipes"

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setRecipes(loadRecipes())
    setReady(true)
  }, [])

  const addRecipe = useCallback((recipe: Recipe) => {
    setRecipes((prev) => {
      const next = [recipe, ...prev]
      saveRecipes(next)
      return next
    })
  }, [])

  const removeRecipe = useCallback((id: string) => {
    setRecipes((prev) => {
      const next = prev.filter((r) => r.id !== id)
      saveRecipes(next)
      return next
    })
  }, [])

  return { recipes, ready, addRecipe, removeRecipe }
}
