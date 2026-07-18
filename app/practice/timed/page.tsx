import PracticeRunner from "@/components/PracticeRunner"; import { FILL_BLANK_IDIOM, FILL_BLANK_LOGIC } from "@/lib/data/questions"; import type { BaseQuestion } from "@/components/PracticeRunner";

export default function Page() {
  const qs: BaseQuestion[] = FILL_BLANK_LOGIC;
  return <PracticeRunner title="限时训练" moduleName="逻辑填空" questions={qs} perRound={8} timed timedSeconds={40} />;
}
