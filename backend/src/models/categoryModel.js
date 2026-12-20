import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
  },
  { timestamps: true,  toJSON: { virtuals: true }, toObject: { virtuals: true } } 
);


categorySchema.virtual("subcategories", {
  ref: "Subcategory",
  localField: "_id",
  foreignField: "categories", // 👈 Subcategory.categories is an array of Category refs
});

// Reuse if already compiled (avoids OverwriteModelError on hot reload)
const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);

export default Category;