'use server';

export async function sendOtpInEmail(email) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/send-otp`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: email }),
            }
        );

        if (!response.ok) {
            const errorData = await response.json();

            return { success: false, error: errorData };
        }

        const data = await response.json();

        return { success: true, ...data };
    } catch (error) {
        return { success: false, error };
    }
}

export async function verifyOtp(email, otp) {
    try {
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/verify-otp`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: email, otp }),
            }
        );

        if (!response.ok) {
            const errorData = await response.json();

            return { success: false, error: errorData };
        }

        const data = await response.json();

        return { success: true, ...data };
    } catch (error) {
        return { success: false, error };
    }
}

