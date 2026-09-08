import { createCustomerAction } from "@/app/my/sales/actions";
import { CustomerCreateForm } from "@/components/customer-365/customer-create-form";
import { MemberPageShell } from "@/components/my/member-page-shell";
import { requireMemberSession } from "@/lib/member/member-center";

export default async function NewCustomerPage() {
  await requireMemberSession("/my/customers/new");
  return <MemberPageShell title="고객 추가" description="고객을 기억하고 다음 연락을 준비하는 데 필요한 정보만 입력하세요."><CustomerCreateForm action={createCustomerAction} /></MemberPageShell>;
}
