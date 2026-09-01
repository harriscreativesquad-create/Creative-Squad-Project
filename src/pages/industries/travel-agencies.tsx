import IndustryPage from "../industries/IndustryPage.tsx";
import { INDUSTRY_MAP } from "../industries/industry-data.ts";
export default function TravelAgenciesPage() {
  return <IndustryPage industry={INDUSTRY_MAP["travel-agencies"]} />;
}
