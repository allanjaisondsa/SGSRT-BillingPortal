//@ts-ignore
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function BillingPage() {
    const [products, setProducts] = useState([]);
    const [bill, setBill] = useState([]);
    const [search, setSearch] = useState("");
    const [pasteText, setPasteText] = useState("");

    // const api = import.meta.env.VITE_API_URL;
    const api = "http://localhost:5000";

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = () => {
        axios.get(`${api}/api/products`).then((res) => {
            setProducts(
                res.data.map((p) => ({
                    id: p.id,
                    name: p.name,
                    price: Number(p.price),
                }))
            );
        });
    };

    // -----------------------------
    // NORMAL ADD (MERGE)
    // -----------------------------
    const addToBill = (product, qty = 1) => {
        setBill((prev) => {
            const exists = prev.find((b) => b.name === product.name);
            if (exists) {
                return prev.map((b) =>
                    b.name === product.name
                        ? { ...b, qty: b.qty + qty, total: (b.qty + qty) * b.price }
                        : b
                );
            }
            return [...prev, { ...product, qty, total: product.price * qty }];
        });
    };

    // -----------------------------
    // NO-MERGE ADD (WhatsApp)
    // -----------------------------
    const addToBillNoMerge = (item) => {
        setBill((prev) => [
            ...prev,
            { ...item, id: Date.now() + Math.random() },
        ]);
    };

    // -----------------------------
    // 📋 WHATSAPP PARSER
    // -----------------------------
    const importWhatsAppOrder = () => {
        if (!pasteText.trim()) return;

        const TOKEN_REGEX =
            /([a-z\s]+?)\s*(\d+(\.\d+)?)(\s?)(kg|g|pkt|pcs)?/gi;

        const normalizeName = (name) =>
            name
                .replace(/\bpiece\b/gi, "")
                .replace(/\brsalt\b/gi, "r salt")
                .replace(/\s+/g, " ")
                .trim();

        let match;
        while ((match = TOKEN_REGEX.exec(pasteText)) !== null) {
            let rawName = match[1];
            let value = parseFloat(match[2]);
            let unit = match[5]?.toLowerCase() || null;

            let qty = 1;

            if (unit === "kg") qty = value;
            else if (unit === "g") qty = value / 1000;
            else if (unit) qty = value;
            else qty = value; // plain number like "1"

            const name = normalizeName(rawName);

            if (!name) continue;

            const product = products.find(
                (p) => p.name.toLowerCase() === name.toLowerCase()
            );

            if (product) {
                addToBillNoMerge({
                    name,
                    price: product.price,
                    qty,
                    total: product.price * qty,
                    isNew: false,
                });
            } else {
                addToBillNoMerge({
                    name,
                    price: 0,
                    qty,
                    total: 0,
                    isNew: true,
                });
            }
        }

        setPasteText("");
    };



    // -----------------------------
    // BILL ACTIONS
    // -----------------------------
    const updateQty = (id, value) => {
        setBill((prev) =>
            prev.map((b) =>
                b.id === id
                    ? {
                        ...b,
                        qty: value === "" ? "" : Number(value),
                        total:
                            value === "" ? 0 : Number(value) * Number(b.price || 0),
                    }
                    : b
            )
        );
    };

    const updatePrice = (id, value) => {
        setBill((prev) =>
            prev.map((b) =>
                b.id === id
                    ? {
                        ...b,
                        price: value === "" ? "" : Number(value),
                        total:
                            value === "" ? 0 : Number(value) * Number(b.qty || 0),
                    }
                    : b
            )
        );
    };

    const deleteItem = (id) => {
        setBill((prev) => prev.filter((b) => b.id !== id));
    };

    const subtotal = bill.reduce((s, i) => s + Number(i.total || 0), 0);

    // -----------------------------
    // SAVE + PRINT
    // -----------------------------
    const generateBill = async () => {
        if (bill.length === 0) return alert("Add items first");

        for (const item of bill) {
            if (item.isNew && item.price > 0) {
                await axios.post(`${api}/api/products/add`, {
                    name: item.name,
                    price: item.price,
                });
            }
        }

        await axios.post(`${api}/api/orders/create`, {
            items: bill,
            total: subtotal,
        });

        window.print();
        setBill([]);
        loadProducts();
    };

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    // -----------------------------
    // UI
    // -----------------------------
    return (
        <div className="p-6 max-w-6xl mx-auto">
            {/* SEARCH */}
            <input
                className="w-full p-3 mb-4 border rounded no-print"
                placeholder="Search items"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {/* PRODUCTS */}
            <div className="mb-6 no-print">
                {filteredProducts.map((p) => (
                    <div key={p.id} className="flex justify-between py-1 border-b">
                        <span>{p.name}</span>
                        <button
                            onClick={() => addToBill(p, 1)}
                            className="bg-blue-600 text-white px-3"
                        >
                            +
                        </button>
                    </div>
                ))}
            </div>

            {/* WHATSAPP */}
            <div className="mb-6 no-print">
                <textarea
                    rows={4}
                    className="w-full border p-2"
                    placeholder="Paste WhatsApp order"
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                />
                <button
                    onClick={importWhatsAppOrder}
                    className="mt-2 bg-purple-600 text-white px-4"
                >
                    Import Order
                </button>
            </div>

            {/* BILL */}
            <div className="print-area font-mono text-sm">
                <div className="flex justify-between border-b mb-2 pb-1">
                    <strong>Estimate Bill</strong>
                    <div className="text-xs text-right">
                        <div>{new Date().toLocaleDateString()}</div>
                        <div>{new Date().toLocaleTimeString()}</div>
                    </div>
                </div>

                <table className="w-full">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left">Item</th>
                            <th className="text-center">Qty</th>
                            <th className="text-right">Rate</th>
                            <th className="text-right">Amount</th>
                            <th className="no-print"></th>
                        </tr>
                    </thead>

                    <tbody>
                        {bill.map((i) => (
                            <tr key={i.id}>
                                <td>{i.name}</td>

                                <td className="text-center">
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="w-16 text-center border-b"
                                        value={i.qty}
                                        onChange={(e) => updateQty(i.id, e.target.value)}
                                    />
                                </td>

                                <td className="text-right">
                                    <input
                                        type="number"
                                        className="w-16 text-right border-b"
                                        value={i.price}
                                        onChange={(e) => updatePrice(i.id, e.target.value)}
                                    />
                                </td>

                                <td className="text-right">₹{i.total.toFixed(2)}</td>

                                <td className="no-print">
                                    <button
                                        onClick={() => deleteItem(i.id)}
                                        className="bg-red-500 text-white px-2"
                                    >
                                        ✕
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="border-t mt-2 pt-2 text-right font-bold">
                    TOTAL: ₹{subtotal.toFixed(2)}
                </div>
            </div>

            <button
                onClick={generateBill}
                className="w-full mt-6 bg-green-600 text-white py-3 no-print"
            >
                Generate Bill (Save & Print)
            </button>
        </div>
    );
}
