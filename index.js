const express = require("express");
const cors = require("cors");
require("dotenv").config();
const app = express();
const port = process.env.port || 3000;

//middleware
app.use(express.json());
app.use(cors());
//mongodb client setup

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://Md-Shahed-Chowdhury:${process.env.DB_PASS}@cluster0.9y5oe7g.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    const database = client.db("EcoTrack");
    const Challenges = database.collection("Challenges");
    const Tips = database.collection("Tips");
    const Events = database.collection("Events");
    const UserChallenge = database.collection("UserChallenge");

    //challenge
    app.get("/challenges", async (req, res) => {
      const cursor = Challenges.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/challenges/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await Challenges.findOne(query);
      res.send(result);
    });

    app.patch("/challenges/:id", async (req, res) => {
      const id = req.params.id;
      const participant = req.body.participants;
      const query = { _id: new ObjectId(id) };

      const update = {
        $set: {
          participants: participant + 1,
        },
      };

      const options = {};

      const result = await Challenges.updateOne(query, update, options);

      res.send(result);
    });
    app.patch("/my-challenges/:id", async (req, res) => {
      const id = req.params.id;
      const updated = req.body;
      const query = { _id: new ObjectId(id) };

      const update = {
        $set: updated,
      };

      const options = {};

      const result = await Challenges.updateOne(query, update, options);

      res.send(result);
    });

    app.post("/challenges", async (req, res) => {
      const newChallenge = req.body;
      const result = await Challenges.insertOne(newChallenge);
      res.send(result);
    });

    //challenge join
    app.post("/challenge/join/:id", async (req, res) => {
      const id = req.params.id;
      const email = req.headers.authorization.split(" ")[1];
      const userChallenge = {
        userId: email,
        challengeId: id,
        status: "Not Started",
        progress: 0,
        joinDate: new Date().toISOString().split("T")[0],
      };
      const result = await UserChallenge.insertOne(userChallenge);
      res.send(result);
    });
    //my challenges
    app.get("/mychallenges", async (req, res) => {
      const email = req.headers.authorization.split(" ")[1];
      console.log(email);
      const query = { createdBy: email };
      const cursor = Challenges.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });
    //my challenge delete
    app.delete("/challenges/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await Challenges.deleteOne(query);
      res.send(result);
    });

    //my activities
    app.get("/my-activities", async (req, res) => {
      const email = req.headers.authorization.split(" ")[1];

      const result = await UserChallenge.aggregate([
        {
          $match: { userId: email },
        },
        {
          $lookup: {
            from: "Challenges",
            let: { challengeId: { $toObjectId: "$challengeId" } },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$_id", "$$challengeId"] },
                },
              },
            ],
            as: "challengeInfo",
          },
        },
        {
          $unwind: "$challengeInfo",
        },
        {
          $project: {
            _id: 1,
            userId: 1,
            status: 1,
            progress: 1,
            joinDate: 1,
            challenge: "$challengeInfo",
          },
        },
      ]).toArray();

      res.send(result);
    });


    //my activities:id
    app.get("/my-activities/:id", async (req, res) => {
      const email = req.headers.authorization.split(" ")[1];
      const id = req.params.id;
      const result = await UserChallenge.aggregate([
        {
          $match: { userId: email, _id: new ObjectId(id) },
        },
        {
          $lookup: {
            from: "Challenges",
            let: { challengeId: { $toObjectId: "$challengeId" } },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$_id", "$$challengeId"] },
                },
              },
            ],
            as: "challengeInfo",
          },
        },
        {
          $unwind: "$challengeInfo",
        },
        {
          $project: {
            _id: 1,
            userId: 1,
            status: 1,
            progress: 1,
            joinDate: 1,
            challenge: "$challengeInfo",
          },
        },
      ]).toArray();

      res.send(result);
    });
 
    app.patch("/my-activities/:id", async (req, res) => {
      const id = req.params.id;
      const updatedStatus = req.body.status;
      const query = { _id: new ObjectId(id) };

      const update = {
        $set: {
          status: updatedStatus,
        },
      };

      const options = {};

      const result = await UserChallenge.updateOne(query, update, options);

      res.send(result);
    });

    //tips
    app.get("/tips", async (req, res) => {
      const cursor = Tips.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    //events
    app.get("/events", async (req, res) => {
      const cursor = Events.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);
app.get("/",(req,res)=>{res.send("server is running")});
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});