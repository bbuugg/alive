import type { NextAuthConfig } from "next-auth";

export const authConfig = {
    providers: [
        {
            id: "passport", // unique id for the provider
            name: "Passport", // name to display in the default sign-in page
            type: "oauth",
            clientId: process.env.PASSPORT_CLIENT_ID,
            clientSecret: process.env.PASSPORT_CLIENT_SECRET,
            authorization: {
                url: `${process.env.PASSPORT_URL}/oauth/authorize`,
                params: { scope: "base_info" },
            },
            token: `${process.env.PASSPORT_URL}/oauth/token`,
            userinfo: {
                url: `${process.env.PASSPORT_URL}/api/v1/user/profile`,
                async request({ tokens, provider }: { tokens: any; provider: any }) {
                    const res = await fetch(provider.userinfo?.url!, {
                        headers: { Authorization: `Bearer ${tokens.access_token}` },
                    });
                    const json = await res.json();
                    if (json.code === 0) {
                        return json.data;
                    }
                    return null;
                },
            },
            profile(profile: any) {
                return {
                    id: String(profile.uuid),
                    name: profile.name,
                    email: profile.email,
                    image: profile.avatar,
                };
            },
        },
    ],
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
            const isPublicRoute = ["/login"].includes(nextUrl.pathname);

            if (isApiAuthRoute) return true;

            if (isPublicRoute) {
                if (isLoggedIn) return Response.redirect(new URL("/", nextUrl));
                return true;
            }

            return isLoggedIn;
        },
    },
    pages: {
        signIn: "/login",
    },
} satisfies NextAuthConfig;
