
"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Order = {
  Order_ID: string;
  Customer_Name: string;
  Product_Name: string;
  Category: string;
  Amount_USD: string;
  Status: string;
  Order_Date: string;
};

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders");
      if (!response.ok) throw new Error("Could not load orders");

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid data received");

      setOrders(data);
    } catch {
      setError("Could not load orders. Please check your Google Sheets connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const revenue = orders.reduce(
    (sum, order) => sum + (Number(order.Amount_USD) || 0),
    0
  );

  const pending = orders.filter(
    (order) => order.Status?.toLowerCase() === "pending"
  ).length;

  const average = orders.length ? revenue / orders.length : 0;

  const salesData = Object.values(
    orders.reduce((groups, order) => {
      const date = order.Order_Date || "Unknown";
      if (!groups[date]) groups[date] = { date, sales: 0 };
      groups[date].sales += Number(order.Amount_USD) || 0;
      return groups;
    }, {} as Record<string, { date: string; sales: number }>)
  ).slice(-7);

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10 text-slate-800">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">E-Commerce Dashboard</h1>
            <p className="text-slate-500 mt-1">
              Live Google Sheets Order Management
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium"
          >
            ↻ Refresh Data
          </button>
        </header>

        {loading && <p className="mb-5">Loading orders...</p>}
        {error && (
          <p className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[
            { title: "Total Revenue", value: `$${revenue.toFixed(2)}` },
            { title: "Total Orders", value: orders.length },
            { title: "Average Order Value", value: `$${average.toFixed(2)}` },
            { title: "Pending Orders", value: pending },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-xl p-6 shadow-sm">
              <p className="text-slate-500 text-sm">{item.title}</p>
              <h2 className="text-2xl font-bold mt-3">{item.value}</h2>
            </div>
          ))}
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-xl font-bold mb-5">Sales Overview</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#2563eb" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-5">Recent Orders</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Product</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {[...orders].reverse().slice(0, 5).map((order, index) => (
                  <tr key={order.Order_ID || index} className="border-b">
                    <td className="p-3">{order.Order_ID}</td>
                    <td className="p-3">{order.Customer_Name}</td>
                    <td className="p-3">{order.Product_Name}</td>
                    <td className="p-3">
                      ${(Number(order.Amount_USD) || 0).toFixed(2)}
                    </td>
                    <td className="p-3">
                      <span className="rounded-full bg-blue-100 text-blue-700 px-3 py-1">
                        {order.Status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && orders.length === 0 && !error && (
            <p className="text-slate-500 mt-4">No orders found.</p>
          )}
        </section>
      </div>
    </main>
  );
}

