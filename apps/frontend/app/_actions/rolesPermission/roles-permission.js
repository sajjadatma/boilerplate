'use server';
import { fetchWithAuth } from '@/utils/fetch-with-auth';

export async function getAllRolesPermission() {
    try {
        const response = await fetchWithAuth(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/admin/roles-permissions`,
            {
                method: 'GET',
                next: { revalidate: 0 },
            }
        );
        const res = await response.json();

        if (response.ok) {
            return {
                success: true,
                data: res?.data,
            };
        }
    } catch (error) {
        return {
            success: false,
            error: 'There was an error while fetching roles and permissions',
        };
    }
}

