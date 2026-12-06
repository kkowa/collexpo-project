import Link from "next/link";

/**
 * Text stand-in. The Figma note says to use 07_Collexpo_Badge_FullColour from
 * the client kit, at least 140px wide. Put that file in /public and render it
 * here with next/image.
 */
export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  return (
    <Link
      href="/"
      aria-label="The Collexpo Group, home"
      className={`type-heading inline-flex w-fit flex-col leading-none ${size === "lg" ? "text-display-l" : "text-h1"}`}
    >
      <span>
        Colle<span className="text-highlight">x</span>po
      </span>
      <span className="mt-1 self-center bg-cta px-2 py-0.5 text-[0.35em] tracking-widest">
        Group
      </span>
    </Link>
  );
}
