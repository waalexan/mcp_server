import { getOrganizationByID } from "@/src/action/query/getOrganizations";
import NewProduct from "@/src/components/dashboard/stock/products/new/page";
import HeaderPage from "@/src/components/layouts/header-page";

interface CardPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Page({ params }: CardPageProps) {
  const id = (await params).id;
  const organization = await getOrganizationByID(id);

  return (
    <div className="bg-sidebar">
      <HeaderPage
        popoverDefault={organization}
        isOrganization={true}
        menuNav={[
          { label: "dashboard", href: `/` },
          { label: organization?.name || "", href: `/organization/${organization?.id}` },
          { label: "Novo producto" },
        ]}
      />
      <NewProduct organization={organization as any} />
    </div>
  );
}
