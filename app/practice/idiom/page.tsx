import PracticeRunner from "@/components/PracticeRunner"; import { FILL_BLANK_IDIOM, FILL_BLANK_LOGIC } from "@/lib/data/questions"; import type { BaseQuestion } from "@/components/PracticeRunner";

export default function Page() {
  const qs: BaseQuestion[] = FILL_BLANK_IDIOM;
  return <PracticeRunner title="成语填空" moduleName="成语填空" questions={qs} perRound={10} />;
}
