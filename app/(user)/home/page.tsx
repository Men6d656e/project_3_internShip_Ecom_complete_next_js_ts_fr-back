"use client";
import {
  allProducts,
  deleteProduct,
  ProductType,
  RequestResponse,
} from "@/actions/dashboard";
import { addtoCart } from "@/actions/products";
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
  const [data, setdata] = useState<ProductType[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await allProducts();
      console.log(response);
      if (response.success && response.products) {
        setdata(response.products);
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

  // console.log(data);

  const addtocartClient = async (productId: string) => {
    setLoading(true);
    try {
      console.log(productId);
      const response = await addtoCart(productId);
      if (response.success) {
        toast.success(response.message);
      } else {
        toast.error(response.message);
      }
      // console.log(response);
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="m-5">
      <Card>
        <CardHeader>
          <CardTitle>All Products</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-screen flex justify-center items-center">
              <Loader className="animate-spin" />
            </div>
          ) : (
            <div className="px-5">
              {data && data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {data.map((card, idx) => (
                    <Card key={idx}>
                      <CardHeader>
                        <CardTitle className="capitalize">
                          {card.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="relative w-full aspect-square">
                          <Image
                            src={card.image}
                            alt={card._id}
                            fill
                            objectFit="cover"
                          />
                        </div>
                        <p className="line-clamp-1 capitalize text-gray-900">
                          {card.description}
                        </p>
                        <p className="font-black my-1 ">{card.price}$</p>
                        <p className="text-gray-600 text-sm">
                          {card.inStock ? "In Stock" : "Out of Stock"}
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button
                          onClick={() => addtocartClient(card._id)}
                          className="w-full hover:cursor-pointer"
                        >
                          add to cart
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="h-screen flex justify-center items-center">
                  <p>{message}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default HomePageOfUser;
