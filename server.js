require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* =========================
   HOME PAGE ROUTE (FIX FOR BLANK PAGE)
========================= */
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* =========================
   GET ACCESS TOKEN
========================= */
async function getAccessToken() {
    const response = await axios.post(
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

    return response.data.access_token;
}

/* =========================
   CREATE CANDIDATE API
========================= */
app.post("/candidate", async (req, res) => {

    try {

        const token = await getAccessToken();

        const zohoResponse = await axios.post(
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
                    Authorization: `Zoho-oauthtoken ${token}`
                }
            }
        );

        console.log("SUCCESS:", zohoResponse.data);

        res.json({
            success: true,
            data: zohoResponse.data
        });

    } catch (err) {
        console.log("ERROR:", err.response?.data || err.message);

        res.status(500).json({
            success: false,
            error: err.response?.data || err.message
        });
    }

});

/* =========================
   SERVER START
========================= */
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});