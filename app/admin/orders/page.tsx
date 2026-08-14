'use client';

import React, { useState, useEffect } from 'react';
import {
    Shield, Package, Truck, ArrowLeft, RefreshCw, ShoppingBag,
    CheckCircle, ExternalLink, AlertTriangle, Search, Filter,
    Check, Clock, MapPin, Phone, User, DollarSign, Edit3
} from 'lucide-react';
import Link from 'next/link';

export default function AdminOrdersPage() {
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState<any[]>([]);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [sourcingLoading, setSourcingLoading] = useState<string | null>(null);

    // Filter & Search states
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    // Tracking edit state
    const [editingTrackingId, setEditingTrackingId] = useState<string | null>(null);
    const [tempTrackingNum, setTempTrackingNum] = useState('');
    const [tempCarrier, setTempCarrier] = useState('USPS');

    function getToken() {
        return sessionStorage.getItem('admin-auth') || '';
    }

    const fetchOrders = async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const res = await fetch('/api/admin/orders', {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            const data = await res.json();
            if (data.success) {
                setOrders(data.data || []);
            } else {
                setErrorMsg(data.error || 'Failed to fetch orders. Please verify your admin session.');
            }
        } catch {
            setErrorMsg('Failed to connect to order management service.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleUpdateStatus = async (orderId: string, newStatus: string) => {
        setErrorMsg('');
        setSuccessMsg('');
        try {
            const res = await fetch('/api/admin/orders', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id: orderId, status: newStatus })
            });
            const data = await res.json();
            if (data.success) {
                setSuccessMsg(`Order status updated to ${newStatus} successfully.`);
                fetchOrders();
            } else {
                setErrorMsg(data.error || 'Failed to update order status.');
            }
        } catch {
            setErrorMsg('Failed to connect to order endpoints.');
        }
    };

    const handleSaveTracking = async (orderId: string) => {
        try {
            const res = await fetch('/api/admin/orders', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: orderId,
                    trackingNumber: tempTrackingNum.trim(),
                    carrier: tempCarrier.trim(),
                    status: 'SHIPPED',
                })
            });
            const data = await res.json();
            if (data.success) {
                setSuccessMsg(`Tracking number saved and marked as SHIPPED!`);
                setEditingTrackingId(null);
                fetchOrders();
            } else {
                setErrorMsg(data.error || 'Failed to save tracking number.');
            }
        } catch {
            setErrorMsg('Connection error while saving tracking.');
        }
    };

    const handleTriggerManualSourcing = async (order: any) => {
        setErrorMsg('');
        setSuccessMsg('');
        setSourcingLoading(order.id);

        try {
            const res = await fetch('/api/admin/orders/source', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ orderId: order.id })
            });
            const data = await res.json();
            if (data.success) {
                setSuccessMsg(`Successfully placed CJ Dropshipping Order for ${order.id}. CJ ID: ${data.cjOrderId}`);
                fetchOrders();
            } else {
                setErrorMsg(data.error || 'Failed to source order through CJDropshipping.');
            }
        } catch {
            setErrorMsg('Connection error during manual sourcing operation.');
        } finally {
            setSourcingLoading(null);
        }
    };

    // Filtered orders list
    const filteredOrders = orders.filter(order => {
        const address = order.shippingAddress || {};
        const matchesSearch =
            order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (order.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (address.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (address.phone || '').includes(searchTerm);

        if (!matchesSearch) return false;

        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'UNFULFILLED') return order.status === 'PAID' || order.status === 'PROCESSING';
        if (statusFilter === 'SOURCED') return !!address.cjOrderId;
        if (statusFilter === 'SHIPPED') return order.status === 'SHIPPED' || order.status === 'DELIVERED';
        if (statusFilter === 'PENDING') return order.status === 'PENDING';
        return order.status === statusFilter;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 sm:px-6 font-sans">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
                    <div>
                        <Link href="/admin" className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm font-semibold mb-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Admin Dashboard
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary flex items-center gap-2">
                            <ShoppingBag className="w-7 h-7 text-primary-600" />
                            Order & Dropshipping Sourcing Panel
                        </h1>
                        <p className="text-xs text-text-secondary mt-1">
                            Real-time customer sales management, automated CJ fulfillment, and tracking synchronization.
                        </p>
                    </div>
                    <button 
                        onClick={fetchOrders}
                        className="bg-white hover:bg-surface-bg border border-[#E5E4E1] px-4 py-2.5 rounded-xl shadow-sm text-text-secondary text-xs font-bold transition-all flex items-center gap-2 shrink-0 self-start sm:self-auto"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Refresh Orders
                    </button>
                </div>

                {/* Notifications */}
                {errorMsg && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-200 text-sm font-medium">
                        {errorMsg}
                    </div>
                )}
                {successMsg && (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl border border-emerald-200 text-sm font-medium flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600" />
                        {successMsg}
                    </div>
                )}

                {/* Metrics Header */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Total Sales Orders</p>
                        <p className="text-2xl font-extrabold text-text-primary mt-1">{orders.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Unfulfilled / Processing</p>
                        <p className="text-2xl font-extrabold text-orange-600 mt-1">
                            {orders.filter(o => o.status === 'PAID' || o.status === 'PROCESSING').length}
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Sourced on CJ</p>
                        <p className="text-2xl font-extrabold text-indigo-600 mt-1">
                            {orders.filter(o => o.shippingAddress?.cjOrderId).length}
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-[#E5E4E1] shadow-sm">
                        <p className="text-xs font-bold text-text-muted uppercase tracking-wider">Delivered Orders</p>
                        <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                            {orders.filter(o => o.status === 'DELIVERED').length}
                        </p>
                    </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="bg-white p-4 rounded-2xl border border-[#E5E4E1] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="relative w-full sm:w-80">
                        <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by Order ID, Buyer, Phone..."
                            className="w-full pl-10 pr-4 py-2.5 bg-surface-bg rounded-xl text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-600"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <span className="text-xs font-bold text-text-muted mr-1 flex items-center gap-1">
                            <Filter className="w-3.5 h-3.5" /> Filter:
                        </span>
                        {[
                            { id: 'ALL', label: 'All' },
                            { id: 'UNFULFILLED', label: 'Needs Sourcing' },
                            { id: 'SOURCED', label: 'CJ Sourced' },
                            { id: 'SHIPPED', label: 'Shipped' },
                        ].map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setStatusFilter(f.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    statusFilter === f.id
                                        ? 'bg-primary-600 text-white shadow-xs'
                                        : 'bg-surface-bg text-text-secondary hover:text-text-primary'
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Orders Log */}
                <div className="bg-white rounded-3xl border border-[#E5E4E1] shadow-sm p-6 sm:p-8 space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                        <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                            <Truck className="w-5 h-5 text-primary-600" />
                            Customer Orders ({filteredOrders.length})
                        </h2>
                    </div>

                    {filteredOrders.length === 0 ? (
                        <div className="text-center py-16 text-text-muted">
                            <p className="text-sm font-semibold">No sales orders found.</p>
                            <p className="text-xs mt-1">Orders will appear here once customers complete the checkout flow.</p>
                        </div>
                    ) : (
                        <div className="space-y-6 max-h-[900px] overflow-y-auto pr-1">
                            {filteredOrders.map((order) => {
                                const address = order.shippingAddress || {};
                                const cjOrderId = address.cjOrderId;
                                const cjStatus = address.cjStatus || 'Not Sourced';
                                const trackingNumber = address.trackingNumber;
                                const carrier = address.carrier || 'USPS';

                                return (
                                    <div key={order.id} className="p-6 rounded-2xl border border-[#E5E4E1] space-y-5 hover:shadow-md transition-all bg-white relative">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-extrabold text-sm text-text-primary font-mono">{order.id}</span>
                                                    {order.paypalOrderId && (
                                                        <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md border border-blue-200">
                                                            PayPal: {order.paypalOrderId}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-text-secondary mt-1">
                                                    Customer: <span className="font-bold text-text-primary">{address.fullName || order.user?.name || order.user?.email || 'Guest Buyer'}</span>
                                                </p>
                                                <p className="text-xs text-text-muted mt-0.5">
                                                    Placed: {new Date(order.createdAt).toLocaleString('en-US')}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="text-xs font-semibold text-text-muted">Order Status:</span>
                                                <select 
                                                    value={order.status}
                                                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                                    className="bg-surface-bg border border-[#E5E4E1] rounded-xl px-3 py-2 text-xs font-bold text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-600"
                                                >
                                                    <option value="PENDING">PENDING (Unpaid)</option>
                                                    <option value="PAID">PAID (Needs Sourcing)</option>
                                                    <option value="PROCESSING">PROCESSING</option>
                                                    <option value="SHIPPED">SHIPPED</option>
                                                    <option value="DELIVERED">DELIVERED</option>
                                                    <option value="CANCELLED">CANCELLED</option>
                                                </select>
                                            </div>
                                        </div>

                                        {/* Order Items & Shipping Address Details */}
                                        <div className="grid md:grid-cols-2 gap-6 bg-surface-bg/50 p-4 rounded-xl border border-gray-100">
                                            <div>
                                                <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">Order Items</p>
                                                <div className="space-y-2">
                                                    {order.items?.map((item: any) => (
                                                        <div key={item.id} className="flex justify-between items-center text-xs font-medium">
                                                            <span className="text-text-primary">{item.name || 'Litter Box Product'} x{item.quantity}</span>
                                                            <span className="text-text-secondary font-bold">${item.price.toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                    <div className="border-t pt-2 flex justify-between font-extrabold text-sm text-text-primary">
                                                        <span>Total Paid:</span>
                                                        <span className="text-primary-600">${order.totalAmount.toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2">US Shipping Address</p>
                                                <p className="text-xs font-bold text-text-primary">{address.fullName || 'No name provided'}</p>
                                                <p className="text-xs text-text-secondary mt-1">{address.streetAddress || address.street}</p>
                                                <p className="text-xs text-text-secondary">{address.city}, {address.state} {address.zip}</p>
                                                <p className="text-xs text-text-muted mt-1 font-mono">Phone: {address.phone || 'N/A'}</p>
                                            </div>
                                        </div>

                                        {/* Logistics & Tracking Number Section */}
                                        <div className="bg-white p-3 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                                            <div className="flex items-center gap-2">
                                                <Truck className="w-4 h-4 text-primary-600" />
                                                <span className="font-bold text-text-primary">Logistics Tracking:</span>
                                                {trackingNumber ? (
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                                            {carrier}: {trackingNumber}
                                                        </span>
                                                        <a
                                                            href={`https://www.17track.net/en/track?nums=${trackingNumber}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-primary-600 hover:underline font-bold flex items-center gap-0.5"
                                                        >
                                                            Track Package <ExternalLink className="w-3 h-3" />
                                                        </a>
                                                    </div>
                                                ) : (
                                                    <span className="text-text-muted italic">No tracking number attached yet</span>
                                                )}
                                            </div>

                                            {editingTrackingId === order.id ? (
                                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                                    <input
                                                        type="text"
                                                        placeholder="Tracking Number"
                                                        value={tempTrackingNum}
                                                        onChange={(e) => setTempTrackingNum(e.target.value)}
                                                        className="px-2 py-1 bg-surface-bg rounded border text-xs font-mono w-40"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveTracking(order.id)}
                                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-xs"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingTrackingId(null)}
                                                        className="px-2.5 py-1 bg-gray-200 text-text-secondary rounded text-xs font-medium"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingTrackingId(order.id);
                                                        setTempTrackingNum(trackingNumber || '');
                                                        setTempCarrier(carrier || 'USPS');
                                                    }}
                                                    className="text-xs text-primary-700 hover:text-primary-800 font-bold flex items-center gap-1"
                                                >
                                                    <Edit3 className="w-3 h-3" /> {trackingNumber ? 'Edit Tracking' : 'Add Tracking #'}
                                                </button>
                                            )}
                                        </div>

                                        {/* Dropshipping/CJ Sourcing status */}
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pt-2 border-t border-dashed">
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                                                    <Package className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <span className="text-xs font-bold text-text-secondary">CJDropshipping Order: </span>
                                                    {cjOrderId ? (
                                                        <>
                                                            <span className="text-xs font-bold text-indigo-600 font-mono ml-1">{cjOrderId}</span>
                                                            <span className="text-[10px] ml-2 font-bold px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 capitalize">
                                                                {cjStatus}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="text-xs text-text-muted italic ml-1">Not Sourced Yet</span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Sourcing Controls */}
                                            <div className="shrink-0 flex gap-2 w-full md:w-auto justify-end">
                                                {!cjOrderId ? (
                                                    <button 
                                                        onClick={() => handleTriggerManualSourcing(order)}
                                                        disabled={sourcingLoading === order.id}
                                                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
                                                    >
                                                        {sourcingLoading === order.id ? (
                                                            <span className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></span>
                                                        ) : (
                                                            <CheckCircle className="w-3.5 h-3.5" />
                                                        )}
                                                        Place CJ Dropship Order
                                                    </button>
                                                ) : (
                                                    <a
                                                        href="https://cjdropshipping.com/myCJ.html#/my-cj-dropshipping/order-list"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="bg-white hover:bg-surface-bg border border-[#E5E4E1] text-text-secondary text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        Track on CJ Portal
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
