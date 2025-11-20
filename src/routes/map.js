import express from "express";


const router = express.Router();

// router.post("/register", registerUser);
router.post("/search", async (req, res) => {
  const q = req.query.q;

  if (!q) {
    return res.status(400).json({ error: "Query parameter q is required" });
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${q}`,
      {
        headers: {
          "User-Agent": "MyServerApp/1.0 (email@example.com)",
          "Accept-Language": "en",
        },
      }
    );

    const data = await response.json();
    return res.json(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});


export default router;
