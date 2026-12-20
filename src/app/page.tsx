import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-blue-150 px-4 py-12 text-foreground">
      <section className="w-full max-w-xl border border-border bg-popover p-6 sm:p-8">
        <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
          Hefly Storefront
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
          Hefly
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Design foundation and storefront shell ready. Cash on Delivery across Bangladesh.
        </p>
        <div className="mt-6">
          <Button type="button" className="rounded-none uppercase tracking-wider">
            Shop Collection
            <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </section>
    </main>
  );
}
