export const sendMail = async (recipientEmail, subject, htmlContent) => {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            htmlContent,
            sender: {
                email: process.env.SENDER_EMAIL,
                name: 'Airbnb Clone',
            },
            subject,
            to: [{ email: recipientEmail }]
        })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Brevo API error (${response.status}): ${JSON.stringify(errorData)}`)
    }
}
