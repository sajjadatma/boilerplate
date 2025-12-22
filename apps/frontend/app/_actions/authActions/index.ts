'use server';

import { fetchWithAuth } from '@/app/utils/fetch-with-auth';
import { auth, signIn, signOut } from '@/auth';

// Define return types
type AuthError = {
    message: string;
    [key: string]: any;
};

type SignupResponse =
    | {
          success: true;
          [key: string]: any;
      }
    | {
          success: false;
          error: AuthError;
      };

type SignInResponse =
    | {
          success: true;
          user: any;
      }
    | {
          success: false;
          error: AuthError;
      };

type LogoutResponse = any;

// Handle Sign up with credentials
export async function handleSignupWithCredentials(formData: {
    firstName?: string;
    lastName?: string;
    email: string;
    password: string;
    confirmPassword?: string;
}): Promise<SignupResponse> {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/signup`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            }
        );
        console.log(`signup response`, response);

        if (!response.ok) {
            const errorData = await response.json();
            return { success: false, error: errorData };
        }

        const data = await response.json();
        return { success: true, ...data };
    } catch (error) {
        return {
            success: false,
            error: {
                message:
                    'An error occurred during registration. Please try again.',
            },
        };
    }
}

// Handle sign in with credentials for users
export async function handleSignInWithCredentials(
    email: string,
    password: string
): Promise<SignInResponse> {
    try {
        const result = await signIn('credentials', {
            email,
            password,
            redirect: false,
        });
        console.log(`sign in response from auth actions`, result);

        if (!result) {
            return {
                success: false,
                error: {
                    message: 'Invalid email or password',
                },
            };
        }

        if (result) {
            // Get the session to return user data
            try {
                // Wait for NextAuth session to be established
                await new Promise(resolve => setTimeout(resolve, 1500));
                const session = await auth();

                return {
                    success: true,
                    user: session?.user,
                };
            } catch (sessionError) {
                // Even if session retrieval fails, sign in was successful
                return {
                    success: true,
                    user: null,
                };
            }
        }

        return {
            success: false,
            error: {
                message: 'Sign in failed. Please try again.',
            },
        };
    } catch (error) {
        return {
            success: false,
            error: {
                message: 'Invalid email or password',
            },
        };
    }
}

export async function handleLogOut(
    redirect: boolean | string = true
): Promise<LogoutResponse> {
    const response = await fetchWithAuth(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/logout`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );
    await signOut({
        redirectTo: redirect
            ? typeof redirect === 'string'
                ? redirect
                : '/login'
            : '/login',
    });
    return response;
}

