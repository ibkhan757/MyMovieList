const express = require("express");
const path = require("path");
const { MongoClient, ObjectId, ServerApiVersion } = require("mongodb");
require("dotenv").config({ path: path.join(__dirname, "credentials", ".env") });
const app = express();
const router = express.Router();
const PORT = 5050;
const client = new MongoClient(process.env.MONGO_CONNECTION_STRING, {
  serverApi: ServerApiVersion.v1,
});

let db, moviesCollection;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Essential middleware for processing JSON request bodies
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "templates"));

(async () => {
  try {
    await client.connect();
    db = client.db(process.env.MONGO_DB_NAME);
    moviesCollection = db.collection(process.env.MONGO_COLLECTION);
    console.log("MongoDB connection successful!"); 

    app.listen(PORT, () => {
      console.log(`Server started at http://localhost:${PORT}`);
      console.log("Type 'stop' to shut down the server");
    });
  } catch (error) {
    console.error("Connection error:", error);
  }
})();

process.stdin.setEncoding("utf8");
process.stdin.on("data", (input) => {
  if (input.trim() === "stop") {
    console.log("Shutting down the server");
    process.exit(0);
  }
});

// ROUTE 1: Home Page (Server-side rendered)
app.get("/", (req, res) => {
  res.render("index");
});

// ⭐ ROUTE 2: About Page (Satisfies "3 Application Pages" requirement)
app.get("/about", (req, res) => {
  res.render("about");
});

// ROUTE 3: Watchlist Page (Server-side rendered structure)
router.get("/watchlist", (req, res) => {
    // The movies will be loaded by fetch in the script.js file
    res.render("watchlist", { watchlist: [] }); 
});

// ROUTE 4: API Endpoint - Returns the watchlist data as JSON (Used by fetchWatchlist())
router.get("/api/watchlist", async (req, res) => {
  try {
    const movies = await moviesCollection.find({}).toArray();
    res.json({ watchlist: movies }); 
  } catch (err) {
    res.status(500).json({ error: "Loading Error" }); 
  }
});

app.use("/", router);

router.post("/add-movie", async (req, res) => {
  const { title, overview, vote_average, backdrop_path } = req.body;
  
  // Cleaned up diagnostic logging for final submission
  if (!title || !overview) {
      return res.status(400).json({ success: false, error: "Missing movie data." });
  }

  try {
    await moviesCollection.insertOne({
      title,
      overview,
      vote_average,
      backdrop_path,
    });
    res.json({ success: true });
  } catch (err) {
    console.error('DB Insertion Error:', err); 
    res.status(500).json({ success: false });
  }
});

router.post("/clear-all-movies", async (req, res) => {
  try {
    await moviesCollection.deleteMany({});
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Error clearing the movies" });
  }
});

router.post("/remove-movie/:id", async (req, res) => {
  try {
    await moviesCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Remove Error" });
  }
});