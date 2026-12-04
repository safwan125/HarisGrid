import { Suspense } from "react";
import HarisGridApp from "./App";
export default function Screen() {
  return (
    <Suspense
      fallback={
        <main id="main" className="plain" role="status">
          Opening HarisGrid…
        </main>
      }
    >
      <HarisGridApp />
    </Suspense>
  );
}
