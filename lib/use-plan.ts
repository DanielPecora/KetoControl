"use client"

import { useCallback, useEffect, useState } from "react"
import { type PlanData, DEFAULT_PLAN, withDefaults } from "./plan-defaults"
import { supabase } from "./supabase"

// Plan editable por usuario (tabla "plan", un registro jsonb por usuario).
export function usePlan(userId: string | null) {
  const [plan, setPlan] = useState<PlanData>(DEFAULT_PLAN)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!userId) {
      setPlan(DEFAULT_PLAN)
      setReady(false)
      return
    }
    let active = true
    setReady(false)
    supabase
      .from("plan")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        setPlan(withDefaults((data?.data as Partial<PlanData>) ?? null))
        setReady(true)
      })
    return () => {
      active = false
    }
  }, [userId])

  const updatePlan = useCallback(
    (next: PlanData) => {
      setPlan(next)
      if (userId) {
        supabase
          .from("plan")
          .upsert({ user_id: userId, data: next })
          .then(({ error }) => {
            if (error) console.error("guardar plan:", error.message)
          })
      }
    },
    [userId],
  )

  return { plan, ready, updatePlan }
}
