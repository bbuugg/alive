import NextAuth, { DefaultSession } from "next-auth"

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            /** The user's postal address. */
            id: string
            enable_notification?: boolean | number
            emergency_contact_email?: string
        } & DefaultSession["user"]
    }

    interface User {
        id?: string
        enable_notification?: boolean | number
        emergency_contact_email?: string
    }
}

declare module "next-auth/jwt" {
    /** Returned by the `jwt` callback and `getToken`, when using JWT sessions */
    interface JWT {
        /** OpenID ID Token */
        localId?: number | string
        enable_notification?: boolean | number
        emergency_contact_email?: string
    }
}
