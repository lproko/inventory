import ProductChart from "@/components/ProductChart";
import SideBar from "@/components/SideBar";
import { getUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { TrendingUp } from "lucide-react";

const DashboardPage = async () => {
  const user = await getUser();
  const userId = user.id;

  const [totalProducts, lowStock, allProducts] = await Promise.all([
    prisma.product.count({ where: { userId } }),
    prisma.product.count({
      where: {
        userId,
        lowStockAt: { not: null },
        quantity: { lte: 5 },
      },
    }),
    prisma.product.findMany({
      where: { userId },
      select: { price: true, quantity: true, createdAt: true },
    }),
  ]);

  const totalValue = allProducts.reduce((sum, product) => {
    return sum + Number(product.price) * Number(product.quantity);
  }, 0);

  const inStockCount = allProducts.filter((products) => {
    return Number(products.quantity) > 5;
  }).length;
  const lowStockCount = allProducts.filter((products) => {
    return Number(products.quantity) <= 5 && Number(products.quantity) > 1;
  }).length;

  const outOfStockCount = allProducts.filter((products) => {
    return Number(products.quantity) === 0;
  }).length;

  const inStockPercentage =
    totalProducts > 0 ? (inStockCount / totalProducts) * 100 : 0;
  const lowStockPercentage =
    totalProducts > 0 ? (lowStockCount / totalProducts) * 100 : 0;
  const outOfStockPercentage =
    totalProducts > 0 ? (outOfStockCount / totalProducts) * 100 : 0;

  const now = new Date();
  const weeklyProductData = [];

  for (let i = 11; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - i * 7);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const weekLabel = `${String(weekStart.getMonth() + 1).padStart(
      2,
      "0"
    )}/${String(weekStart.getDate() + 1).padStart(2, "0")}`;

    const weekProducts = allProducts.filter((products) => {
      const productDate = new Date(products.createdAt);
      return productDate >= weekStart && productDate <= weekEnd;
    });
    weeklyProductData.push({
      week: weekLabel,
      products: weekProducts.length,
    });
  }

  const recent = await prisma.product.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  return (
    <div className="min-h-screen bg-gray-50">
      <SideBar currentPath="/dashboard" />
      <main className="ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2x font-semibold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500">
                Welcome Back! Here is the overview of your inventory{" "}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Key  Metrics*/}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Key Metrics
            </h2>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">
                  {totalProducts}
                </div>
                <div className="text-sm  text-gray-600">Total Products</div>
                <div className="flex  items-center justify-center mt-1">
                  <span className="text-xs text-green-600">
                    +{totalProducts}
                  </span>
                  <TrendingUp className="w-3 h-3 text-green-600 ml-1" />
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">
                  {totalValue?.toFixed(0)}
                </div>
                <div className="text-sm  text-gray-600">Total Value</div>
                <div className="flex  items-center justify-center mt-1">
                  <span className="text-xs text-green-600">
                    +{totalValue?.toFixed(0)}
                  </span>
                  <TrendingUp className="w-3 h-3 text-green-600 ml-1" />
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">
                  {lowStock}
                </div>
                <div className="text-sm  text-gray-600">Low Stock</div>
                <div className="flex  items-center justify-center mt-1">
                  <span className="text-xs text-green-600">+{lowStock}</span>
                  <TrendingUp className="w-3 h-3 text-green-600 ml-1" />
                </div>
              </div>
            </div>
          </div>
          {/* Inventory Tracks*/}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              New Products per Week
            </h2>
            <div className="h-48">
              <ProductChart data={weeklyProductData} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Srock Levels */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Stock Levels
              </h2>
            </div>
            <div className="space-y-6">
              {recent.map((item, idx) => {
                const stockLevel =
                  item.quantity === 0
                    ? 0
                    : item.quantity <= (item.lowStockAt || 5)
                    ? 1
                    : 2;
                const bgColors = [
                  "bg-red-600",
                  "bg-yellow-600",
                  "bg-green-600",
                ];
                const textColors = [
                  "text-red-600",
                  "text-yellow-600",
                  "text-green-600",
                ];
                return (
                  <div
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                    key={idx}
                  >
                    <div className="flex gap-2 items-center">
                      <div
                        className={`w-3 h-3 rounded-full ${bgColors[stockLevel]} ${textColors[stockLevel]}`}
                      ></div>
                      <span className="text-sm font-medium text-gray-900">
                        {item.name}
                      </span>
                    </div>
                    <div
                      className={`text-sm font-medium ${textColors[stockLevel]} `}
                    >
                      {item.quantity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/* Efficiency */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Efficiency
              </h2>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                <div
                  className="absolute inset-0 rounded-full border-8 border-purple-600"
                  style={{
                    clipPath:
                      "polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 50%)",
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {inStockPercentage.toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-600">In Stock</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-purple-200" />
                  <span>In Stock ({inStockPercentage.toFixed(0)}%)</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-purple-600" />
                  <span>Low Stock ({lowStockPercentage.toFixed(0)}%)</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-gray-200" />
                  <span>Out of Stock ({outOfStockPercentage.toFixed(0)}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
