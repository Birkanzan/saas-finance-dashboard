import NextAuth from "next-auth"
import { authConfig } from "./auth.config"

export const { auth: middleware } = NextAuth(authConfig)

export default middleware((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  // Eğer giriş yapılmadıysa ve korumalı rotalara erişmeye çalışıyorsa login sayfasına gönder
  // Şimdilik sadece anasayfayı korumalı kabul edelim.
  const isProtectedRoute = nextUrl.pathname === "/"

  if (isProtectedRoute && !isLoggedIn) {
     return Response.redirect(new URL("/api/auth/signin", nextUrl))
  }
})

// Hangi yolların middleware'dan geçeceğini belirtir. 
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
