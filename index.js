require("dotenv").config();
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

const app = express();
app.use(express.json());
app.use(cors({ origin: "*" }));

// ---------------- FIREBASE INITIALIZATION ---------------- //

if (!admin.apps.length) {
  const base64 = process.env.FIREBASE_CREDENTIALS;

  if (!base64) {
    throw new Error("❌ Missing FIREBASE_CREDENTIALS environment variable");
  }

  const serviceAccount = JSON.parse(
    Buffer.from(base64, "base64").toString("utf8")
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });

  console.log("🔥 Firebase Admin initialized");
}

const db = admin.firestore();

// --------------------------------------------------------- //


// --------------------------------------------------------- //
// 🔵 GET ALL PPT SUBMISSIONS (Firestore → JSON)
// Collection: submissions
// --------------------------------------------------------- //
app.get("/firebase/submissions", async (req, res) => {
  try {
    const snapshot = await db
      .collection("submissions")
      .orderBy("createdAt", "desc")
      .get();

    const submissions = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt
          ? data.createdAt.toDate().toISOString()
          : null,
      };
    });

    res.json({
      success: true,
      count: submissions.length,
      submissions,
    });
  } catch (error) {
    console.error("Error fetching submissions:", error);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});


// --------------------------------------------------------- //
// 🟢 GET BYTE-ESCAPE REGISTRATIONS (Firestore → JSON)
// Collection: byte-escape-registrations
// --------------------------------------------------------- //
app.get("/firebase/byte-escape", async (req, res) => {
  try {
    const snapshot = await db
      .collection("byte-escape-registrations")
      .orderBy("createdAt", "desc")
      .get();

    const registrations = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt
          ? data.createdAt.toDate().toISOString()
          : null,
      };
    });

    res.json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error("Error fetching byte escape:", error);
    res.status(500).json({ error: "Failed to fetch byte-escape registrations" });
  }
});


// --------------------------------------------------------- //
// DEFAULT ROUTE
// --------------------------------------------------------- //
app.get("/", (req, res) => {
  res.send("ByteClub Backend Running ✔️");
});


// --------------------------------------------------------- //
// START SERVER
// --------------------------------------------------------- //
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
