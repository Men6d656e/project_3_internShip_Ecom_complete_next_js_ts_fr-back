"use client";
import React, { useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "lucide-react";
import { updateProduct } from "@/actions/products";
import { usePathname, useRouter } from "next/navigation";
import {
  getSingleProduct,
  ProductType,
  RequestResponse,
} from "@/actions/dashboard";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const fromSchema = z.object({
  title: z
    .string()
    .max(50, "title must be less then 50 characters.")
    .min(10, "title must be more then 10 characters"),
  description: z
    .string()
    .max(200, "description must be in 200 characters.")
    .min(20, "description must be more then 20 characters."),
  image: z
    .any()
    .refine((file) => file instanceof File, "File is required")
    .refine(
      (file) => file && file.size < MAX_FILE_SIZE,
      "File size must be less then 5MB"
    )
    .refine(
      (file) => file && ACCEPTED_IMAGE_TYPES.includes(file.type),
      "Only .jpg .png format are supported"
    ),
  prise: z
    .number()
    .min(10, "prise must be more then 10.")
    .max(50000, "price must be less then 50000"),
  inStock: z.boolean(),
});

function UpdateProduct() {
  let params = usePathname();
  params = params.split("/")[2];
  console.log(params);

  const [product, setproduct] = useState<ProductType>();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // console.log(product)

  const form = useForm<z.infer<typeof fromSchema>>({
    resolver: zodResolver(fromSchema),
  });

  async function onSubmit(values: z.infer<typeof fromSchema>) {
    console.log(values);
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("image", values.image);
    formData.append("inStock", values.inStock.toString());
    formData.append("prise", values.prise.toString());
    formData.append("_id", product?._id || "");

    setLoading(true);
    try {
      const response = await updateProduct(formData);
      console.log(response);
      if (response.success) {
        toast(response.message || "product updated");
      } else {
        toast(response.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      form.reset();
      setLoading(false);
      router.push("/allproducts");
    }
  }
  console.log(message);

  // initial fetch
  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await getSingleProduct(params);
      // console.log(response);
      if (response.success && response.product) {
        setproduct(response.product);
        form.reset({
          title: response.product.title,
          description: response.product.description,
          prise: response.product.price,
          inStock: response.product.inStock,
        });
      } else {
        setMessage(response.message);
      }
    } catch (error) {
      setMessage("Something went wronge");
      console.error("Fil initial fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initialFetch();
  }, [params]);

  return (
    <>
      {loading ? (
        <div className="min-h-screen flex justify-center items-center">
          <Loader className="animate-spin size-5" />
        </div>
      ) : (
        <div className="flex flex-col m-10">
          <div className="bg-green-200 px-10 py-3 text-center font-bold text-sm mb-5 rounded-sm border-green-500 border textgreen">
            <h1>
              NOTE: if you are updating then you must need to select image
              again.
            </h1>
          </div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className=" w-full space-y-8 "
            >
              {/* 1st section  */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="enter the product name"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the product name as title.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="prise"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prise</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter the price"
                          {...field}
                          onChange={(e) => {
                            field.onChange(
                              e.target.value === "" ? 0 : Number(e.target.value)
                            );
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the product prise.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* 2st section  */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          className="resize-none"
                          placeholder="enter the product name"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the product description.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="image"
                  render={({ field: { value, onChange, ...fieldProps } }) => (
                    <FormItem>
                      <FormLabel>Select Image</FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          {...fieldProps}
                          onChange={(event) => {
                            onChange(
                              event.target.files && event.target.files[0]
                            );
                          }}
                        />
                      </FormControl>
                      <FormDescription>Select the picture.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {/* 2st section  */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="inStock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product In Stock?</FormLabel>
                      <FormControl>
                        <div className="flex gap-5 items-center">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                          <span>{field.value === true ? "yes" : "no"}</span>
                        </div>
                      </FormControl>
                      <FormDescription>
                        Check this box if the product is currently in stock.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit">update product</Button>
            </form>
          </Form>
        </div>
      )}
    </>
  );
}

export default UpdateProduct;
