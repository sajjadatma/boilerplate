'use server';
import { fetchWithAuth } from '@/utils/fetch-with-auth';
import { revalidateTag } from 'next/cache';
import { cookies } from 'next/headers';
const COOKIE_NAME = 'tripwheel_access';
const baseurl = process.env.NEXT_PUBLIC_API_BASE_URL;
// Add cache tags for better cache management

export async function getAllAccessKeys() {
    try {
        const response = await fetchWithAuth(`${baseurl}/access-key/get-all`, {
            method: 'GET',
            next: { revalidate: 0, tags: ['access-keys'] },
        });
        if (response.ok) {
            const result = await response.json();
            return {
                success: true,
                result,
            };
        }
    } catch (error) {
        return {
            success: false,
            error,
        };
    }
}

export async function generateSiteAccessKey(data) {
    try {
        const response = await fetchWithAuth(`${baseurl}/access-key/create`, {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
            },
            next: { revalidate: 0, tags: ['access-keys'] },
        });
        const result = await response.json();
        console.log(`result`, result);

        if (response.ok) {
            revalidateTag('access-keys');
            return {
                success: true,
                result,
            };
        } else {
            return {
                success: false,
                error: {
                    message: result?.message,
                },
            };
        }
    } catch (error) {
        return {
            success: false,
            error,
        };
    }
}

export async function deleteAccessKey(id) {
    try {
        const response = await fetchWithAuth(
            `${baseurl}/access-key/delete/${id}`,
            {
                method: 'DELETE',
            }
        );
        const result = await response.json();

        if (response.ok) {
            revalidateTag('access-keys');
            return {
                success: true,
                result,
            };
        } else {
            return {
                success: false,
                error: {
                    message: result?.message,
                },
            };
        }
    } catch (error) {
        return {
            success: false,
            error,
        };
    }
}

export async function validateAccessKey(data) {
    try {
        const response = await fetch(
            `${baseurl}/access-key/access-site-access-key`,
            {
                method: 'POST',
                body: JSON.stringify(data),
                headers: {
                    'Content-Type': 'application/json',
                },
                next: { revalidate: 0 },
            }
        );
        const result = await response.json();
        console.log(`result`, result);

        if (result.success === true) {
            // Store in secure HTTP-only cookie
            const cookieStore = await cookies();
            const cookieData = {
                validated: true,
                accessData: result?.data,
                timestamp: new Date().toISOString(),
            };

            cookieStore.set(COOKIE_NAME, JSON.stringify(cookieData), {
                httpOnly: true, // Not accessible via JavaScript (more secure)
                secure: process.env.NODE_ENV === 'production', // HTTPS only in production
                sameSite: 'strict',
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: '/',
            });
            return {
                success: true,
                result,
            };
        } else {
            return {
                success: false,
                error: {
                    message: result?.message,
                },
            };
        }
    } catch (error) {
        console.error('Error validating access key:', error);
        return {
            success: false,
            error,
        };
    }
}

export async function checkAccessCookie() {
    try {
        const cookieStore = await cookies();
        const cookie = cookieStore.get(COOKIE_NAME);

        if (cookie?.value) {
            const data = JSON.parse(cookie.value);
            return data;
        }
        return null;
    } catch (error) {
        console.error('Cookie check error:', error);
        return null;
    }
}

export async function clearAccessCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}

