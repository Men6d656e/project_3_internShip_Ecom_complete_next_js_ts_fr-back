"use client";
import {
  RequestResponse,
  SerializedCart,
  singleUser,
  UserType,
} from "@/actions/dashboard";
import { deleteAllCarts } from "@/actions/products";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

function DynamicUserPage() {
  const params = useParams();
  const userId = params.id as string;
  const [message, setMessage] = useState<string | null>(null);
  const [data, setdata] = useState<UserType | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [carts, setCarts] = useState<SerializedCart[] | undefined>(undefined);

  console.log(message)
  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await singleUser(userId);
      console.log(response);
      if (response.success && response.user) {
        setdata(response.user);
        setCarts(response.userCarts);
      } else {
        setdata(undefined);
        setMessage(response.message);
      }
    } catch (error) {
      setMessage("Something went wronge");
      setdata(undefined);
      console.error("Fil initial fetch:", error);
    } finally {
      setLoading(false);
    }
  };
  // console.log(data);
  // console.log(carts);

  useEffect(() => {
    if (userId) {
      initialFetch();
    }
  }, [userId]);

  // delete all the carts
  const deleteAllCartsclient = async (cartId: string) => {
    setLoading(true);
    try {
      const respones = await deleteAllCarts(userId, cartId);
      if (respones.success) {
        setMessage(respones.message);
        toast.success(respones.message);
        initialFetch();
      } else {
        setMessage(respones.message);
        toast.error(respones.message);
      }
    } catch (error) {
      console.log("Error in deleting the users carts", error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="m-5">
      {loading ? (
        <div className="h-screen flex justify-center items-center">
          <Loader className="animate-spin" />
        </div>
      ) : (
        <>
          {/* user information */}
          {data && (
            <Card>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-10 items-center">
                  <div className="flex justify-center sm:justify-start">
                    <Avatar className="w-32 h-32 border-2 border-gray-200">
                      <AvatarImage
                        src={data.profilePicture}
                        alt={`${data.username}'s profile picture`}
                      />
                      <AvatarFallback className="text-xl">
                        {data.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="text-xl font-bold capitalize">
                      {data.username}
                    </p>
                    <p className="text-gray-700">Email: {data.email}</p>
                    <p className="text-gray-700">Role: {data.role}</p>
                    <p className="text-sm text-gray-500">
                      Joined: {new Date(data.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      Last Updated:{" "}
                      {new Date(data.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          {/* user carts items */}
          {carts && carts.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 mt-5">
              {carts.map((cart) => (
                // A user can have multiple carts, so we map through them
                <Card key={cart._id}>
                  <CardHeader>
                    <CardTitle>
                      <div className="flex justify-between items-center">
                        <p>Cart ID: {cart._id}</p>
                        <Button
                          variant="destructive"
                          className="cursor-pointer"
                          onClick={() => deleteAllCartsclient(cart._id)}
                        >
                          Delete All
                        </Button>
                      </div>
                    </CardTitle>
                    <CardDescription>
                      Created: {new Date(cart.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <h4 className="font-semibold mb-2">Items:</h4>
                    {cart.items.map((item, itemIdx) => (
                      // Now we map through the items within a single cart
                      <div
                        key={itemIdx}
                        className="flex justify-between items-center py-2 border-b last:border-b-0"
                      >
                        <p className="font-medium">{item.productId.title}</p>
                        <p>Quantity: {item.quntity}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="mt-10 text-center text-gray-500 border rounded-md p-5 shadow-md ">
              Cart is empty!
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default DynamicUserPage;
