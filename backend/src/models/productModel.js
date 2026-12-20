// src/models/productModel.js
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortdes: { type: String, default: "" },
    longdes: { type: String, default: "" },

    stock: { type: Number, default: 0, min: 0 },
    mrp: { type: Number, min: 0 },
    price: { type: Number, required: true, min: 0 },
    hasVariant: { type: Boolean, default: false },

    categoryIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    ],
    subcategoryIds: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Subcategory" },
    ],
    linkProductIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],

    image: { type: String, default: "" },
    multiImage: [{ type: String }],

    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    metaTags: { type: String, default: "" },

    amazonLink: { type: String, default: "" },
    flipkartLink: { type: String, default: "" },
    meeshoLink: { type: String, default: "" },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", shortdes: "text", metaTags: "text" });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;