"use server";

import { IProduct } from "@/models/product";
import Product from "@/models/product";
import DataBaseConnect from "@/lib/mongoDB";
import { revalidatePath } from "next/cache";
import cloudinary from "@/lib/cloudinary";
import { AuthCheckReults, authenticateAndConnect } from "@/lib/authUtils";
import User from "@/models/user";
import Cart, { ICartItem } from "@/models/carts";
import { Types } from "mongoose";
import {
  PopulatedCartItem,
  ProductType,
  RequestResponse,
  SerializedCart,
} from "./dashboard";

export async function createProduct(
  formData: FormData
): Promise<RequestResponse> {
  await DataBaseConnect();

  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const prise = parseFloat(formData.get("prise") as string);
    const inStock = formData.get("inStock") === "true";
    const imageFile = formData.get("image") as File;
    // console.log(title, description, prise, imageFile);

    if (!title || !description || isNaN(prise) || !imageFile) {
      return {
        success: false,
        message: "Missing required fields (title, description, price, image).",
      };
    }
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const imageUrl = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "products",
          },
          (error, result) => {
            if (error) reject(error);
            resolve(result);
          }
        )
        .end(buffer);
    });

    const newProductData = {
      title,
      description,
      image: (imageUrl as any).secure_url,
      price: prise,
      inStock,
    };

    const newProduct = new Product(newProductData);
    await newProduct.save();

    return { success: true, message: "Product created successfully!" };
  } catch (error) {
    console.error("Errorn in creating the product", error);
    return {
      success: false,
      message: "Server Error",
    };
  }
}
// update product
export async function updateProduct(
  formData: FormData
): Promise<RequestResponse> {
  await DataBaseConnect();

  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const prise = parseFloat(formData.get("prise") as string);
    const inStock = formData.get("inStock") === "true";
    const imageFile = formData.get("image") as File;
    const _id = formData.get("_id") as string;
    // console.log(title, description, prise, imageFile, _id);

    if (!title || !description || isNaN(prise) || !imageFile) {
      return {
        success: false,
        message: "Missing required fields (title, description, price, image).",
      };
    }
    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const imageUrl = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "products",
          },
          (error, result) => {
            if (error) reject(error);
            resolve(result);
          }
        )
        .end(buffer);
    });

    const updatedData = {
      title,
      description,
      image: (imageUrl as any).secure_url,
      price: prise,
      inStock,
    };

    const updatedProduct = await Product.findByIdAndUpdate(_id, updatedData);
    if (updatedProduct) {
      return { success: true, message: "Product updated successfully!" };
    }

    return { success: false, message: "something went wrong!" };
  } catch (error) {
    console.error("Errorn in creating the product", error);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// add to cart
export async function addtoCart(productId: string): Promise<RequestResponse> {
  try {
    const { success, message, userId, isAdmin }: AuthCheckReults =
      await authenticateAndConnect();

    if (!success && userId === null) {
      return {
        success: false,
        message: message!,
      };
    }
    switch (success) {
      case true:
        const user = await User.find({ clerkId: userId });
        if (!user) {
          return {
            success: false,
            message: "user not found",
          };
        }
        const product = await Product.findById(productId);
        if (!product) {
          return {
            success: false,
            message: "product not found",
          };
        }
        let cart = await Cart.findOne({ userId: user[0]._id });
        if (cart) {
          const itemIndex = cart.items.findIndex(
            (item: ICartItem) => item.productId.toString() === productId
          );
          if (itemIndex > -1) {
            // Product already in cart, increment quantity
            cart.items[itemIndex].quntity += 1;
          } else {
            // Product not in cart, add as a new item
            cart.items.push({
              productId: new Types.ObjectId(productId),
              quntity: 1,
            });
          }
        } else {
          // No cart exists, create a new one
          cart = await Cart.create({
            userId: user[0]._id,
            items: [
              {
                productId: new Types.ObjectId(productId),
                quntity: 1,
              },
            ],
          });
        }
        await cart.save();

        return {
          success: true,
          message: "product added to cart successfully",
        };

      case false:
        return {
          success: false,
          message: (message && message) || "something went wrong",
        };
    }
  } catch (er) {
    console.error("Error in Dashboard info: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// get users carts
export async function GetUsersCarts(): Promise<RequestResponse> {
  try {
    const { success, message, userId, isAdmin }: AuthCheckReults =
      await authenticateAndConnect();

    if (!success && userId === null) {
      return {
        success: false,
        message: message!,
      };
    }

    const user = await User.findOne({ clerkId: userId });
    if (!user) {
      return {
        success: false,
        message: "user not found",
      };
    }
    const carts = await Cart.find({ userId: user._id }).populate<{
      items: { productId: ProductType; quntity: number }[];
    }>({
      path: "items.productId",
      model: "Product",
    });

    if (!carts || carts.length === 0) {
      return {
        success: true,
        message: "Cart is empty yet!",
        userCarts: [],
      };
    }
    const serializedCarts: SerializedCart[] = carts.map((cart) => ({
      _id: cart._id.toString(),
      userId: cart.userId.toString(),
      createdAt: cart.createdAt.toISOString(),
      updatedAt: cart.updatedAt.toISOString(),
      items: cart.items.map((item: PopulatedCartItem) => ({
        // The productId is now the fully populated product object
        productId: {
          _id: item.productId._id.toString(),
          title: item.productId.title,
          description: item.productId.description,
          image: item.productId.image,
          inStock: item.productId.inStock,
          price: item.productId.price,
          createdAt: item.productId.createdAt.toString(),
          updatedAt: item.productId.updatedAt.toString(),
        },
        quntity: item.quntity,
      })),
    }));
    return {
      success: true,
      message: "All carts fetched successfully.",
      userCarts: serializedCarts,
    };
  } catch (error) {
    console.error("Error fetching user carts: ", error);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// remove carts
export async function removeFromCartServer(
  cartId: string,
  productId: string
): Promise<RequestResponse> {
  try {
    // 1. Authenticate and connect to the database.
    const { success, message, userId }: AuthCheckReults =
      await authenticateAndConnect();

    // 2. Handle authentication failure.
    if (!success || userId === null) {
      return {
        success: false,
        message: message || "Authentication failed.",
      };
    }

    // 3. Find the user and the cart.
    const user = await User.findOne({ clerkId: userId });
    if (!user) {
      return {
        success: false,
        message: "User not found.",
      };
    }

    const cart = await Cart.findOne({ _id: cartId, userId: user._id });
    if (!cart) {
      return {
        success: false,
        message: "Cart not found.",
      };
    }

    // 4. Find the index of the product in the cart's items array.
    const itemIndex = cart.items.findIndex(
      (item: ICartItem) => item.productId.toString() === productId
    );

    // 5. Handle the case where the product is not in the cart.
    if (itemIndex === -1) {
      return {
        success: false,
        message: "Product not found in cart.",
      };
    }

    // 6. Decrease the quantity or remove the item.
    if (cart.items[itemIndex].quntity > 1) {
      // If quantity is more than 1, decrement it.
      cart.items[itemIndex].quntity -= 1;
    } else {
      // If quantity is 1, remove the item from the cart.
      cart.items.splice(itemIndex, 1);
    }

    // 7. Save the updated cart and handle the response.
    await cart.save();
    return {
      success: true,
      message: "removed successfully!",
    };
  } catch (error) {
    return {
      success: false,
      message: "server error",
    };
  }
}

export async function deleteAllCarts(
  userIdClient: string,
  cartId: string
): Promise<RequestResponse> {
  try {
    const { success, message, userId }: AuthCheckReults =
      await authenticateAndConnect();

    if (!success || userId === null) {
      return {
        success: false,
        message: message || "Authentication failed.",
      };
    }
    const user = await User.findOne({ _id: userIdClient });
    if (!user) {
      return {
        success: false,
        message: "User not found.",
      };
    }

    const deletedCart = await Cart.findOneAndDelete({
      _id: cartId,
      userId: user._id,
    });

    if (!deletedCart) {
      return {
        success: false,
        message: "Cart not found or you don't have permission to delete it.",
      };
    }
    return {
      success: true,
      message: "Cart deleted successfully.",
    };
  } catch (error) {
    console.log("Error in deleting the cart", error);
    return {
      success: false,
      message: "Server Error",
    };
  }
}
