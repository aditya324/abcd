import { AssistantProvider } from "@/components/AssistantProvider";
import { FlowProvider } from "@/components/FlowProvider";
import { NavigationProvider } from "@/components/NavigationProvider";
import { SimpleApp } from "@/components/SimpleApp";

export default function Home() {
  return (
    <FlowProvider>
      <NavigationProvider>
        <AssistantProvider>
          <SimpleApp />
        </AssistantProvider>
      </NavigationProvider>
    </FlowProvider>
  );
}
