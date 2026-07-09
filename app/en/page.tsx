import { Header } from "@/components/menu/Header";
import { MenuExperience } from "@/components/menu/MenuExperience";
import { MenuSetupNotice } from "@/components/menu/MenuSetupNotice";
import { getMenuData, isMenuSetupError } from "@/lib/menu-service";
import type { MenuData } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EnglishMenuPage() {
  let menu: MenuData;
  try {
    menu = await getMenuData();
  } catch (error) {
    if (isMenuSetupError(error)) {
      return <MenuSetupNotice message={error.message} />;
    }
    throw error;
  }

  return (
    <>
      <Header language="en" totalProducts={menu.products.length} />
      <MenuExperience menu={menu} language="en" />
    </>
  );
}
