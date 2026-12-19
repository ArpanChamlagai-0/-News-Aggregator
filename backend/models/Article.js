import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  link: { type: String, required: true, unique: true },
  description: String,
  image: String,
  source: String,
  category: String,
  publishedAt: Date,
});

export default mongoose.model("Article", articleSchema);
