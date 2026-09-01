import IndustryPage from "../industries/IndustryPage.tsx";
import { INDUSTRY_MAP } from "../industries/industry-data.ts";
export default function RealEstatePage() {
  return <IndustryPage industry={INDUSTRY_MAP["real-estate"]} />;
}
