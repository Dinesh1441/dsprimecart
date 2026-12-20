// src/controllers/productController.js
import Product from "../models/productModel.js";
import Category from "../models/categoryModel.js";
import Subcategory from "../models/subCategoryModel.js";
import {
  getUploadedFiles,
  deleteStoredImage,
} from "../utils/uploadMedia.js";

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id));

const parseIdArray = (input) => {
  if (!input) return [];
  const arr = Array.isArray(input) ? input : [input];
  return [...new Set(arr.flatMap((v) => String(v).split(",")).map((s) => s.trim()).filter(isValidObjectId))];
};

// ── Validators ────────────────────────────────────────
async function validateCategoryIds(ids) {
  if (!ids.length) return { ok: false, message: "At least one category is required." };
  const count = await Category.countDocuments({ _id: { $in: ids } });
  if (count !== ids.length) return { ok: false, message: "One or more categories not found." };
  return { ok: true };
}

async function validateSubcategoryIds(ids, categoryIds) {
  if (!ids.length) return { ok: true };
  const subs = await Subcategory.find({ _id: { $in: ids } }).lean();
  if (subs.length !== ids.length) return { ok: false, message: "One or more subcategories not found." };

  // Every subcategory must belong to at least one of the selected categories
  const catSet = new Set(categoryIds.map(String));
  for (const s of subs) {
    const parentIds = (s.categories || []).map(String);
    if (!parentIds.some((id) => catSet.has(id))) {
      return { ok: false, message: `Subcategory "${s.name}" does not belong to any selected category.` };
    }
  }
  return { ok: true };
}

// ── Image helpers ─────────────────────────────────────
function extractImages(reqFiles) {
  // getUploadedFiles returns [{ filename, originalName, path, mimetype, size }]
  const items = getUploadedFiles(reqFiles || []);
  const paths = items.map((i) => i.path); // e.g. /uploads/products/xxx.jpg
  return {
    // convention: first uploaded file is the cover image
    cover: paths[0] || "",
    gallery: paths.slice(1),
    all: paths,
  };
}

/* ─────────────────────────────────────────────────────────
   POST /api/products
   ───────────────────────────────────────────────────────── */
export const addProduct = async (req, res) => {
  let uploadedPaths = [];
  try {
    const {
      name, slug, shortdes = "", longdes = "",
      stock = "0", mrp, price, hasVariant = "false",
      metaTitle = "", metaDescription = "", metaTags = "",
      amazonLink = "", flipkartLink = "", meeshoLink = "",
    } = req.body;

    if (!name?.trim() || !slug?.trim()) {
      return res.status(400).json({ success: false, message: "Name and slug are required." });
    }
    if (price === undefined || Number(price) <= 0) {
      return res.status(400).json({ success: false, message: "Price must be greater than 0." });
    }
    if (mrp !== undefined && mrp !== "" && Number(mrp) < Number(price)) {
      return res.status(400).json({ success: false, message: "MRP cannot be less than price." });
    }

    // Categories / subcategories
    const categoryIds = parseIdArray(req.body.categoryIds || req.body["categoryIds[]"]);
    const subcategoryIds = parseIdArray(req.body.subcategoryIds || req.body["subcategoryIds[]"]);
    const linkProductIds = parseIdArray(req.body.linkProductIds || req.body["linkProductIds[]"]);

    const catCheck = await validateCategoryIds(categoryIds);
    if (!catCheck.ok) return res.status(400).json({ success: false, message: catCheck.message });

    const subCheck = await validateSubcategoryIds(subcategoryIds, categoryIds);
    if (!subCheck.ok) return res.status(400).json({ success: false, message: subCheck.message });

    // Images
    const { cover, gallery, all } = extractImages(req.files);
    uploadedPaths = all;
    if (!cover) {
      return res.status(400).json({ success: false, message: "Main image is required." });
    }

    // Duplicate slug (race-safe via unique index catch)
    const exists = await Product.findOne({ slug: slug.trim().toLowerCase() });
    if (exists) {
      await Promise.all(uploadedPaths.map((p) => deleteStoredImage(p).catch(() => {})));
      return res.status(409).json({ success: false, message: "A product with this slug already exists." });
    }



    const product = await Product.create({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      shortdes: String(shortdes).trim(),
      longdes: String(longdes).trim(),
      stock: Number(stock) || 0,
      mrp: mrp === "" || mrp === undefined ? undefined : Number(mrp),
      price: Number(price),
      hasVariant: hasVariant === "true" || hasVariant === true,
      categoryIds,
      subcategoryIds,
      linkProductIds,
      image: cover,
      multiImage: gallery,
      metaTitle, metaDescription, metaTags,
      amazonLink, flipkartLink, meeshoLink,
    });

    const populated = await product.populate([
      { path: "categoryIds", select: "name slug" },
      { path: "subcategoryIds", select: "name slug" },
    ]);

    return res.status(201).json({ success: true, message: "Product created.", data: populated });
  } catch (error) {
    await Promise.all(uploadedPaths.map((p) => deleteStoredImage(p).catch(() => {})));

    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "A product with this slug already exists." });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("addProduct error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/products
   ?page=&limit=&searchTerm=&sortBy=&sortDir=&categoryId=&subcategoryId=
   ───────────────────────────────────────────────────────── */
export const getProducts = async (req, res) => {
  try {
    const {
      limit: rawLimit = "10",
      page: rawPage = "1",
      searchTerm,
      sortBy,
      sortDir = "desc",
      categoryId,
      subcategoryId,
    } = req.query;

    console.log("getProducts query:", req.query);

    const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 10, 1), 100);
    const page = Math.max(parseInt(rawPage, 10) || 1, 1);
    const skip = (page - 1) * limit;

    const query = {};
    if (categoryId && isValidObjectId(categoryId)) query.categoryIds = categoryId;
    if (subcategoryId && isValidObjectId(subcategoryId)) query.subcategoryIds = subcategoryId;

    if (searchTerm?.trim()) {
      const rx = { $regex: searchTerm.trim(), $options: "i" };
      query.$or = [{ name: rx }, { slug: rx }, { metaTags: rx }];
    }

    const allowedSort = ["name", "slug", "price", "stock", "createdAt", "updatedAt"];
    const sortField = allowedSort.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = sortDir === "asc" ? 1 : -1;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("categoryIds", "name slug")
        .populate("subcategoryIds", "name slug")
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total, page, limit,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("getProducts error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/products/:id
   ───────────────────────────────────────────────────────── */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const q = isValidObjectId(id) ? { _id: id } : { slug: id };

    const product = await Product.findOne(q)
      .populate("categoryIds", "name slug")
      .populate("subcategoryIds", "name slug")
      .populate("linkProductIds", "name slug image");

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    console.error("getProductById error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   PUT /api/products/:id
   Body: same as POST + optional files
   Also accepts:
     - removeImage=true           → delete cover
     - removeGallery=a.jpg,b.jpg  → remove specific gallery files (by filename only)
   ───────────────────────────────────────────────────────── */
export const updateProduct = async (req, res) => {
  const newlyUploaded = [];
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    const {
      name, slug, shortdes, longdes,
      stock, mrp, price, hasVariant,
      metaTitle, metaDescription, metaTags,
      amazonLink, flipkartLink, meeshoLink,
      removeImage, removeGallery,
    } = req.body;

    // Categories/subcategories (if sent)
    if (req.body.categoryIds !== undefined) {
      const categoryIds = parseIdArray(req.body.categoryIds || req.body["categoryIds[]"]);
      const check = await validateCategoryIds(categoryIds);
      if (!check.ok) return res.status(400).json({ success: false, message: check.message });
      product.categoryIds = categoryIds;

      if (req.body.subcategoryIds !== undefined) {
        const subIds = parseIdArray(req.body.subcategoryIds || req.body["subcategoryIds[]"]);
        const subCheck = await validateSubcategoryIds(subIds, categoryIds);
        if (!subCheck.ok) return res.status(400).json({ success: false, message: subCheck.message });
        product.subcategoryIds = subIds;
      }
    } else if (req.body.subcategoryIds !== undefined) {
      const subIds = parseIdArray(req.body.subcategoryIds || req.body["subcategoryIds[]"]);
      const subCheck = await validateSubcategoryIds(subIds, product.categoryIds.map(String));
      if (!subCheck.ok) return res.status(400).json({ success: false, message: subCheck.message });
      product.subcategoryIds = subIds;
    }

    if (req.body.linkProductIds !== undefined) {
      product.linkProductIds = parseIdArray(req.body.linkProductIds || req.body["linkProductIds[]"]);
    }

    // Slug uniqueness
    if (slug && slug.trim().toLowerCase() !== product.slug) {
      const taken = await Product.findOne({
        slug: slug.trim().toLowerCase(),
        _id: { $ne: id },
      });
      if (taken) return res.status(409).json({ success: false, message: "Another product uses this slug." });
    }

    // Simple fields
    if (name !== undefined) product.name = name.trim();
    if (slug !== undefined) product.slug = slug.trim().toLowerCase();
    if (shortdes !== undefined) product.shortdes = String(shortdes).trim();
    if (longdes !== undefined) product.longdes = String(longdes).trim();
    if (stock !== undefined) product.stock = Number(stock) || 0;
    if (price !== undefined) product.price = Number(price);
    if (mrp !== undefined) product.mrp = mrp === "" ? undefined : Number(mrp);
    if (hasVariant !== undefined) product.hasVariant = hasVariant === "true" || hasVariant === true;
    if (metaTitle !== undefined) product.metaTitle = metaTitle;
    if (metaDescription !== undefined) product.metaDescription = metaDescription;
    if (metaTags !== undefined) product.metaTags = metaTags;
    if (amazonLink !== undefined) product.amazonLink = amazonLink;
    if (flipkartLink !== undefined) product.flipkartLink = flipkartLink;
    if (meeshoLink !== undefined) product.meeshoLink = meeshoLink;

    // MRP vs price sanity after updates
    if (product.mrp != null && Number(product.mrp) < Number(product.price)) {
      return res.status(400).json({ success: false, message: "MRP cannot be less than price." });
    }

    // Image updates
    const incoming = extractImages(req.files);
    newlyUploaded.push(...incoming.all);

    // Remove cover if requested OR if a new cover was uploaded
    const oldCover = product.image;
    if (incoming.cover) {
      product.image = incoming.cover;
      if (oldCover) await deleteStoredImage(oldCover).catch(() => {});
    } else if (removeImage === "true") {
      product.image = "";
      if (oldCover) await deleteStoredImage(oldCover).catch(() => {});
    }

    // Gallery removals
    if (removeGallery) {
      const filenames = new Set(
        String(removeGallery).split(",").map((f) => f.trim()).filter(Boolean)
      );
      const kept = [];
      for (const path of product.multiImage) {
        const file = path.split("/").pop();
        if (filenames.has(file)) {
          await deleteStoredImage(path).catch(() => {});
        } else {
          kept.push(path);
        }
      }
      product.multiImage = kept;
    }

    // Append new gallery images
    if (incoming.gallery.length) {
      product.multiImage = [...product.multiImage, ...incoming.gallery];
    }

    await product.save();
    const populated = await product.populate([
      { path: "categoryIds", select: "name slug" },
      { path: "subcategoryIds", select: "name slug" },
      { path: "linkProductIds", select: "name slug image" },
    ]);

    return res.status(200).json({ success: true, message: "Product updated.", data: populated });
  } catch (error) {
    await Promise.all(newlyUploaded.map((p) => deleteStoredImage(p).catch(() => {})));

    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "A product with this slug already exists." });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    console.error("updateProduct error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   DELETE /api/products/:id
   ───────────────────────────────────────────────────────── */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid product id." });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    // Remove from any other product's linkProductIds
    await Product.updateMany(
      { linkProductIds: product._id },
      { $pull: { linkProductIds: product._id } }
    );

    // Delete files
    await Promise.all(
      [product.image, ...product.multiImage]
        .filter(Boolean)
        .map((p) => deleteStoredImage(p).catch(() => {}))
    );

    await product.deleteOne();
    return res.status(200).json({ success: true, message: "Product deleted." });
  } catch (error) {
    console.error("deleteProduct error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getProductBySlug = async (req, res) => {

  try {
    const { slug } = req.params;
    console.log("slug", slug);
    const product = await Product.findOne({ slug })
      .populate("categoryIds", "name slug image")
      .populate("subcategoryIds", "name slug image")
      .populate("linkProductIds", "name slug image");

    if (!product)
      return res.status(404).json({ success: false, message: "Product not found." });

    return res.status(200).json({ success: true, product });
  } catch (error) {
    console.error("getProductBySlug error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};