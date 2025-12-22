'use server';
import { fetchWithAuth } from '@/utils/fetch-with-auth';
import { revalidatePath } from 'next/cache';

export async function getAllUser() {
    try {
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/`,
            {
                method: 'GET',
                next: { revalidate: 0 },
            }
        );
        const data = await response.json();

        if (response.ok) {
            return {
                success: true,
                users: data?.users,
            };
        }
    } catch (error) {
        return {
            success: false,
            error: 'There was an error while fetching User Details',
        };
    }
}
// get user by id
export async function getUserById(id) {
    try {
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/${id}`,
            {
                method: 'GET',
                next: { revalidate: 0 },
            }
        );
        const user = await response.json();

        if (response.ok) {
            return {
                success: true,
                user,
            };
        }
    } catch (error) {
        return {
            success: false,
            error: 'There was an error while fetching User Details',
        };
    }
}

//get user by email
export async function getUserByEmail(email) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/email/${email}`,
            {
                method: 'GET',
            }
        );
        const user = await response.json();
        if (response.ok) {
            return {
                success: true,
                user,
            };
        }
    } catch (error) {
        return { success: false, error };
    }
}

// update user information by id

export async function updateUserInformationById(id, data) {
    try {
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/${id}`,
            {
                method: 'PATCH',
                body: JSON.stringify(data),
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
        const user = await response.json();

        if (response.ok) {
            revalidatePath('/');
            return {
                success: true,
                user,
            };
        } else {
            return {
                success: false,
                error: user.message || 'Failed to update user information',
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error.message || 'Network error occurred',
        };
    }
}

// forgotted password update with email
export async function forgotAndUpdatePassword(email, password) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/forgot-update-password/${email}`,
            {
                method: 'PATCH',
                body: JSON.stringify({
                    password: password,
                }),
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
        const user = await response.json();

        if (response.ok) {
            return {
                success: true,
                user,
            };
        } else {
            return {
                success: false,
                error: 'Failed to update password',
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error?.message || 'Something went wrong',
        };
    }
}

// Reset password

export async function changeUserPassword(oldPassword, newPassword) {
    try {
        const data = {
            old_password: oldPassword,
            new_password: newPassword,
        };
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/user/reset-password`,
            {
                method: 'PATCH',
                body: JSON.stringify(data),
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
        const result = await response.json();

        if (response.ok) {
            return {
                success: true,
                result,
            };
        } else {
            return {
                success: false,
                error: 'Failed to reset password',
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error?.message || 'Something went wrong',
        };
    }
}

// delete profile photo

export async function removeProfilePhoto(public_id) {
    try {
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/upload/delete-profile-photo`,
            {
                method: 'POST',
                body: JSON.stringify(public_id),
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );
        const result = await response.json();

        if (response.ok) {
            return {
                success: true,
                result,
            };
        } else {
            return {
                success: false,
                error: 'Failed to reset password',
            };
        }
    } catch (error) {
        return {
            success: false,
            error: error?.message || 'Something went wrong',
        };
    }
}

