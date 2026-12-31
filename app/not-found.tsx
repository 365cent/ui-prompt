import Link from "next/link";
import { Button, Empty } from "@cloudflare/kumo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-kumo-canvas p-6">
      <Empty
        title="Page not found"
        description="The page you requested does not exist. Return to the UI Design Prompt gallery."
        contents={
          <Link href="/en">
            <Button variant="primary" size="sm">
              Back to home
            </Button>
          </Link>
        }
      />
    </div>
  );
}
