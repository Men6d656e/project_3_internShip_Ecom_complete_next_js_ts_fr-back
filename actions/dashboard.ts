"use server";

import { IProduct } from "@/models/product";
import Product from "@/models/product";
import { AuthCheckReults, authenticateAndConnect } from "@/lib/authUtils";
import User, { IUser } from "@/models/user";
import Cart, { ICart } from "@/models/carts";

export type PopulatedCartItem = {
  productId: ProductType;
  quntity: number;
};

export type ProductType = {
  _id: string;
  title: string;
  description: string;
  image: string;
  price: number;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
};

export type UserType = {
  _id: string;
  username: string;
  clerkId: string;
  email: string;
  profilePicture: string;
  role: "user" | "admin";
  createdAt: string;
  updatedAt: string;
};
export type SerializedCartItem = {
  productId: ProductType;
  quntity: number;
};
export type SerializedCart = {
  _id: string;
  userId: string;
  items: SerializedCartItem[] | PopulatedCartItem[];
  createdAt: string;
  updatedAt: string;
};

export interface RequestResponse {
  success: boolean;
  message: string;
  data?: {
    users: number;
    products: number;
    carts: number;
  };
  products?: ProductType[];
  product?: ProductType;
  users?: UserType[];
  user?: UserType;
  userCarts?: SerializedCart[];
}

// get all user count, products count, and carts cunts;
export async function dashboard(): Promise<RequestResponse> {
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
        if (isAdmin) {
          const users = await User.countDocuments();
          const products = await Product.countDocuments();
          const carts = await Cart.countDocuments();

          return {
            success: true,
            message: "Dashboard counts fetched successfully.",
            data: { users, products, carts },
          };
        } else if (!isAdmin) {
          return {
            success: false,
            message: "you dont have preveliges to see this information.",
          };
        }
      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in Dashboard info: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// get all products for both user and admin
export async function allProducts(): Promise<RequestResponse> {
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
        const products = await Product.find({}).lean();

        const serializationProducts = products.map((product) => ({
          _id: product._id.toString(),
          title: product.title,
          description: product.description,
          image: product.image,
          price: product.price,
          inStock: product.inStock,
          createdAt: product.createdAt.toISOString(),
          updatedAt: product.updatedAt.toISOString(),
        }));
        return {
          success: true,
          message: "All products fetch successfully",
          products: serializationProducts,
        };
      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in fetching all products: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// get single product *** both for user and admin
export async function getSingleProduct(
  productId: string
): Promise<RequestResponse> {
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
        const SingleProduct = await Product.findById(productId).lean();
        if (SingleProduct) {
          const serializationProducts = {
            _id: SingleProduct._id.toString(),
            title: SingleProduct.title,
            description: SingleProduct.description,
            image: SingleProduct.image,
            price: SingleProduct.price,
            inStock: SingleProduct.inStock,
            createdAt: SingleProduct.createdAt.toISOString(),
            updatedAt: SingleProduct.updatedAt.toISOString(),
          };
          return {
            success: true,
            message: "products fetch successfully",
            product: serializationProducts,
          };
        } else {
          return {
            success: true,
            message: "don't have any product yet!",
          };
        }

      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in Fetching single product: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// update product

// delete product
export async function deleteProduct(
  productId: string
): Promise<RequestResponse> {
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
        if (isAdmin) {
          const product = await Product.findByIdAndDelete(productId);
          if (product) {
            return {
              success: true,
              message: "product deleted successfully",
            };
          }
          return {
            success: false,
            message: "product not found",
          };
        } else if (!isAdmin) {
          return {
            success: false,
            message: "you dont have privileges to delete the product.",
          };
        }
      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in deleting  product: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}

// get all users
export async function allUsers(): Promise<RequestResponse> {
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
        if (isAdmin) {
          const users = await User.find({}).lean();

          const serializationUsers = users.map((user) => ({
            _id: user._id!.toString(),
            profilePicture: user.profilePicture,
            email: user.email,
            clerkId: user.clerkId,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
          }));
          return {
            success: true,
            message: "All Users fetch successfully",
            users: serializationUsers,
          };
        } else if (!isAdmin) {
          return {
            success: false,
            message: "you dont have privileges to view all users.",
          };
        }
      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in fetching all products: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}
// get single user with all products
export async function singleUser(
  singleUserId: string
): Promise<RequestResponse> {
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
        if (isAdmin) {
          const user = await User.findById(singleUserId);
          const carts = await Cart.find({ userId: singleUserId })
            .populate({
              path: "items.productId",
              model: "Product",
            })
            .lean();
          // console.log(carts, "lllll");
          const serializationUser = {
            _id: user._id.toString(),
            profilePicture: user.profilePicture,
            email: user.email,
            clerkId: user.clerkId,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
          };
          const serializationUserCarts: SerializedCart[] = carts.map(
            (cart) => ({
              _id: cart._id!.toString(),
              userId: singleUserId,
              createdAt: user.createdAt.toISOString(),
              updatedAt: user.updatedAt.toISOString(),
              items: cart.items.map((item: SerializedCartItem) => ({
                productId: {
                  _id: item.productId._id.toString(),
                  title: item.productId.title,
                  description: item.productId.description,
                  createdAt: item.productId.createdAt.toString(),
                  updatedAt: item.productId.updatedAt.toString(),
                  image: item.productId.image,
                  inStock: item.productId.inStock,
                  prise: item.productId.price,
                },
                quntity: item.quntity,
              })),
            })
          );
          return {
            success: true,
            message: "User fetch successfully",
            user: serializationUser,
            userCarts: serializationUserCarts,
          };
        } else if (!isAdmin) {
          return {
            success: false,
            message: "you dont have privileges to view the user data.",
          };
        }
      case false:
        return { success: false, message: message! };
    }
  } catch (er) {
    console.error("Error in fetching single user data: ", er);
    return {
      success: false,
      message: "Server Error",
    };
  }
}
// update user

// delete user
