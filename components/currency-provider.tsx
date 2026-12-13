"use client"

import { createContext, useContext, useMemo } from "react"

import { makeMoney, type CurrencyCode, type Money } from "@/lib/currency"

const MoneyContext = createContext<Money>(makeMoney("PHP"))

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: CurrencyCode
  children: React.ReactNode
}) {
  const value = useMemo(() => makeMoney(currency), [currency])
  return <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>
}

export const useMoney = () => useContext(MoneyContext)
