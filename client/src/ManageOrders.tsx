import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  // const api = import.meta.env.VITE_API_URL;
    const api = "http://localhost:5000";

  useEffect(() => {
    axios.get(`${api}/api/orders`).then((res) => {
      setOrders(res.data);
    });
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Orders / Bills</h1>

      {orders.length === 0 ? (
        <p className="text-gray-400">No orders found</p>
      ) : (
        <table className="w-full bg-white shadow rounded">
          <thead>
            <tr className="border-b">
              <th>ID</th>
              <th>Date</th>
              <th>Total</th>
              <th>Items</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b">
                <td className="text-center">{o.id}</td>
                <td className="text-center">
                  {new Date(o.created_at).toLocaleString()}
                </td>
                <td className="text-center">₹{o.total}</td>
                <td>
                  <ul className="list-disc pl-4">
                    {JSON.parse(o.items).map((i, idx) => (
                      <li key={idx}>
                        {i.name} × {i.qty} = ₹{i.total}
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
