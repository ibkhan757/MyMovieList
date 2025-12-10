const express = require("express");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: path.join(__dirname, "credentials", ".env") });

const app = express();
const router = express.Router();
const PORT = 5050;

// Initialize Supabase Client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "templates"));

// ROUTE 1: Home Page
app.get("/", (req, res) => {
  res.render("index");
});

// ROUTE 2: About Page
app.get("/about", (req, res) => {
  res.render("about");
});

// ROUTE 3: Watchlist Page
router.get("/watchlist", (req, res) => {
    res.render("watchlist", { watchlist: [] }); 
});

// ROUTE 4: API - Get Watchlist (Supabase Version)
router.get("/api/watchlist", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ watchlist: data }); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Loading Error" }); 
  }
});

app.use("/", router);

// ROUTE 5: Add Movie (Supabase Version)
router.post("/add-movie", async (req, res) => {
  const { title, overview, vote_average, backdrop_path } = req.body;
  
  if (!title || !overview) {
      return res.status(400).json({ success: false, error: "Missing movie data." });
  }

  try {
    const { error } = await supabase
      .from('watchlist')
      .insert({ title, overview, vote_average, backdrop_path });

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Supabase Insertion Error:', err); 
    res.status(500).json({ success: false });
  }
});

// ROUTE 6: Clear All (Supabase Version)
router.post("/clear-all-movies", async (req, res) => {
  try {
    // Delete all rows where id is not 0 (effectively all rows)
    const { error } = await supabase
      .from('watchlist')
      .delete()
      .neq('id', 0); 

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Error clearing the movies" });
  }
});

// ROUTE 7: Remove Movie (Supabase Version)
router.post("/remove-movie/:id", async (req, res) => {
  try {
    const { error } = await supabase
      .from('watchlist')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Remove Error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
  console.log("Type 'stop' to shut down the server");
});