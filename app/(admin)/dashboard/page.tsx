"use client";
import { dashboard, RequestResponse } from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CirclePlus, Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface ResponseData {
  users: number;
  products: number;
  carts: number;
}
interface DashboardApiResponse {
  data?: ResponseData;
}

function DashboardPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [data, setdata] = useState<DashboardApiResponse | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const router = useRouter();


  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await dashboard();
      console.log(response);
      if (response.success && response.data) {
        setdata({ data: response.data });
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

  console.log(data);
  return (
    <>
      {loading ? (
        <div className="min-h-screen flex justify-center items-center">
          <Loader className="animate-spin size-5" />
        </div>
      ) : (
        <>
          {message ? (
            <div>{message}</div>
          ) : (
            <div className="m-5">
              <Card>
                <CardHeader>
                  <CardTitle className="">
                    <div className="flex justify-between items-center ">
                      <h1>Dashboard</h1>
                      <Button
                        className="cursor-pointer"
                        onClick={() => router.push("/newproduct")}
                      >
                        <CirclePlus />
                        new
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    {/* users */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Total Users</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <span>{data && data.data?.users}</span>
                      </CardContent>
                    </Card>
                    {/* products */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Total Products</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <span>{data && data.data?.products}</span>
                      </CardContent>
                    </Card>
                    {/* total carts */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Total Carts</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <span>{data && data.data?.carts}</span>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default DashboardPage;
