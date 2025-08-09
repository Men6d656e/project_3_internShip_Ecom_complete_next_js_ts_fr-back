import mongoose, { Model, Schema, Document } from "mongoose";

export interface IProduct extends Document {
    title: string;
    description: string;
    image: string;
    price: number;
    inStock: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema: Schema<IProduct> = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        image: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        inStock: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const Product: Model<IProduct> =
    (mongoose.models.Product as Model<IProduct>) ||
    mongoose.model<IProduct>("Product", productSchema);

export default Product;
