import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
});

const PostSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  postTitle: String,
  postDesc: String,
});

// Use conventional model names (User, Post)
export const User = mongoose.model("User", UserSchema);
export const Post = mongoose.model("Post", PostSchema);
