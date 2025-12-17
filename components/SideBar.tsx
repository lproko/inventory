import Image from "next/image";
import Logo from "../public/assets/logo_transparent.png";
import { BarChart3, Package, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { UserButton } from "@stackframe/stack";
const SideBar = ({ currentPath = "/dashboard" }: { currentPath: string }) => {
  const navigation = [
    {
      name: "Dashoboard",
      href: "/dashboard",
      icon: BarChart3,
    },
    {
      name: "Inventory",
      href: "/inventory",
      icon: Package,
    },
    {
      name: "Add Product",
      href: "/add-product",
      icon: Plus,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ];
  return (
    <div className="fixed left-0 top-0 bg-gray-900 text-white  w-64 min-h-screen p-6 z-10">
      <div className="mb-8">
        <div className="flex items-center space-x-2 gap-1 mb-4">
          <Image src={Logo} width={80} alt="Logo"></Image>
          <span className="text-lg font-semibold text-center">
            Inventory App
          </span>
        </div>
      </div>
      <nav className="space-y-1">
        <div className="text-sm font-semibold text-gray-400 uppercase">
          Inventory
        </div>
        {navigation.map((item, index) => {
          const IconComponent = item.icon;
          const isActive = currentPath === item.href;
          return (
            <Link
              href={item.href}
              key={index}
              className={`flex items-center space-x-3 p-2 rounded-lg ${
                isActive
                  ? "bg-purple-100 text-gray-800"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <IconComponent className="w-5 h-5 " />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="absolute bottom-0 left-0 right-0 p-8 border-t border-gray-700">
        <div className="flex items-center justify-between">
          <UserButton showUserInfo />
        </div>
      </div>
    </div>
  );
};

export default SideBar;
