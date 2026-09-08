import type { Metadata } from "next";
import { ValueLadder } from "@/components/growth/value-ladder";
export const metadata:Metadata={title:"가치 단계",description:"기능 수가 아니라 사용자가 얻는 결과로 설계한 BIZAITO Value Ladder"};
export default function PricingPage(){return <ValueLadder/>}
