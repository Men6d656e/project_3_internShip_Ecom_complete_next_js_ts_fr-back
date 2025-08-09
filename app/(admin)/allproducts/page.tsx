"use client";
import {
  allProducts,
  deleteProduct,
  ProductType,
  RequestResponse,
} from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CirclePlus, Loader } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

function AllProductsPage() {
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

  const deleteProductclient = async (id: string) => {
    setLoading(true);
    try {
      const response: RequestResponse = await deleteProduct(id);
      console.log(response);
      if (response.success) {
        toast.success(response.message || "Product deleted successfully");
        initialFetch();
      } else {
        toast.error(response.message || "Something went wrong");
        setMessage(response.message);
      }
    } catch (error) {
      setMessage("Something went wronge");
      console.error("Fil initial fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="m-5">
      <Card>
        <CardHeader>
          <CardTitle className="">
            <div className="flex justify-between items-center ">
              <h1>All products</h1>
              <Button className="cursor-pointer" onClick={() => router.push("/newproduct")}><CirclePlus />new</Button>
            </div>
          </CardTitle>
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
                      <CardFooter className="flex flex-col gap-2">
                        <Button
                          onClick={() => deleteProductclient(card._id)}
                          className="w-full hover:cursor-pointer bg-red-600 text-white hover:bg-red-700"
                        >
                          Delete 
                        </Button>
                        <Button
                          onClick={() => router.push(`/allproducts/${card._id}`)}
                          className="w-full hover:cursor-pointer"
                        >
                          Update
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

export default AllProductsPage;
