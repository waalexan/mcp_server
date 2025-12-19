import { getOrganizationByID } from "@/src/action/query/getOrganizations";
import { getSaleByID } from "@/src/action/query/getSales";
import { SalesView } from "@/src/components/dashboard/sales/main";
import HeaderPage from "@/src/components/layouts/header-page";

interface CardPageProps {
  params: Promise<{ id: string, report: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Page({ params }: CardPageProps) {
  const id = (await params).id;
  const report = (await params).report;

  const organization = await getOrganizationByID(id);
  const sales = await getSaleByID(report, id);

  console.log(sales)

  return (
    <div>
      <HeaderPage
        menuNav={[
          { label: "dashboard", href: "/" },
          { label: organization?.name || "", href: `/organization/${organization?.id}` },
          { label: "Relatório", href: `/organization/${organization?.id}/report/${report}` },
        ]}
        popoverDefault={organization}
        isOrganization={true}
      />
      <SalesView sales={sales} />
    </div>
  );
}
