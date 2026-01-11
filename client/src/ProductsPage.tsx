//@ts-ignore
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  // Add product state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  // Editing state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");

  // const api = import.meta.env.VITE_API_URL;
    const api = "http://localhost:5000";

  // --------------------------------
  // LOAD PRODUCTS
  // --------------------------------
  const loadProducts = () => {
    axios.get(`${api}/api/products`).then((res) => {
      setProducts(res.data);
    });
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // --------------------------------
  // ADD PRODUCT
  // --------------------------------
  const addProduct = async () => {
    if (!name || !price) {
      alert("Enter product name and price");
      return;
    }

    await axios.post(`${api}/api/products/add`, {
      name,
      price: Number(price),
    });

    setName("");
    setPrice("");
    loadProducts();
  };

  // --------------------------------
  // START EDIT
  // --------------------------------
  const startEdit = (p) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditPrice(p.price);
  };

  // --------------------------------
  // SAVE EDIT
  // --------------------------------
  const saveEdit = async () => {
    await axios.put(
      `${api}/api/products/update/${editingId}`,
      {
        name: editName,
        price: Number(editPrice),
      }
    );

    setEditingId(null);
    setEditName("");
    setEditPrice("");
    loadProducts();
  };

  // --------------------------------
  // DELETE PRODUCT (OPTIONAL)
  // --------------------------------
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    await axios.delete(
      `${api}/api/products/delete/${id}`
    );
    loadProducts();
  };

  // --------------------------------
  // UI
  // --------------------------------
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Products</h1>

      {/* ADD PRODUCT */}
      <div className="mb-8 p-4 border rounded">
        <h2 className="font-bold mb-3">Add New Product</h2>

        <div className="flex gap-3 flex-wrap">
          <input
            className="border p-2 rounded"
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="number"
            className="border p-2 rounded"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />

          <button
            onClick={addProduct}
            className="bg-blue-600 text-white px-6 rounded"
          >
            Add
          </button>
        </div>
      </div>

      {/* PRODUCT LIST */}
      <div className="border rounded">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="text-left p-2">Name</th>
              <th className="text-right p-2 w-32">Price (₹)</th>
              <th className="text-center p-2 w-48">Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center p-4 text-gray-500">
                  No products found
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="border-b">
                  {editingId === p.id ? (
                    <>
                      <td className="p-2">
                        <input
                          className="border p-1 w-full"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                      </td>

                      <td className="p-2 text-right">
                        <input
                          type="number"
                          className="border p-1 w-24 text-right"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                        />
                      </td>

                      <td className="p-2 text-center">
                        <button
                          onClick={saveEdit}
                          className="bg-green-600 text-white px-3 mr-2"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-gray-400 px-3"
                        >
                          Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-2">{p.name}</td>
                      <td className="p-2 text-right">₹{p.price}</td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => startEdit(p)}
                          className="bg-yellow-500 px-3 mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="bg-red-600 text-white px-3"
                        >
                          Delete
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
