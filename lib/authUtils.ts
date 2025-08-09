import { auth, currentUser } from "@clerk/nextjs/server";
import DataBaseConnect from "./mongoDB";

export interface AuthCheckReults {
  success: boolean;
  message?: string;
  userId?: string | null;
  isAdmin?: boolean;
}

export async function authenticateAndConnect(): Promise<AuthCheckReults> {
  await DataBaseConnect();
  const { userId } = await auth();
  if (!userId) {
    return {
      success: false,
      message: "You must be logged in.",
      userId: null,
    };
  }
  const user = await currentUser();
  const userRole = user?.publicMetadata?.role;
  if (userRole === "admin") {
    return {
      success: true,
      message: "admin granted!",
      userId,
      isAdmin: true,
    };
  }
  if (userRole === "user") {
    return {
      success: true,
      isAdmin: false,
      message: "user granted!",
      userId,
    };
  }
  return {
    success: false,
    message: "user is not signIn, donat have a role.",
  };
}
