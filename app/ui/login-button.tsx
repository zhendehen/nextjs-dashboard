"use client"

import { signIn, signOut, useSession } from "next-auth/react"

export default function AuthButtons() {
  const { data: session } = useSession();

  if (session) {
    return (
      <div className="flex gap-4 items-center">
        <span>你好, {session.user?.name}</span>
        <button 
          onClick={() => signOut()}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          退出登录
        </button>
      </div>
    )
  }

  return (
    <button 
      onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
      className="bg-black text-white px-4 py-2 rounded"
    >
      使用 GitHub 登录
    </button>
  )
}