import { AssistantProvider } from "@/components/AssistantProvider";
import { FlowProvider } from "@/components/FlowProvider";
import { MobileShell } from "@/components/MobileShell";

export default function Home() {
  return (
    <FlowProvider>
      <AssistantProvider>
        <MobileShell />
      </AssistantProvider>
    </FlowProvider>
  );
}
