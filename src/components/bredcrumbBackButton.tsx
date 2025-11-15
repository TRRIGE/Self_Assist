"use client";

import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function BackButton() {
  const router = useRouter();
  const pathname = usePathname();

  const handleBackClick = () => {
    router.back();
  };

  if (pathname === "/dashboard") {
    return null;
  }

  return (
    <Button
      className="bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2 hover:opacity-90 transition"
      onClick={handleBackClick}
    >
      Back
    </Button>
  );
}

export function ContinueButton({
  contineButton,
}: {
  contineButton: { href: string; text: string }[];
}) {
  return (
    <>
      {contineButton?.map((con, index) => (
        <div key={index}>
          <Link href={con.href} key={index}>
            <Button className="bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2 hover:opacity-90 transition">
              {con.text}
            </Button>
          </Link>
        </div>
      ))}
    </>
  );
}
