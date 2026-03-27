// components/Providers.tsx
"use client" // 必须声明这是客户端组件，因为 SessionProvider 涉及浏览器上下文

import { SessionProvider } from "next-auth/react"
import { ReactNode } from "react"

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  )
}