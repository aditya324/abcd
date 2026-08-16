import { FlowApp } from "@/components/FlowApp";
import { FlowProvider } from "@/components/FlowProvider";

export default function Home() {
  return (
    <FlowProvider>
      <FlowApp />
    </FlowProvider>
  );
}
