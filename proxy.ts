import NextAuth from "next-auth"
import { NextResponse } from "next/server"
import { authConfig } from "./auth.config"

export const { auth: proxy } = NextAuth(authConfig)

export default proxy((req) => {
  const { nextUrl, method } = req
  const isLoggedIn = !!req.auth
  console.log("--------------------------------")
  console.log(`PROXY [${method}]: ${nextUrl.pathname}`)
  console.log("isLoggedIn:", isLoggedIn)
  if (isLoggedIn) {
     console.log("User Email:", req.auth?.user?.email)
  }
  console.log("--------------------------------")

  const isProtectedRoute = nextUrl.pathname === "/"

  if (isProtectedRoute && !isLoggedIn) {
     console.log("Redirecting to login...")
     return NextResponse.redirect(new URL("/api/auth/signin", nextUrl))
  }
})

// Hangi yolların proxy'den geçeceğini belirtir. 
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
