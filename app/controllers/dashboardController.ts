import { handleError, successResponse,  } from "@/app/middleware/response";
import User from "@/app/models/User";
import Product from "@/app/models/Product";
import Order from "@/app/models/Order";
import connectDB from "@/app/lib/db";

export async function getDashboardStatsController() {
  try {
    await connectDB();

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      revenueData,
      recentOrders,
      ordersByStatus,
      lowStockProducts,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),

      // Total revenue from delivered orders
      Order.aggregate([
        { $match: { status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      // Last 5 orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name email"),

      // Count by status
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      // Products with stock < 5
      Product.find({ stock: { $lt: 5 }, isActive: true })
        .select("name stock category")
        .limit(10),
    ]);

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Order.aggregate([
      { $match: { status: "delivered", createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          orders:  { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    return successResponse({
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue: revenueData[0]?.total || 0,
      },
      recentOrders,
      ordersByStatus: ordersByStatus.reduce((acc: any, item: any) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      monthlyRevenue,
      lowStockProducts,
    });

  } catch (err) {
    return handleError(err);
  }
}
