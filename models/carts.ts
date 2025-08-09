import mongoose, { model, models, Schema, Types } from "mongoose";

export interface ICartItem {
  productId: Types.ObjectId;
  quntity: number;
}

export interface ICart extends Document {
  userId: Types.ObjectId;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const CartItemsSchema = new Schema<ICartItem>({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  quntity: { type: Number, required: true, min: 1, default: 1 },
});

const CartSchema = new Schema<ICart>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [CartItemsSchema],
  },
  { timestamps: true }
);

const Cart = models.Cart || model<ICart>("Cart", CartSchema);

export default Cart;
