import "dotenv/config"
import mongoose from "mongoose"
import User from "./models/userModel.js"
import Category from "./models/categoryModel.js"
import { categories } from "./data/categories.js"

async function run() {
  await mongoose.connect(process.env.MONGO_URI)
  console.log("Connected")

  const email = process.env.ADMIN_EMAIL || "admin@dsprimecart.com"
  const password = process.env.ADMIN_PASSWORD || "Admin@12345"

  const existing = await User.findOne({ email })
  if (!existing) {
    await User.create({ email, password, name: "Admin", role: "admin" })
    console.log("✅ Admin created:", email)
  } else {
    console.log("ℹ️ Admin already exists:", email)
  }

  await Category.deleteMany({})
  await Category.insertMany(categories)
  console.log(`✅ Seeded ${categories.length} categories`)

  await mongoose.disconnect()
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})