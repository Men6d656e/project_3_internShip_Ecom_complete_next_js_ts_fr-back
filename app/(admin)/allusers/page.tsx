"use client";
import { allUsers, RequestResponse, UserType } from "@/actions/dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

function Allusers() {
  const [message, setMessage] = useState<string | null>(null);
  const [data, setdata] = useState<UserType[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const initialFetch = async () => {
    setLoading(true);
    try {
      const response: RequestResponse = await allUsers();
      console.log(response);
      if (response.success && response.users) {
        setdata(response.users);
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
        <div className=" m-5 min-h-screen flex justify-center items-center">
          <Loader className="size-5 animate-spin " />
        </div>
      ) : (
        <>
          {message ? (
            <div>{message}</div>
          ) : (
            <div className="m-5">
              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className=""></div>
                  {data && data.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {data.map((card, idx) => (
                        <Card key={idx}>
                          <CardHeader>
                            <CardTitle>{card.username}</CardTitle>
                            <CardDescription>{card.email}</CardDescription>
                          </CardHeader>
                          <CardFooter className="flex w-full gap-2">
                            <Button
                              className="w-full cursor-pointer"
                              onClick={() =>
                                router.push(`/allusers/${card._id}`)
                              }
                            >
                              update
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center">not user found</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default Allusers;
