import mongoose, { Model, Schema, Types } from "mongoose";

export interface IUser extends Document {
  username: string;
  clerkId: string;
  email: string;
  profilePicture: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema: Schema<IUser> = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
    },
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    profilePicture: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User  ||
  mongoose.model<IUser>("User", userSchema);

export default User;
