import { AssistantProvider } from "@/components/AssistantProvider";
import { FlowProvider } from "@/components/FlowProvider";
import { MobileShell } from "@/components/MobileShell";
import { NavigationProvider } from "@/components/NavigationProvider";

export default function Home() {
  return (
    <FlowProvider>
      <NavigationProvider>
        <AssistantProvider>
          <MobileShell />
        </AssistantProvider>
      </NavigationProvider>
    </FlowProvider>
  );
}
