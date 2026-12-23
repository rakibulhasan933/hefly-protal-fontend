import { Archivo } from "next/font/google";
import { cn } from "@/lib/utils";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });

/** Woven neck-label wordmark: black tag, stitched inner border, wide caps. */
export function BrandWordmark({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block bg-black p-[3px] text-lg leading-none select-none",
        className,
      )}
    >
      <span className="block border border-dashed border-white/45 px-[0.7em] py-[0.35em]">
        <span
          className={cn(
            archivo.className,
            "block whitespace-nowrap font-extrabold uppercase tracking-[0.22em] text-white -mr-[0.22em]",
          )}
          style={{ fontStretch: "125%" }}
        >
          {name}
        </span>
      </span>
    </span>
  );
}
