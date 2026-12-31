import { MainShell } from "@/components/layout/MainShell";
import { AIPromptDemo } from "@/components/demo/AIPromptDemo";
import { HomeSections } from "@/components/home/HomeSections";
import {
  getServerComponentCatalog,
  getServerStyleCatalog,
} from "@/lib/data/serverCatalog";

export default function LangHomePage() {
  const stylesTotal = getServerStyleCatalog().total;
  const componentsTotal = getServerComponentCatalog().total;

  return (
    <MainShell>
      <AIPromptDemo />
      <HomeSections
        initialStats={{ styles: stylesTotal, components: componentsTotal }}
      />
    </MainShell>
  );
}
