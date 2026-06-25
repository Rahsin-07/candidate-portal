import axios from "axios";

export default async function handler(req, res) {

    if (req.method !== "POST") {
        return res.status(405).json({ message: "Only POST allowed" });
    }

    try {

        // 1. Get Access Token
        const tokenRes = await axios.post(
            "https://accounts.zoho.in/oauth/v2/token",
            null,
            {
                params: {
                    refresh_token: process.env.REFRESH_TOKEN,
                    client_id: process.env.CLIENT_ID,
                    client_secret: process.env.CLIENT_SECRET,
                    grant_type: "refresh_token"
                }
            }
        );

        const accessToken = tokenRes.data.access_token;

        // 2. Send to Zoho Recruit
        const response = await axios.post(
            "https://recruit.zoho.in/recruit/v2/Candidates",
            {
                data: [
                    {
                        First_Name: req.body.firstName,
                        Last_Name: req.body.lastName,
                        Email: req.body.email,
                        Mobile: req.body.phone,
                        City: req.body.city,
                        Experience_in_Years: req.body.experience,
                        Current_Job_Title: req.body.jobTitle,
                        Expected_Salary: req.body.salary,
                        Skill_Set: req.body.skillSet
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Zoho-oauthtoken ${accessToken}`
                }
            }
        );

        return res.status(200).json({
            success: true,
            data: response.data
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
}