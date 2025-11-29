import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { User, Post } from "./models/user.models.js";

const app = express();
app.use(express.json());

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://admin:admin@cluster0.wnn8nim.mongodb.net/?appName=Cluster0";

mongoose.set("strictQuery", true);
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB via mongoose"))
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });

app.get("/", (_req, res) => {
  res.send("Hello World");
});

app.get("/users", async (_req, res) => {
  try {
    const users = await User.find();
    res.json({ users });
  } catch (err) {
    console.error("Failed fetching users:", err);
    res.status(500).json({ message: "failed fetching users" });
  }
});

app.post("/create-user", async (req, res) => {
  const { name, age, phone } = req.body;
  if (!name || !age || !phone) {
    return res
      .status(400)
      .json({ message: "name, age and phone are required" });
  }
  try {
    const newUser = new User({ name, age, phone });
    const saved = await newUser.save();
    res.status(201).json({ message: "User created successfully", user: saved });
  } catch (error) {
    console.error("Error in creating user :: ", error);
    res.status(500).json({ message: "failed inserting user!" });
  }
});


app.get("/users/search", async (req, res) => {
  const { name } = req.query;
  if (!name) {
    return res.status(400).json({ message: "name query param is required" });
  }
  try {

    const regex = new RegExp(name, "i");
    const users = await User.find({ name: { $regex: regex } });
    res.json({ users });
  } catch (err) {
    console.error("Failed searching users by name:", err);
    res.status(500).json({ message: "failed searching users" });
  }
});


app.get("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "invalid user id" });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "user not found" });
    res.json({ user });
  } catch (err) {
    console.error("Failed fetching user by id:", err);
    res.status(500).json({ message: "failed fetching user" });
  }
});

app.get("/posts", async (_req, res) => {
  try {
    const posts = await Post.find().populate("userId", "name age phone");
    res.json({ posts });
  } catch (err) {
    console.error("Failed fetching posts:", err);
    res.status(500).json({ message: "failed fetching posts" });
  }
});

app.post("/create-post", async (req, res) => {
  const { userId, postTitle, postDesc } = req.body;
  if (!userId || !postTitle || !postDesc) {
    return res
      .status(400)
      .json({ message: "userId, postTitle and postDesc are required" });
  }
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "user not found" });

    const newPost = new Post({ userId, postTitle, postDesc });
    const saved = await newPost.save();
    res.status(201).json({ message: "Post created successfully", post: saved });
  } catch (error) {
    console.error("Error in creating post :: ", error);
    res.status(500).json({ message: "failed inserting post!" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is listening at port ${PORT}`);
});
