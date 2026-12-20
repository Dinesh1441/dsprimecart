
import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    name: {
      type: String,
      default: "Admin",
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    phone: {
      type: String,
      default: null,
      trim: true,
      unique: true,
      sparse: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["super_admin", "admin", "sales_person"],
      default: "salesperson",
    },
  },
  {
    timestamps: true,
  }
)




const User =
  mongoose.models.User || mongoose.model("User", userSchema)

export default User
