import IndustryPage from "../industries/IndustryPage.tsx";
import { INDUSTRY_MAP } from "../industries/industry-data.ts";
export default function PropertyBrokersPage() {
  return <IndustryPage industry={INDUSTRY_MAP["property-brokers"]} />;
}
