import type { Metadata } from "next";
import { PurposeMakerPreview } from "@/components/growth/purpose-maker-preview";
export const metadata:Metadata={title:"Opportunity Maker | BIZAITO",robots:{index:false,follow:false,noarchive:true}};
export default function Page(){return <PurposeMakerPreview kind="opportunity"/>;}
