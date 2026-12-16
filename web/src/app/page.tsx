import modelJson from "../../public/model.json";
import { parseModel } from "@/lib/model";
import PriceCalculator from "./price-calculator";

export default function Home() {
    return <PriceCalculator model={parseModel(modelJson)} />;
}
