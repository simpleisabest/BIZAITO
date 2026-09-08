"use client";
import { RecoverablePageError } from "@/components/ui/recoverable-page-error";
export default function Error({reset}:{error:Error&{digest?:string};reset:()=>void}){return <RecoverablePageError title="DATA를 불러오지 못했습니다." reset={reset}/>;}
