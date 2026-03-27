// middleware.ts
import { auth } from "auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  // 1. 获取当前请求的路径
  const { nextUrl } = req
  
  // 2. 定义公开路径（不需要登录也能访问的页面）
  // 这里包括：NextAuth 的内部页面（/api/auth）、登录页（/login）、首页（/）等
  const isPublicPath = 
    nextUrl.pathname.startsWith("/api/auth") || 
    nextUrl.pathname === "/login" || 
    nextUrl.pathname === "/"

  // 3. 如果用户未登录 且 访问的是受保护路径（非公开路径）
  if (!req.auth && !isPublicPath) {
    const newUrl = new URL("/api/auth/signin", nextUrl.origin)
    // 可选：带上回调地址，登录成功后跳回来
    newUrl.searchParams.set("callbackUrl", nextUrl.href)
    return Response.redirect(newUrl)
  }

  // 4. 其他情况直接放行
  return NextResponse.next()
})

// 5. 配置 matcher
// 这一步非常关键！
// 我们只让中间件在特定路径下运行，排除掉静态资源和 NextAuth 的内部接口
export const config = {
  matcher: [
    /*
     * 匹配所有路径，除了：
     * - api (API 路由，除了 auth 路由外)
     * - _next/static (静态文件)
     * - _next/image (图片优化)
     * - favicon.ico (图标)
     * - 公开的资源 (public)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|public).*)",
  ],
}