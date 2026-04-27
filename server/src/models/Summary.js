import mongoose from "mongoose";

const summarySchema = new mongoose.Schema(
  {
    inputLength: { type: Number, required: true },
    summary: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Summary", summarySchema);
