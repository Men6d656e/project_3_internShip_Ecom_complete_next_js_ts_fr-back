"use client";
import { UserButton, useUser } from "@clerk/nextjs";
import {
  Boxes,
  House,
  LayoutDashboard,
  ShoppingCart,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

const UserLinks = [
  {
    label: "Home",
    icon: House,
    href: "/home",
  },
  {
    label: "Cart",
    icon: ShoppingCart,
    href: "/cart",
  },
];
const adminLinks = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    label: "Users",
    icon: Users,
    href: "/allusers",
  },
  {
    label: "Products",
    icon: Boxes,
    href: "/allproducts",
  },
];

function Navbar() {
  const router = useRouter();
  const { user } = useUser();
  const userRole = user?.publicMetadata?.role;
  // console.log(userRole);
  return (
    <div className=" p-5 border-b shadow-sm ">
      {/* main */}
      <div className="main flex justify-between items-center">
        {/* logo */}
        <div
          className="font-bold text-xl cursor-pointer"
          onClick={() => router.push("/")}
        >
          ECOM
        </div>
        {/* other links */}
        <div className="flex gap-5">
          {/* users nav */}
          {userRole === "admin" ? (
            <>
              {adminLinks.map((link, idx) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={idx}
                    href={link.href}
                    className="flex items-center gap-1 hover:font-bold"
                  >
                    <Icon size={18} />
                    <span className="hidden md:block">{link.label}</span>
                  </Link>
                );
              })}
            </>
          ) : (
            <>
              {UserLinks.map((link, idx) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={idx}
                    href={link.href}
                    className="flex items-center gap-1 hover:font-bold"
                  >
                    <Icon size={18} />
                    {link.label}
                  </Link>
                );
              })}
            </>
          )}

          <UserButton />
        </div>
      </div>
    </div>
  );
}

export default Navbar;
