// src/controllers/categoryController.js
import Category from "../models/categoryModel.js";
import Subcategory from "../models/subCategoryModel.js";
import { getUploadedFiles, deleteStoredImage, uploadMedia } from "../utils/uploadMedia.js";

/* ─────────────────────────────────────────────────────────
   POST /api/categories   (protected)
   ───────────────────────────────────────────────────────── */

export const addCategory = async (req, res) => {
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

    const normalizedSlug = slug.trim().toLowerCase();

    // 2. Check duplicate slug
    const existing = await Category.findOne({
      slug: normalizedSlug,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this slug already exists.",
      });
    }

    // 3. Get uploaded image
    const uploadedFiles = getUploadedFiles(req.files, "category");

    image = uploadedFiles[0]?.path || "";

    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Category image is required.",
      });
    }

    // 4. Create category
    const category = await Category.create({
      name: name.trim(),
      slug: normalizedSlug,
      description: description.trim(),
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Category added successfully",
      category,
    });

  } catch (error) {
    // Clean up uploaded image if creation fails
    if (image) {
      await deleteStoredImage(image).catch(console.error);
    }

    // console.error("addCategory error:", error);
    // console.error("Error code:", error.code);
    // console.error("Duplicate key:", error.keyValue);

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this slug already exists.",
      });
    }

    if (error?.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


/* ─────────────────────────────────────────────────────────
   GET /api/categories
   query: ?page=1&limit=10&searchTerm=...&filterBy=name,slug
   ───────────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────────
   GET /api/categories
   query: ?page=1&limit=10&searchTerm=...&filterBy=name,slug
          &sortBy=name&sortDir=asc|desc
   ───────────────────────────────────────────────────────── */

export const getCategories = async (req, res) => {
  try {
    const {
      limit: rawLimit = "10",
      page: rawPage = "1",
      searchTerm,
      filterBy,
      sortBy,
      sortDir = "desc",
    } = req.query;

    // 1. Normalize & clamp pagination
    const limit = Math.min(Math.max(parseInt(rawLimit, 10) || 10, 1), 100);
    const page = Math.max(parseInt(rawPage, 10) || 1, 1);
    const skip = (page - 1) * limit;

    // 2. Build query
    const query = {};

    // 2a. Search — $or across default fields
    if (searchTerm?.trim()) {
      const rx = { $regex: searchTerm.trim(), $options: "i" };
      query.$or = [{ name: rx }, { slug: rx }, { description: rx }];
    }

    // 2b. Restrict search fields if filterBy given
    if (searchTerm?.trim() && filterBy) {
      const fields = (Array.isArray(filterBy) ? filterBy : String(filterBy).split(","))
        .map((f) => f.trim())
        .filter((f) => ["name", "slug", "description"].includes(f));

      if (fields.length) {
        const rx = { $regex: searchTerm.trim(), $options: "i" };
        query.$or = fields.map((f) => ({ [f]: rx }));
      }
    }

    // 3. Server-side sort — whitelist fields to prevent injection
    const allowedSort = ["name", "slug", "createdAt", "updatedAt"];
    const sortField = allowedSort.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = sortDir === "asc" ? 1 : -1;
    const sort = { [sortField]: sortDirection };

    // 4. Run query + count in parallel (added subcategories virtual populate)
    const [categories, total] = await Promise.all([
      Category.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("subcategories", "name slug image description"), // 👈 attach subcategories
      Category.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: categories,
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
    console.error("getCategories error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
/* ─────────────────────────────────────────────────────────
   GET /api/categories/:id
   ───────────────────────────────────────────────────────── */
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    // Accept _id OR slug
    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const category = await Category.findOne(query);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({ success: true, data: category });
  } catch (error) {
    console.error("getCategoryById error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

/* ─────────────────────────────────────────────────────────
   PUT /api/categories/:id   (protected)
   ───────────────────────────────────────────────────────── */
export const updateCategory = async (req, res) => {
  let newImage;
  try {
    const { id } = req.params;
    const { name, slug, description } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // If slug changed, ensure it's not taken
    if (slug && slug.trim().toLowerCase() !== category.slug) {
      const taken = await Category.findOne({
        slug: slug.trim().toLowerCase(),
        _id: { $ne: id },
      });
      if (taken) {
        return res.status(409).json({
          success: false,
          message: "Another category already uses this slug.",
        });
      }
    }

    // Optional new image → replace old
    newImage = getUploadedFiles(req.files, "category");
    newImage = newImage[0]?.path || ""
    if (newImage) {
      const oldImage = category.image;
      category.image = newImage;
      // delete old file after successful save
      if (oldImage) await deleteStoredImage(oldImage).catch(() => {});
    }

    if (name !== undefined) category.name = name.trim();
    if (slug !== undefined) category.slug = slug.trim().toLowerCase();
    if (description !== undefined) category.description = description.trim();

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    if (newImage) await deleteStoredImage(newImage).catch(() => {});

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A category with this slug already exists.",
      });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    console.error("updateCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

/* ─────────────────────────────────────────────────────────
   DELETE /api/categories/:id   (protected)
   ───────────────────────────────────────────────────────── */
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (category.image) await deleteStoredImage(category.image).catch(() => {});
    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("deleteCategory error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const getCategoryBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const category = await Category.findOne({ slug }).populate("products");

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.error("getCategoryBySlug error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}