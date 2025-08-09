"use client";
import {
  allProducts,
  deleteProduct,
  ProductType,
  RequestResponse,
  SerializedCart,
} from "@/actions/dashboard";
import {
  addtoCart,
  GetUsersCarts,
  removeFromCartServer,
} from "@/actions/products";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

function HomePageOfUser() {
  const [message, setMessage] = useState<String | null>(null);
  const [data, setdata] = useState<SerializedCart[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await GetUsersCarts();
      if (response.success && response.userCarts) {
        setdata(response.userCarts);
        setMessage(response.message);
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

  useEffect(() => {
    initialFetch();
  }, []);

  const removefromcart = async (productId: string) => {
    setLoading(true);
    try {
      if (data && data.length > 0 && data[0]._id !== undefined) {
        const response = await removeFromCartServer(data[0]._id, productId);
        console.log(response);
        if (response.success) {
          toast.success(response.message);
          initialFetch();
        } else {
          toast.error(response.message);
        }
      }
    } catch (error) {
      toast.error("Failed to add to cart.");
    }
  };

  return (
    <div className="m-5">
      {loading ? (
        <div className="h-screen flex justify-center items-center">
          <Loader className="animate-spin" />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Your Carts</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-screen flex justify-center items-center">
                <Loader className="animate-spin" />
              </div>
            ) : (
              <div className="px-5">
                {data && data.length > 0 ? (
                  // Map through each cart a user might have
                  data.map((cart, cartIdx) => (
                    <div key={cart._id} className="mb-8">
                      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {/* Map through each item within a specific cart */}
                        {cart.items.map((item, itemIdx) => (
                          <Card key={itemIdx}>
                            <CardHeader>
                              {/* Access properties from item.productId */}
                              <CardTitle className="capitalize">
                                {item.productId.title}
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="relative w-full aspect-square">
                                {/* Access properties from item.productId */}
                                <Image
                                  src={item.productId.image}
                                  alt={item.productId.title}
                                  fill
                                  objectFit="cover"
                                />
                              </div>
                              <p className="line-clamp-1 capitalize text-gray-900">
                                {/* Access properties from item.productId */}
                                {item.productId.description}
                              </p>
                              <p className="font-black my-1 ">
                                {/* Access properties from item.productId */}
                                Price: {item.productId.price}$
                              </p>
                              <p className="text-gray-600 text-sm">
                                {/* Access properties from item.productId */}
                                {item.productId.inStock
                                  ? "In Stock"
                                  : "Out of Stock"}
                              </p>
                              <p className="text-gray-600 text-sm font-semibold mt-2">
                                Quantity: {item.quntity}
                              </p>
                              <p className="text-gray-600 text-sm font-semibold mt-2">
                                Total: {item.quntity * item.productId.price}$
                              </p>
                            </CardContent>
                            <CardFooter>
                              <Button
                                onClick={() =>
                                  removefromcart(item.productId._id)
                                }
                                className="w-full hover:cursor-pointer"
                              >
                                remove
                              </Button>
                            </CardFooter>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <>
                    {data && data.length <= 0 ? (
                      <div className="h-screen flex justify-center text-gray-500 text-sm ">
                        <p>{message}</p>
                      </div>
                    ) : (
                      <div className="h-screen flex justify-center text-gray-500 text-sm ">
                        <p>{message}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default HomePageOfUser;
