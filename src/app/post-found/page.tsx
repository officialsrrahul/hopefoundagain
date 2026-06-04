import type { Metadata } from "next";
import PostFoundForm from "./PostFoundForm";

export const metadata: Metadata = {
  title: "Post a Found Item",
  description: "Found something? Post it here and help reunite it with its owner.",
};

export default function PostFoundPage() {
  return (
    <div className="bg-[var(--color-bg)] py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">Post a Found Item</h1>
          <p className="text-[var(--color-text-muted)]">
            Help someone find what they&apos;ve lost. Add public details and set
            verification questions &mdash; private details stay hidden.
          </p>
        </div>
        <PostFoundForm />
      </div>
    </div>
  );
}
