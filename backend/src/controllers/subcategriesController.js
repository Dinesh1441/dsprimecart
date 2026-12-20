// src/controllers/subcategoryController.js
import Subcategory from "../models/subCategoryModel.js";
import Category from "../models/categoryModel.js";
import { getUploadedFiles, deleteStoredImage } from "../utils/uploadMedia.js";

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Parse "id1,id2,id3" | ["id1","id2"] → ["id1","id2"]
function parseCategoryIds(input) {
  if (!input) return [];
  const arr = Array.isArray(input) ? input : String(input).split(",");
  return [...new Set(arr.map((s) => String(s).trim()).filter(isValidObjectId))];
}

// Ensure every id exists in Category collection
async function validateCategoryIds(ids) {
  if (!ids.length) return { ok: false, message: "At least one category is required." };
  const found = await Category.countDocuments({ _id: { $in: ids } });
  if (found !== ids.length) {
    return { ok: false, message: "One or more selected categories do not exist." };
  }
  return { ok: true };
}

/* ─────────────────────────────────────────────────────────
   POST /api/subcategories   (protected)
   ───────────────────────────────────────────────────────── */
export const addSubcategory = async (req, res) => {
  let image;
  try {
    const { name, slug, description } = req.body;

    // 1. Validate input
    if (!name?.trim() || !slug?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, slug and description are required.",
      });
    }

    // 2. Category ids (required)
    const categoryIds = parseCategoryIds(req.body.categories);
    const catCheck = await validateCategoryIds(categoryIds);
    if (!catCheck.ok) {
      return res.status(400).json({ success: false, message: catCheck.message });
    }

    // 3. Image
    const uploadedFiles = getUploadedFiles(req.files, "subcategory");

    image = uploadedFiles[0]?.path || "";
    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Subcategory image is required.",
      });
    }

    // 4. Duplicate slug check (race-safe path is the catch below)
    const existing = await Subcategory.findOne({ slug: slug.trim().toLowerCase() });
    if (existing) {
      await deleteStoredImage(image);
      return res.status(409).json({
        success: false,
        message: "A subcategory with this slug already exists.",
      });
    }

    // 5. Create
    const subcategory = await Subcategory.create({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim(),
      image,
      categories: categoryIds,
    });

    // 6. Populate categories for the response
    const populated = await subcategory.populate("categories", "name slug");

    return res.status(201).json({
      success: true,
      message: "Subcategory added successfully",
      data: populated,
    });
  } catch (error) {
    if (image) await deleteStoredImage(image).catch(() => {});

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A subcategory with this slug already exists.",
      });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    console.error("addSubcategory error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/subcategories
   ?page=&limit=&searchTerm=&filterBy=&sortBy=&sortDir=&categoryId=
   ───────────────────────────────────────────────────────── */
export const getSubcategories = async (req, res) => {
  try {
    const {
      limit: rawLimit = "10",
      page: rawPage = "1",
      searchTerm,
      filterBy,
      sortBy,
      sortDir = "desc",
      categoryId, // optional: filter by a specific category
    } = req.query;

    // 1. Pagination
    const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 10, 1), 100);
    const page = Math.max(parseInt(rawPage, 10) || 1, 1);
    const skip = (page - 1) * limit;

    // 2. Query
    const query = {};

    // 2a. Filter by category
    if (categoryId && isValidObjectId(categoryId)) {
      query.categories = categoryId;
    }

    // 2b. Search
    if (searchTerm?.trim()) {
      const rx = { $regex: searchTerm.trim(), $options: "i" };
      const allowed = ["name", "slug", "description"];
      const fields = filterBy
        ? (Array.isArray(filterBy) ? filterBy : String(filterBy).split(","))
            .map((f) => f.trim())
            .filter((f) => allowed.includes(f))
        : allowed;

      if (fields.length) {
        query.$or = fields.map((f) => ({ [f]: rx }));
      }
    }

    // 3. Sort
    const allowedSort = ["name", "slug", "createdAt", "updatedAt"];
    const sortField = allowedSort.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = sortDir === "asc" ? 1 : -1;
    const sort = { [sortField]: sortDirection };

    // 4. Parallel query + count, populate categories
    const [subcategories, total] = await Promise.all([
      Subcategory.find(query)
        .populate("categories", "name slug")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(), // ← lean() for read perf (no hydration)
      Subcategory.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: subcategories,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("getSubcategories error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   GET /api/subcategories/:id
   ───────────────────────────────────────────────────────── */
export const getSubcategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = isValidObjectId(id) ? { _id: id } : { slug: id };
    const subcategory = await Subcategory.findOne(query).populate(
      "categories",
      "name slug"
    );

    if (!subcategory) {
      return res.status(404).json({ success: false, message: "Subcategory not found." });
    }

    return res.status(200).json({ success: true, data: subcategory });
  } catch (error) {
    console.error("getSubcategoryById error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   PUT /api/subcategories/:id   (protected)
   ───────────────────────────────────────────────────────── */
export const updateSubcategory = async (req, res) => {
  let newImage;
  try {
    const { id } = req.params;
    const { name, slug, description } = req.body;

    const subcategory = await Subcategory.findById(id);
    if (!subcategory) {
      return res.status(404).json({ success: false, message: "Subcategory not found." });
    }

    // 1. Category ids if provided
    if (req.body.categories !== undefined) {
      const categoryIds = parseCategoryIds(req.body.categories);
      const catCheck = await validateCategoryIds(categoryIds);
      if (!catCheck.ok) {
        return res.status(400).json({ success: false, message: catCheck.message });
      }
      subcategory.categories = categoryIds;
    }

    // 2. Slug uniqueness if changed
    if (slug && slug.trim().toLowerCase() !== subcategory.slug) {
      const taken = await Subcategory.findOne({
        slug: slug.trim().toLowerCase(),
        _id: { $ne: id },
      });
      if (taken) {
        return res.status(409).json({
          success: false,
          message: "Another subcategory already uses this slug.",
        });
      }
    }

    // 3. Optional new image → replace old
    const uploadedFiles = getUploadedFiles(req.files, "subcategory");

    newImage = uploadedFiles[0]?.path || "";
    
    if (newImage) {
      const oldImage = subcategory.image;
      subcategory.image = newImage;
      if (oldImage) await deleteStoredImage(oldImage).catch(() => {});
    }

    if (name !== undefined) subcategory.name = name.trim();
    if (slug !== undefined) subcategory.slug = slug.trim().toLowerCase();
    if (description !== undefined) subcategory.description = description.trim();

    await subcategory.save();
    const populated = await subcategory.populate("categories", "name slug");

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      data: populated,
    });
  } catch (error) {
    if (newImage) await deleteStoredImage(newImage).catch(() => {});

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A subcategory with this slug already exists.",
      });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    console.error("updateSubcategory error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/* ─────────────────────────────────────────────────────────
   DELETE /api/subcategories/:id   (protected)
   ───────────────────────────────────────────────────────── */
export const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await Subcategory.findById(id);
    if (!subcategory) {
      return res.status(404).json({ success: false, message: "Subcategory not found." });
    }

    if (subcategory.image) await deleteStoredImage(subcategory.image).catch(() => {});
    await subcategory.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
    });
  } catch (error) {
    console.error("deleteSubcategory error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};