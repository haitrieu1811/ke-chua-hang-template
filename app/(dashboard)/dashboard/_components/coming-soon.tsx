import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";
import PATH from "@/constants/path";

type ComingSoonProps = {
  title: string;
  description?: string;
};

export default function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center">
      <div className="w-full rounded-3xl border border-dashed border-border bg-card p-8 sm:p-12 text-center shadow-xs">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Construction className="size-8 text-orange-500" />
        </div>

        <span className="mt-5 inline-block rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Đang phát triển
        </span>

        <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-foreground uppercase">
          {title}
        </h1>

        <p className="mt-2.5 text-sm sm:text-base text-muted-foreground leading-relaxed">
          {description ??
            "Chức năng này hiện đang được phát triển và sẽ sớm hoàn thiện trong thời gian tới."}
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            href={PATH.DASHBOARD}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>Quay về Tổng quan</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
