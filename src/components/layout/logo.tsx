import Image from "next/image";
import Link from "next/link";

export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <Link
      href="/"
      aria-label="The Collexpo Group, home"
      className="inline-flex w-fit shrink-0"
    >
      <Image
        src="/collexpo-group-logo.png"
        alt=""
        width={410}
        height={319}
        className={size === "lg" ? "h-auto w-[320px]" : "h-auto w-[140px]"}
      />
    </Link>
  );
}
