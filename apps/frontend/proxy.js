import { Redis } from '@upstash/redis';

import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import authConfig from './auth.config';
import { LOGIN, PRIVATE_ROUTES, ROOT, notAccessAbleWhileLoggedIn } from './lib/route-list';

const { auth } = NextAuth(authConfig);

export default auth(req => {
    async function connectRedis() {
        try {
            const redis = new Redis({
                url: process.env.UPSTASH_REDIS_URL,
                token: process.env.UPSTASH_REDIS_TOKEN,
            });

            await redis.ping();
        } catch (error) { }
    }
    connectRedis();
    const isAuthenticated = !!req.auth;
    const { nextUrl } = req;
    const { pathname } = nextUrl;

    if (isAuthenticated && notAccessAbleWhileLoggedIn.includes(pathname)) {

        const redirectUrl = nextUrl.clone();
        redirectUrl.pathname = ROOT;
        return Response.redirect(redirectUrl);
    }

    if (!isAuthenticated && PRIVATE_ROUTES.includes(pathname)) {
        const loginUrl = nextUrl.clone();
        loginUrl.pathname = LOGIN;
        return Response.redirect(loginUrl);
    }

    return NextResponse.next();
});

export const config = {
    matcher: [
        // Skip all internal paths (_next), api routes and all assets and subfolders
        '/((?!_next|api|assets|.*\\..*).*)',
    ],
};

