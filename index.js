const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_US}:${process.env.DB_PASS}@cluster0.vdc0dd0.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    const mealsDB = client.db("mealsdb");
    const mealsCollection = mealsDB.collection("meals");

    // ✅ Get ALL meals
    app.get("/meals", async (req, res) => {
      const meals = await mealsCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      res.send(meals);
    });

    // ✅Get LATEST 4 meals
    app.get("/meals/latest", async (req, res) => {
      const meals = await mealsCollection
        .find({})
        .sort({ createdAt: -1 })
        .limit(4)
        .toArray();
      res.send(meals);
    });

    // Get single meal details
    app.get("/meals/:id", async (req, res) => {
      const id = req.params.id;
      const meal = await mealsCollection.findOne({
        _id: new ObjectId(id),
      });
      res.send(meal);
    });

    //  Add new meal (ADMIN)
    // Add meal API
    app.post("/meals", async (req, res) => {
      try {
        const newMeal = {
          ...req.body,
          createdAt: new Date(),
        };
        const result = await mealsCollection.insertOne(newMeal);
        res.status(201).json(result);
      } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to add meal" });
      }
    });

    await client.db("admin").command({ ping: 1 });
    console.log("MongoDB connected successfully!");
  } 
  finally {
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("BaserMeal server is running");
});

app.listen(port, () => {
  console.log(`BaserMeal server running on port ${port}`);
});
