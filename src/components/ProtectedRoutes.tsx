import { RedirectToSignIn, SignedIn, SignedOut } from "@clerk/clerk-react"
import type React from "react"

export const ProtectedRoutes = ({ children }: { children: React.ReactElement }) => {
   return (<>
      <SignedIn>
         {children}
      </SignedIn>
      <SignedOut>
         <RedirectToSignIn />
      </SignedOut>
   </>)
}