import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { LoginForm } from "@/components/admin/LoginForm";
import { MenuSetupNotice } from "@/components/menu/MenuSetupNotice";
import { getAdminSetupError, isAdminAuthenticated } from "@/lib/auth";
import { getMenuData, isMenuSetupError } from "@/lib/menu-service";
import type { MenuData } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const adminSetupError = getAdminSetupError();

  if (!authenticated || adminSetupError) {
    return <LoginForm adminSetupError={adminSetupError} />;
  }

  let menu: MenuData;
  try {
    menu = await getMenuData();
  } catch (error) {
    if (isMenuSetupError(error)) {
      return <MenuSetupNotice message={error.message} />;
    }
    throw error;
  }

  return <AdminDashboard initialMenu={menu} />;
}
