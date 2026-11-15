'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { apiRequest } from '@/utils/api';

export default function InventorySummaryPage() {
    const { period_id: instance_id } = useParams();
    const searchParams = useSearchParams();

    const exclude_types = searchParams.get('exclude-types');
    const order_by = searchParams.get('order-by');

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchData() {
            if (!instance_id) return;
            try {
                setLoading(true);

                let queryUrl = `api/services/inventory-summary/?instance_id=${instance_id}`;
                if (exclude_types) {
                    queryUrl += `&exclude_types=${encodeURIComponent(exclude_types)}`;
                }
                if (order_by) {
                    queryUrl += `&order_by=${encodeURIComponent(order_by)}`;
                }

                const response = await apiRequest(queryUrl);
                setData(response.data);
            } catch (err) {
                setError(err.message || 'Failed to fetch inventory summary');
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [instance_id, exclude_types, order_by]);

    // Helper to format transaction quantity with count in parentheses & superscript
    const formatTransaction = (stat) => {
        if (!stat) return '-';

        const countSuperscript = (num) => {
            const superscripts = {
                '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
                '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
            };
            //   return superscripts[c]
            return String(num)
                .split('')
                .map(char => superscripts[char] || char)
                .join('');
        };

        return (
            <span className="inline-flex items-center space-x-1 font-mono">
                <span className="font-semibold text-slate-800">{stat.quantity.toFixed(2)}</span>
                <span className="text-xs text-indigo-600 font-medium">
                    {stat.transaction_count}
                </span>
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="flex flex-col items-center space-y-4">
                    <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-600 font-medium">Loading inventory summary...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 p-6">
                <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm max-w-md w-full">
                    <h3 className="font-bold text-lg mb-1">Error Loading Data</h3>
                    <p className="text-sm">{error}</p>
                </div>
            </div>
        );
    }

    if (!data) return null;

    const { items, details } = data;

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                                Inventory Summary Dashboard
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Period Instance ID: <span className="font-mono font-medium text-slate-700">{instance_id}</span>
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {exclude_types && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                                    Exclude: {exclude_types}
                                </span>
                            )}
                            {order_by && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-800 border border-indigo-200">
                                    Order By: {order_by}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Global Details / Summary KPI Cards */}
                {details && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Remaining Items Cost */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Remaining Items Cost</p>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-slate-900">
                                    ${(details.remaining_items_cost?.main || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                                <span className="text-xs text-slate-500 font-medium">Main</span>
                            </div>
                            {details.remaining_items_cost?.sub !== undefined && (
                                <div className="mt-1 text-xs text-slate-500 flex justify-between">
                                    <span>Sub:</span>
                                    <span className="font-medium text-slate-700">${details.remaining_items_cost.sub.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}
                        </div>

                        {/* Remaining Credits */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Remaining Credits</p>
                            <div className="mt-2">
                                <span className="text-2xl font-bold text-slate-900">
                                    ${(details.remaining_credits || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        {/* Sales Profits & Taxes */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sales Taxes & Discounts</p>
                            <div className="mt-2 space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Taxes:</span>
                                    <span className="font-semibold text-emerald-600">${(details.profits?.sales?.total_taxes || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Discounts:</span>
                                    <span className="font-semibold text-rose-600">${(details.profits?.sales?.total_discounts || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>

                        {/* Refund Taxes & Discounts */}
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Refund Taxes & Discounts</p>
                            <div className="mt-2 space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Taxes:</span>
                                    <span className="font-semibold text-slate-700">${(details.profits?.sales_refund?.total_taxes || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Discounts:</span>
                                    <span className="font-semibold text-slate-700">${(details.profits?.sales_refund?.total_discounts || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Repository Parent Sections & Item Sub-Tables */}
                <div className="space-y-6">
                    {items && Object.keys(items).length > 0 ? (
                        Object.entries(items).map(([repoKey, repoItems]) => (
                            <div key={repoKey} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                {/* Repository Header */}
                                <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <span className="w-3 h-3 bg-indigo-500 rounded-full"></span>
                                        <h2 className="text-lg font-semibold tracking-wide uppercase">{repoKey}</h2>
                                    </div>
                                    <span className="text-xs font-mono bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">
                                        {Object.keys(repoItems).length} {Object.keys(repoItems).length === 1 ? 'Item' : 'Items'}
                                    </span>
                                </div>

                                {/* Sub-Table for Items */}
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                        <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-xs">
                                            <tr>
                                                <th className="px-6 py-3.5">Item Name / ID</th>
                                                <th className="px-6 py-3.5">Initial Stock</th>
                                                <th className="px-6 py-3.5">Purchased</th>
                                                <th className="px-6 py-3.5">Sold</th>
                                                <th className="px-6 py-3.5">Sold Refund</th>
                                                <th className="px-6 py-3.5">Damaged</th>
                                                <th className="px-6 py-3.5">Refillable Details</th>
                                                <th className="px-6 py-3.5">Profits</th>
                                                <th className="px-6 py-3.5">Remaining</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {Object.entries(repoItems).map(([itemKey, item]) => {
                                                const itemIdMatch = itemKey.match(/^(\d+)/);
                                                const itemId = itemIdMatch ? itemIdMatch[1] : itemKey;

                                                return (
                                                    <tr key={itemKey} className="hover:bg-slate-50/75 transition-colors">
                                                        {/* Item Name & ID */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="font-bold text-slate-900">{item.item_name}</div>
                                                            <div className="text-xs font-mono text-slate-400 mt-0.5">ID: {itemId}</div>
                                                        </td>

                                                        {/* Initial Stock */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {formatTransaction(item.initail_stock)}
                                                        </td>

                                                        {/* Purchased */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {formatTransaction(item.purchased)}
                                                        </td>

                                                        {/* Sold */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {formatTransaction(item.sold)}
                                                        </td>

                                                        {/* Sold Refund */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {formatTransaction(item.sold_refund)}
                                                        </td>

                                                        {/* Damaged */}
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            {formatTransaction(item.damaged)}
                                                        </td>

                                                        {/* Refillable Details */}
                                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                                                            <div className="space-y-1">
                                                                <div className="flex items-center space-x-1">
                                                                    <span className="text-slate-400">Ref:</span>
                                                                    <span>{item.refillable_item_details?.refund.quantity.toFixed(2)} ({item.refillable_item_details?.refund.transaction_count})</span>
                                                                </div>
                                                                <div className="flex items-center space-x-1">
                                                                    <span className="text-slate-400">Rfd:</span>
                                                                    <span>{item.refillable_item_details?.refilled.quantity.toFixed(2)} ({item.refillable_item_details?.refilled.transaction_count})</span>
                                                                </div>
                                                                <div className="flex items-center space-x-1">
                                                                    <span className="text-slate-400">Use:</span>
                                                                    <span>{item.refillable_item_details?.used_items.quantity.toFixed(2)} ({item.refillable_item_details?.used_items.transaction_count})</span>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Item Profits */}
                                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                                                            <div className="space-y-1">
                                                                <div><span className="text-slate-400">Sales:</span> <span className="font-semibold text-emerald-600">${item.item_profits?.sales?.toFixed(2)}</span></div>
                                                                <div><span className="text-slate-400">Refund:</span> <span className="font-semibold text-slate-600">${item.item_profits?.sales_refund?.toFixed(2)}</span></div>
                                                            </div>
                                                        </td>

                                                        {/* Remaining Quantity & Cost */}
                                                        <td className="px-6 py-4 whitespace-nowrap font-mono text-xs">
                                                            <div className="space-y-1">
                                                                <div><span className="text-slate-400">Qty:</span> <span className="font-bold text-slate-800">{item.remaing_quantity.toFixed(2)}</span></div>
                                                                <div><span className="text-slate-400">Cost:</span> <span className="font-bold text-indigo-600">${item.remaining_items_cost.toFixed(2)}</span></div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
                            <p className="text-slate-500 font-medium">No inventory items found.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}