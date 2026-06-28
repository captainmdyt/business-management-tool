import { useState } from "react";
import { Plus, Trash2, Package, CheckCircle, Clock, DollarSign, Home, Settings, X, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function MiBinDashboard() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const [productPrices, setProductPrices] = useState({
    'Mobile Cover': [{ name: 'Mobile Cover', price: 180 }],
    'T-Shirt': [{ name: 'T-Shirt (Single Side)', price: 200 }, { name: 'T-Shirt (Both Side)', price: 250 }],
    'Mug': [{ name: 'White Mug', price: 150 }, { name: 'Colour Mug', price: 180 }, { name: 'Magic Mug', price: 245 }],
    'Photo Frame': [{ name: '4X6 Normal', price: 100 }, { name: '4X6 With Design', price: 150 }, { name: '5X7 Normal', price: 150 }, { name: '5X7 With Design', price: 200 }, { name: '6X8 Normal', price: 200 }, { name: '6X8 With Design', price: 250 }, { name: '8X12 Normal', price: 250 }, { name: '8X12 With Design', price: 350 }],
    'PVC Card': [{ name: 'PVC Card', price: 50 }]
  });

  const [orders, setOrders] = useState([
    { id: 1, type: 'Printing', item: 'T-Shirt (Single Side) (Qty: 1)', items: [{ id: 'seed-1a', name: 'T-Shirt (Single Side)', type: 'Printing', qty: 1, unitPrice: 200, lineTotal: 200 }], customer: 'Rajesh Kumar', amount: 200, advancePayment: 100, remainingBalance: 100, status: 'Pending', date: '2024-01-15', mobile: '9876543210', orderDate: '2024-01-15', expectedDeliveryDate: '2024-01-29', showAlert: true },
    { id: 2, type: 'Service', item: 'Online Applications (Qty: 1)', items: [{ id: 'seed-2a', name: 'Online Applications', type: 'Service', qty: 1, unitPrice: 500, lineTotal: 500 }], customer: 'Priya Singh', amount: 500, advancePayment: 500, remainingBalance: 0, status: 'Delivered', date: '2024-01-14', mobile: '9123456789', orderDate: '2024-01-14', expectedDeliveryDate: '2024-01-18', showAlert: false },
  ]);

  const [tasks, setTasks] = useState([
    { id: 1, task: 'Print T-shirt order for Rajesh', dueDate: '2024-01-15', priority: 'High', status: 'In Progress' },
    { id: 2, task: 'Process Online Application', dueDate: '2024-01-17', priority: 'Medium', status: 'Pending' },
  ]);

  const [showOrderForm, setShowOrderForm] = useState(false);
  const getDefaultDeliveryDate = () => new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
  const blankFormData = { product: '', variant: '', quantity: 1, unitPrice: 0, customer: '', mobile: '', advancePayment: 0, expectedDeliveryDate: '' };
  const [formData, setFormData] = useState(blankFormData);
  const [cartItems, setCartItems] = useState([]);

  const [newProductForm, setNewProductForm] = useState({ category: '', name: '', price: '', isNewCategory: false });

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState('');

  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState({ task: '', dueDate: '', priority: 'Medium' });

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetType, setResetType] = useState('');

  const [showBillModal, setShowBillModal] = useState(false);
  const [billOrder, setBillOrder] = useState(null);

  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState(null);

  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [expandedProducts, setExpandedProducts] = useState({});
  const toggleProduct = (idx) => setExpandedProducts(p => ({ ...p, [idx]: !p[idx] }));

  const [settingsTab, setSettingsTab] = useState('products');
  const [editingBusiness, setEditingBusiness] = useState(false);
  const defaultBusiness = { name: 'MiBin Print', founder: 'MD Sohan', mobile: '8250210133', address: 'Sherpur, beside Bank Of India, Murshidabad, 742159', gst: '', logo: null };
  const [businessInfo, setBusinessInfo] = useState(defaultBusiness);
  const [businessDraft, setBusinessDraft] = useState(defaultBusiness);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.amount - o.remainingBalance), 0);
  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Delivered').length;
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;

  const revenueByDate = (() => {
    const map = {};
    orders.forEach(order => {
      const dateKey = order.orderDate || order.date || 'Unknown';
      const received = order.amount - order.remainingBalance;
      if (!map[dateKey]) map[dateKey] = { date: dateKey, printing: 0, services: 0, total: 0 };
      const items = order.items && order.items.length > 0 ? order.items : [{ type: order.type, lineTotal: order.amount }];
      const fraction = order.amount > 0 ? received / order.amount : 0;
      items.forEach(it => {
        const itemReceived = (it.lineTotal || 0) * fraction;
        if (it.type === 'Service') map[dateKey].services += itemReceived;
        else map[dateKey].printing += itemReceived;
      });
      map[dateKey].total += received;
    });
    return Object.values(map).sort((a, b) => new Date(b.date) - new Date(a.date)).map(r => ({ ...r, printing: Math.round(r.printing), services: Math.round(r.services), total: Math.round(r.total) }));
  })();

  const revenueByProduct = (() => {
    const map = {};
    orders.forEach(order => {
      const received = order.amount - order.remainingBalance;
      const fraction = order.amount > 0 ? received / order.amount : 0;
      const items = order.items && order.items.length > 0 ? order.items : [{ type: order.type, name: order.item, lineTotal: order.amount, qty: 1 }];
      items.forEach(it => {
        if (it.type === 'Service') return;
        const cat = Object.keys(productPrices).find(c => productPrices[c].some(v => v.name === it.name)) || it.name;
        if (!map[cat]) map[cat] = { product: cat, revenue: 0, qty: 0, variants: {} };
        const itemReceived = (it.lineTotal || 0) * fraction;
        map[cat].revenue += itemReceived;
        map[cat].qty += it.qty || 1;
        if (!map[cat].variants[it.name]) map[cat].variants[it.name] = { revenue: 0, qty: 0 };
        map[cat].variants[it.name].revenue += itemReceived;
        map[cat].variants[it.name].qty += it.qty || 1;
      });
    });
    return Object.values(map).map(r => ({ ...r, revenue: Math.round(r.revenue), variants: Object.entries(r.variants).map(([name, v]) => ({ name, revenue: Math.round(v.revenue), qty: v.qty })).sort((a, b) => b.revenue - a.revenue) })).sort((a, b) => b.revenue - a.revenue);
  })();

  const totalOutstanding = orders.reduce((sum, o) => sum + o.remainingBalance, 0);
  const totalPrintingRevenue = revenueByDate.reduce((sum, r) => sum + r.printing, 0);
  const totalServiceRevenue = revenueByDate.reduce((sum, r) => sum + r.services, 0);
  const payingOrdersCount = orders.filter(o => (o.amount - o.remainingBalance) > 0).length;
  const fullyPaidOrdersCount = orders.filter(o => o.remainingBalance === 0 && o.amount > 0).length;

  const calculateDeliveryAlert = (expectedDate, status) => {
    if (status === 'In Progress') return false;
    const today = new Date(); today.setHours(0,0,0,0);
    const delivery = new Date(expectedDate); delivery.setHours(0,0,0,0);
    return Math.ceil((delivery - today) / 86400000) <= 2;
  };

  const getDeliveryStatus = (expectedDate) => {
    const today = new Date(); today.setHours(0,0,0,0);
    const delivery = new Date(expectedDate); delivery.setHours(0,0,0,0);
    const d = Math.ceil((delivery - today) / 86400000);
    if (d < 0) return 'Overdue';
    if (d === 0) return 'Today';
    if (d === 1) return '1 day left';
    if (d === 2) return '2 days left';
    return `${d} days left`;
  };

  const handleProductChange = (product) => {
    if (product === 'Service') setFormData({ ...formData, product, variant: 'Online Applications', unitPrice: 0 });
    else setFormData({ ...formData, product, variant: '', unitPrice: 0 });
  };

  const handleVariantChange = (variant) => {
    const unitPrice = formData.product !== 'Service' ? (productPrices[formData.product]?.find(v => v.name === variant)?.price || 0) : 0;
    setFormData({ ...formData, variant, unitPrice });
  };

  const addItemToCart = () => {
    if (!formData.variant || !formData.quantity) return;
    const type = formData.product === 'Service' ? 'Service' : 'Printing';
    const qty = parseInt(formData.quantity) || 1;
    const unitPrice = parseInt(formData.unitPrice) || 0;
    setCartItems([...cartItems, { id: Date.now() + Math.random(), name: formData.variant, type, qty, unitPrice, lineTotal: qty * unitPrice }]);
    setFormData({ ...formData, product: '', variant: '', quantity: 1, unitPrice: 0 });
  };

  const removeCartItem = (id) => setCartItems(cartItems.filter(i => i.id !== id));
  const cartTotal = cartItems.reduce((sum, i) => sum + i.lineTotal, 0);

  const addOrder = () => {
    if (cartItems.length === 0 || !formData.customer || !formData.mobile) return;
    const amount = cartTotal;
    const advance = Math.min(parseInt(formData.advancePayment) || 0, amount);
    const today = new Date();
    const orderDate = today.toISOString().split('T')[0];
    const deliveryDate = formData.expectedDeliveryDate || getDefaultDeliveryDate();
    const types = [...new Set(cartItems.map(i => i.type))];
    const newOrder = { id: orders.length + 1, type: types.length > 1 ? 'Mixed' : types[0], item: cartItems.map(i => `${i.name} (Qty: ${i.qty})`).join(', '), items: cartItems, customer: formData.customer, mobile: formData.mobile, amount, advancePayment: advance, remainingBalance: amount - advance, status: 'Pending', date: orderDate, orderDate, expectedDeliveryDate: deliveryDate, showAlert: true };
    setOrders([newOrder, ...orders]);
    setCartItems([]);
    setFormData(blankFormData);
    setShowOrderForm(false);
    downloadOrderReceipt(newOrder);
  };

  const cancelOrderForm = () => {
    setShowOrderForm(false); setCartItems([]);
    setFormData(blankFormData);
  };

  const getItemSummary = (order) => {
    if (!order.items || order.items.length <= 1) return order.item;
    return `${order.items[0].name} (Qty: ${order.items[0].qty}) +${order.items.length - 1} more`;
  };

  const getFullItemList = (order) => {
    if (!order.items) return order.item;
    return order.items.map(i => `${i.name} x${i.qty} (₹${i.lineTotal})`).join('\n');
  };

  const deleteOrder = (id) => setOrders(orders.filter(o => o.id !== id));

  const updateOrderStatus = (id, newStatus) => {
    const order = orders.find(o => o.id === id);
    if (newStatus === 'Delivered' && order && order.remainingBalance > 0) {
      setSelectedOrderForPayment(order); setPaymentAmount(order.remainingBalance); setPaymentStatus('pending'); setShowPaymentModal(true);
    } else {
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus, showAlert: newStatus === 'In Progress' ? false : o.showAlert } : o));
      if (newStatus === 'Delivered' && order) { setBillOrder({ ...order, status: 'Delivered' }); setShowBillModal(true); }
    }
  };

  const updatePayment = (orderId, newBal) => setOrders(orders.map(o => o.id === orderId ? { ...o, remainingBalance: newBal } : o));

  const clearPayment = () => {
    if (selectedOrderForPayment && paymentStatus === 'successful') {
      updatePayment(selectedOrderForPayment.id, 0);
      setOrders(orders.map(o => o.id === selectedOrderForPayment.id ? { ...o, status: 'Delivered' } : o));
      setBillOrder({ ...selectedOrderForPayment, remainingBalance: 0, status: 'Delivered' });
      setShowPaymentModal(false); setSelectedOrderForPayment(null); setPaymentAmount(0); setPaymentStatus('');
      setShowBillModal(true);
    }
  };

  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));
  const updateTaskStatus = (id, newStatus) => setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));

  const addTask = () => {
    if (newTaskForm.task && newTaskForm.dueDate) {
      setTasks([{ id: tasks.length + 1, task: newTaskForm.task, dueDate: newTaskForm.dueDate, priority: newTaskForm.priority, status: 'Pending' }, ...tasks]);
      setNewTaskForm({ task: '', dueDate: '', priority: 'Medium' }); setShowAddTask(false);
    }
  };

  const confirmReset = () => {
    if (resetType === 'orders') setOrders([]);
    else if (resetType === 'tasks') setTasks([]);
    setShowResetConfirm(false); setResetType('');
  };

  const addNewProduct = () => {
    const { category, name, price, isNewCategory } = newProductForm;
    if (!name || !price) return;
    const updated = { ...productPrices };
    if (isNewCategory && category) updated[category] = [{ name, price: parseInt(price) }];
    else if (!isNewCategory && category) updated[category] = [...updated[category], { name, price: parseInt(price) }];
    setProductPrices(updated);
    setNewProductForm({ category: '', name: '', price: '', isNewCategory: false });
  };

  const deleteProduct = (cat, idx) => {
    const updated = { ...productPrices };
    updated[cat].splice(idx, 1);
    if (updated[cat].length === 0) delete updated[cat];
    setProductPrices({ ...updated });
  };

  const updateProductPrice = (cat, idx, val) => {
    const updated = { ...productPrices };
    updated[cat][idx].price = parseInt(val) || 0;
    setProductPrices({ ...updated });
  };

  const generateInvoiceNumber = (id) => `INV-${String(id).padStart(5, '0')}`;
  const getBillDate = () => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const downloadOrderReceipt = (order) => {
    const items = order.items && order.items.length > 0
      ? order.items
      : [{ name: order.item, qty: 1, unitPrice: order.amount, lineTotal: order.amount }];
    const receiptHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Order Receipt - ${order.customer}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:Arial,sans-serif;color:#1f2937;font-size:13px;line-height:1.5;}
    .page{max-width:700px;margin:0 auto;padding:36px 32px;}
    .header{background:#eff6ff;border-bottom:3px solid #2563eb;padding:24px;border-radius:8px;margin-bottom:24px;text-align:center;}
    .header h1{color:#1d4ed8;font-size:26px;margin-bottom:6px;}
    .header p{color:#555;font-size:12px;margin:2px 0;}
    .receipt-label{text-align:center;margin-bottom:20px;}
    .receipt-label span{background:#dbeafe;color:#1d4ed8;font-size:13px;font-weight:bold;padding:5px 18px;border-radius:20px;letter-spacing:1px;text-transform:uppercase;}
    .meta{display:flex;justify-content:space-between;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid #e5e7eb;}
    .meta p{margin:4px 0;}
    .meta strong{color:#1d4ed8;}
    .customer{background:#f9fafb;border-left:4px solid #2563eb;padding:14px 16px;border-radius:4px;margin-bottom:20px;}
    .customer h4{color:#1d4ed8;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;}
    .customer .name{font-size:15px;font-weight:bold;color:#111;}
    table{width:100%;border-collapse:collapse;margin-bottom:20px;}
    thead{background:#eff6ff;border-bottom:2px solid #2563eb;}
    th{padding:10px 12px;text-align:left;font-size:12px;color:#1d4ed8;font-weight:700;}
    td{padding:10px 12px;border-bottom:1px solid #f0f0f0;}
    .text-right{text-align:right;}
    .text-center{text-align:center;}
    .totals{margin-left:auto;width:320px;background:#f9fafb;border-radius:6px;padding:16px;margin-bottom:24px;}
    .t-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #e5e7eb;font-size:13px;}
    .t-row.final{border-top:2px solid #2563eb;border-bottom:none;padding-top:10px;font-weight:bold;color:#1d4ed8;font-size:14px;}
    .delivery{background:#fefce8;border:1px solid #fde047;border-radius:6px;padding:12px 16px;margin-bottom:20px;font-size:13px;}
    .delivery strong{color:#854d0e;}
    .status-badge{display:inline-block;background:#fef9c3;color:#854d0e;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;}
    .footer{text-align:center;color:#9ca3af;font-size:11px;border-top:1px solid #e5e7eb;padding-top:16px;}
    @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
  </style>
</head>
<body>
<div class="page">
  <div class="header">
    <h1>${businessInfo.name}</h1>
    <p>${businessInfo.address}</p>
    <p>Mobile: ${businessInfo.mobile} &nbsp;|&nbsp; Founder: ${businessInfo.founder}</p>
  </div>
  <div class="receipt-label"><span>📋 Order Receipt</span></div>
  <div class="meta">
    <div>
      <p><strong>Order No:</strong> ORD-${String(order.id).padStart(5,'0')}</p>
      <p><strong>Order Date:</strong> ${order.orderDate}</p>
    </div>
    <div style="text-align:right;">
      <p><strong>Receipt Date:</strong> ${getBillDate()}</p>
      <p style="margin-top:4px;"><span class="status-badge">⏳ Pending</span></p>
    </div>
  </div>
  <div class="customer">
    <h4>Customer Details</h4>
    <div class="name">${order.customer}</div>
    <div style="color:#555;margin-top:2px;">Mobile: ${order.mobile}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="text-center">Qty</th>
        <th class="text-right">Unit Price</th>
        <th class="text-right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${items.map(it => `<tr>
        <td>${it.name}</td>
        <td class="text-center">${it.qty}</td>
        <td class="text-right">₹${it.unitPrice}</td>
        <td class="text-right">₹${it.lineTotal}</td>
      </tr>`).join('')}
    </tbody>
  </table>
  <div class="totals">
    <div class="t-row"><span>Total Amount</span><span>₹${order.amount}</span></div>
    <div class="t-row"><span>Advance Paid</span><span style="color:#16a34a;">₹${order.advancePayment}</span></div>
    <div class="t-row final"><span>Remaining Balance</span><span style="color:#dc2626;">₹${order.remainingBalance}</span></div>
  </div>
  <div class="delivery">
    <strong>📦 Expected Delivery Date:</strong> &nbsp;${order.expectedDeliveryDate}<br/>
    <span style="color:#555;font-size:12px;margin-top:4px;display:block;">Please bring this receipt when collecting your order.</span>
  </div>
  <div class="footer">
    <p>Thank you for your order! We'll have it ready by the expected delivery date.</p>
    <p style="margin-top:6px;font-size:10px;">Powered by MiBin Print Dashboard</p>
  </div>
</div>
</body>
</html>`;
    const blob = new Blob([receiptHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Order-Receipt-${String(order.id).padStart(5,'0')}-${order.customer.replace(/\s+/g,'_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadBill = () => {
    if (!billOrder) return;
    const items = billOrder.items && billOrder.items.length > 0
      ? billOrder.items
      : [{ name: billOrder.item, qty: 1, unitPrice: billOrder.amount, lineTotal: billOrder.amount }];
    const paidOnDelivery = billOrder.amount - billOrder.advancePayment;
    const invoiceHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Invoice ${generateInvoiceNumber(billOrder.id)}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:Arial,sans-serif;color:#1f2937;font-size:13px;line-height:1.5;}
    .page{max-width:700px;margin:0 auto;padding:36px 32px;}
    .header{background:#f0fdf4;border-bottom:3px solid #22c55e;padding:24px;border-radius:8px;margin-bottom:24px;text-align:center;}
    .header h1{color:#16a34a;font-size:26px;margin-bottom:6px;}
    .header p{color:#555;font-size:12px;margin:2px 0;}
    .meta{display:flex;justify-content:space-between;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid #e5e7eb;}
    .meta p{margin:4px 0;}
    .meta strong{color:#16a34a;}
    .bill-to{background:#f9fafb;border-left:4px solid #22c55e;padding:14px 16px;border-radius:4px;margin-bottom:20px;}
    .bill-to h4{color:#16a34a;font-size:11px;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;}
    .bill-to .name{font-size:15px;font-weight:bold;color:#111;}
    table{width:100%;border-collapse:collapse;margin-bottom:20px;}
    thead{background:#f3f4f6;border-bottom:2px solid #22c55e;}
    th{padding:10px 12px;text-align:left;font-size:12px;color:#16a34a;font-weight:700;}
    td{padding:10px 12px;border-bottom:1px solid #f0f0f0;font-size:13px;}
    .text-right{text-align:right;}
    .text-center{text-align:center;}
    .totals{margin-left:auto;width:320px;background:#f9fafb;border-radius:6px;padding:16px;margin-bottom:24px;}
    .t-row{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #e5e7eb;font-size:13px;}
    .t-row.final{border-top:2px solid #22c55e;border-bottom:none;padding-top:10px;font-weight:bold;color:#16a34a;font-size:14px;}
    .footer{text-align:center;color:#9ca3af;font-size:11px;border-top:1px solid #e5e7eb;padding-top:16px;}
    .status-badge{display:inline-block;background:#dcfce7;color:#15803d;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:bold;}
    @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
  </style>
</head>
<body>
<div class="page">
  <div class="header">
    <h1>${businessInfo.name}</h1>
    <p>${businessInfo.address}</p>
    <p>Mobile: ${businessInfo.mobile} &nbsp;|&nbsp; Founder: ${businessInfo.founder}</p>
  </div>
  <div class="meta">
    <div>
      <p><strong>Invoice No:</strong> ${generateInvoiceNumber(billOrder.id)}</p>
      <p><strong>Order Date:</strong> ${billOrder.orderDate || billOrder.date}</p>
    </div>
    <div style="text-align:right;">
      <p><strong>Bill Date:</strong> ${getBillDate()}</p>
      <p style="margin-top:4px;"><span class="status-badge">✓ Delivered</span></p>
    </div>
  </div>
  <div class="bill-to">
    <h4>Billed To</h4>
    <div class="name">${billOrder.customer}</div>
    <div style="color:#555;margin-top:2px;">Mobile: ${billOrder.mobile}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="text-center">Qty</th>
        <th class="text-right">Unit Price</th>
        <th class="text-right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${items.map(it => `<tr>
        <td>${it.name}</td>
        <td class="text-center">${it.qty}</td>
        <td class="text-right">₹${it.unitPrice}</td>
        <td class="text-right">₹${it.lineTotal}</td>
      </tr>`).join('')}
    </tbody>
  </table>
  <div class="totals">
    <div class="t-row"><span>Total Amount</span><span>₹${billOrder.amount}</span></div>
    <div class="t-row"><span>Advance Paid</span><span>₹${billOrder.advancePayment}</span></div>
    <div class="t-row"><span>Paid on Delivery</span><span>₹${paidOnDelivery}</span></div>
    <div class="t-row final"><span>Balance Due</span><span>₹0 — Fully Paid</span></div>
  </div>
  <div class="footer">
    <p>Thank you for your business! Please retain this invoice for your records.</p>
    <p style="margin-top:6px;font-size:10px;">Powered by MiBin Print Dashboard</p>
  </div>
</div>
<script>window.onload=function(){window.print();window.onafterprint=function(){window.close();};};</script>
</body>
</html>`;
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generateInvoiceNumber(billOrder.id)}-${billOrder.customer.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Revenue', value: `₹${totalRevenue}`, from: 'from-blue-500', to: 'to-blue-600', sub: 'text-blue-100', icon: <DollarSign size={40} className="opacity-30"/>, onClick: () => setShowRevenueModal(true), extra: <p className="text-blue-100 text-xs mt-1 underline">View details →</p> },
          { label: 'Total Orders', value: totalOrders, from: 'from-green-500', to: 'to-green-600', sub: 'text-green-100', icon: <Package size={40} className="opacity-30"/> },
          { label: 'Pending Orders', value: pendingOrders, from: 'from-red-500', to: 'to-red-600', sub: 'text-red-100', icon: <Clock size={40} className="opacity-30"/> },
          { label: 'Completed', value: completedOrders, from: 'from-purple-500', to: 'to-purple-600', sub: 'text-purple-100', icon: <CheckCircle size={40} className="opacity-30"/> },
          { label: 'Pending Tasks', value: pendingTasks, from: 'from-orange-500', to: 'to-orange-600', sub: 'text-orange-100', icon: <Clock size={40} className="opacity-30"/> },
        ].map((card, i) => (
          <div key={i} onClick={card.onClick} className={`bg-gradient-to-br ${card.from} ${card.to} text-white p-6 rounded-lg shadow-lg ${card.onClick ? 'cursor-pointer hover:shadow-xl hover:scale-105 transition-transform' : ''}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${card.sub} text-sm`}>{card.label}</p>
                <p className="text-3xl font-bold">{card.value}</p>
                {card.extra}
              </div>
              {card.icon}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Revenue</h3>
          <div className="space-y-3">
            {revenueByDate.length === 0 && <p className="text-sm text-gray-500">No revenue yet.</p>}
            {revenueByDate.slice(0, 5).map((r, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">{r.date}</span>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">₹{r.total}</p>
                  <p className="text-xs text-gray-500">Print: ₹{r.printing} | Service: ₹{r.services}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Task Overview</h3>
          <div className="space-y-3">
            {tasks.slice(0, 3).map(task => (
              <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{task.task}</p>
                  <p className="text-xs text-gray-500">{task.dueDate}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full font-medium ${task.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{task.priority}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => {
    const statusPriority = { Pending: 0, 'In Progress': 1, Completed: 2, Delivered: 3 };
    const filtered = orders
      .filter(o => { const q = orderSearch.trim().toLowerCase(); return !q || o.customer.toLowerCase().includes(q) || (o.mobile||'').includes(q); })
      .sort((a, b) => (statusPriority[a.status]??99) - (statusPriority[b.status]??99));
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <h2 className="text-2xl font-bold text-gray-800">Order Management</h2>
          <div className="flex gap-2 items-center flex-wrap">
            <div className="relative">
              <input type="text" value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="🔍 Search by name or mobile" className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:outline-none focus:border-blue-500"/>
              {orderSearch && <button onClick={() => setOrderSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">✕</button>}
            </div>
            <button onClick={() => { if (!showOrderForm) setFormData(f => ({ ...f, expectedDeliveryDate: f.expectedDeliveryDate || getDefaultDeliveryDate() })); setShowOrderForm(!showOrderForm); }} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={20}/> New Order</button>
            <button onClick={() => { setResetType('orders'); setShowResetConfirm(true); }} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">Reset All</button>
          </div>
        </div>

        {showOrderForm && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-blue-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Add Item to Order</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Item Type</label>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer"><input type="radio" checked={formData.product !== 'Service'} onChange={() => handleProductChange('')} className="mr-2"/><span className="text-gray-700">Printing Products</span></label>
                  <label className="flex items-center cursor-pointer"><input type="radio" checked={formData.product === 'Service'} onChange={() => handleProductChange('Service')} className="mr-2"/><span className="text-gray-700">Online Applications</span></label>
                </div>
              </div>
              {formData.product !== 'Service' ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Product</label>
                    <select value={formData.product} onChange={e => handleProductChange(e.target.value)} className="w-full p-2 border border-gray-300 rounded">
                      <option value="">-- Choose Product --</option>
                      {Object.keys(productPrices).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Select Variant</label>
                    <select value={formData.variant} onChange={e => handleVariantChange(e.target.value)} disabled={!formData.product} className="w-full p-2 border border-gray-300 rounded disabled:bg-gray-100">
                      <option value="">-- Choose Variant --</option>
                      {formData.product && productPrices[formData.product]?.map(v => <option key={v.name} value={v.name}>{v.name} - ₹{v.price}</option>)}
                    </select>
                  </div>
                </>
              ) : (
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Service Type</label>
                  <input type="text" value="Online Applications" disabled className="w-full p-2 border border-gray-300 rounded bg-gray-50 font-semibold"/>
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
                <input type="number" min="1" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)||1})} className="w-full p-2 border border-gray-300 rounded"/>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Unit Price (₹)</label>
                <input type="number" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: parseInt(e.target.value)||0})} className="w-full p-2 border border-gray-300 rounded" placeholder="Enter price"/>
              </div>
            </div>
            <button onClick={addItemToCart} disabled={!formData.variant} className="mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white px-4 py-2 rounded flex items-center gap-2 font-medium">
              <Plus size={18}/> Add Item to Order
            </button>
            {cartItems.length > 0 && (
              <div className="mt-5 border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-3 py-2 font-semibold text-sm text-gray-700">Items in this Order ({cartItems.length})</div>
                <table className="w-full text-sm">
                  <thead className="bg-gray-50"><tr><th className="p-2 text-left">Item</th><th className="p-2 text-left">Type</th><th className="p-2 text-left">Qty</th><th className="p-2 text-left">Unit Price</th><th className="p-2 text-left">Line Total</th><th className="p-2"></th></tr></thead>
                  <tbody>
                    {cartItems.map(it => (
                      <tr key={it.id} className="border-t">
                        <td className="p-2">{it.name}</td><td className="p-2">{it.type}</td><td className="p-2">{it.qty}</td><td className="p-2">₹{it.unitPrice}</td><td className="p-2 font-semibold">₹{it.lineTotal}</td>
                        <td className="p-2"><button onClick={() => removeCartItem(it.id)} className="text-red-600 hover:text-red-800"><Trash2 size={16}/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="px-3 py-2 bg-green-50 text-right font-bold text-green-700">Order Total: ₹{cartTotal}</div>
              </div>
            )}
            <h3 className="text-lg font-bold text-gray-800 mt-6 mb-4">Customer & Payment Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Customer Name</label><input type="text" placeholder="Enter customer name" value={formData.customer} onChange={e => setFormData({...formData, customer: e.target.value})} className="w-full p-2 border border-gray-300 rounded"/></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Mobile Number</label><input type="tel" placeholder="Enter mobile number" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="w-full p-2 border border-gray-300 rounded"/></div>
              <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Expected Delivery Date</label><input type="date" value={formData.expectedDeliveryDate || getDefaultDeliveryDate()} onChange={e => setFormData({...formData, expectedDeliveryDate: e.target.value})} className="w-full p-2 border-2 border-blue-400 rounded focus:outline-none focus:border-blue-600"/></div>
              <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Advance Payment (₹)</label><input type="number" min="0" value={formData.advancePayment} onChange={e => setFormData({...formData, advancePayment: parseInt(e.target.value)||0})} className="w-full p-2 border-2 border-blue-400 rounded focus:outline-none focus:border-blue-600" placeholder="Enter advance amount"/></div>
              <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Total Amount</label><input type="text" value={`₹${cartTotal}`} disabled className="w-full p-2 border border-gray-300 rounded bg-green-50 font-bold text-green-600 text-lg"/></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Advance (Summary)</label><input type="text" value={`₹${Math.min(parseInt(formData.advancePayment)||0, cartTotal)}`} disabled className="w-full p-2 border border-gray-300 rounded bg-blue-50 font-bold text-blue-600"/></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Remaining Balance</label><input type="text" value={`₹${Math.max(0, cartTotal-(parseInt(formData.advancePayment)||0))}`} disabled className="w-full p-2 border border-gray-300 rounded bg-red-50 font-bold text-red-600"/></div>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={addOrder} disabled={cartItems.length===0||!formData.customer||!formData.mobile} className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white px-4 py-2 rounded font-medium">Submit Order ({cartItems.length} item{cartItems.length!==1?'s':''})</button>
              <button onClick={cancelOrderForm} className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md overflow-x-auto">
          <style>{`@keyframes blink{0%,50%{opacity:1}51%,100%{opacity:0.3}}.alert-blink{animation:blink 0.8s infinite}`}</style>
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>{['Alert','Type','Item/Service','Customer','Total','Advance','Remaining','Payment','Status','Actions'].map(h => <th key={h} className="p-3 text-left font-semibold text-gray-700">{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan="10" className="p-6 text-center text-gray-500">No orders found{orderSearch?` matching "${orderSearch}"`:''}</td></tr>}
              {filtered.map(order => (
                <tr key={order.id} onClick={() => {setDetailsOrder(order); setShowOrderDetails(true);}} className="border-t hover:bg-blue-50 cursor-pointer">
                  <td className="p-3">{order.showAlert && calculateDeliveryAlert(order.expectedDeliveryDate, order.status) && <div className="alert-blink flex items-center gap-1"><div className="w-3 h-3 bg-red-600 rounded-full"></div><span className="text-xs font-bold text-red-600">{getDeliveryStatus(order.expectedDeliveryDate)}</span></div>}</td>
                  <td className="p-3 text-gray-700">{order.type}</td>
                  <td className="p-3 text-gray-700" title={getFullItemList(order)}>{getItemSummary(order)}</td>
                  <td className="p-3 text-gray-700">{order.customer}</td>
                  <td className="p-3 font-semibold text-gray-800">₹{order.amount}</td>
                  <td className="p-3 font-semibold text-blue-600">₹{order.advancePayment}</td>
                  <td className="p-3 font-semibold text-red-600" onClick={e => e.stopPropagation()}>
                    {order.remainingBalance > 0 ? (
                      <div className="flex gap-1 items-center"><span>₹{order.remainingBalance}</span><button onClick={() => updatePayment(order.id, 0)} className="text-xs px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 font-medium">Paid</button></div>
                    ) : <span className="text-green-600 font-bold">✅ Paid</span>}
                  </td>
                  <td className="p-3" onClick={e => e.stopPropagation()}>
                    {order.remainingBalance > 0 ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full font-medium">🔒</span>
                        <button onClick={() => {setSelectedOrderForPayment(order); setPaymentAmount(order.remainingBalance); setPaymentStatus('pending'); setShowPaymentModal(true);}} className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium">Unlock</button>
                      </div>
                    ) : <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">✅</span>}
                  </td>
                  <td className="p-3" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)} className={`px-2 py-1 rounded text-xs font-medium cursor-pointer ${order.status==='Delivered'?'bg-green-700 text-white':order.status==='Completed'?'bg-green-100 text-green-800':order.status==='In Progress'?'bg-blue-100 text-blue-800':'bg-yellow-100 text-yellow-800'}`}>
                        <option>Pending</option><option>In Progress</option><option>Completed</option><option value="Delivered">Delivered</option>
                      </select>
                      {order.status === 'Delivered' && <button onClick={() => {setBillOrder(order); setShowBillModal(true);}} className="text-xs px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium">🧾</button>}
                    </div>
                  </td>
                  <td className="p-3" onClick={e => e.stopPropagation()}><button onClick={() => deleteOrder(order.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTasks = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Task Management</h2>
        <div className="flex gap-2">
          <button onClick={() => setShowAddTask(!showAddTask)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus size={20}/> Add Task</button>
          <button onClick={() => {setResetType('tasks'); setShowResetConfirm(true);}} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">Reset All</button>
        </div>
      </div>
      {showAddTask && (
        <div className="bg-white p-6 rounded-lg shadow-md border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-sm font-semibold text-gray-700 mb-2">Task Description</label><input type="text" placeholder="Enter task description" value={newTaskForm.task} onChange={e => setNewTaskForm({...newTaskForm, task: e.target.value})} className="w-full p-2 border border-gray-300 rounded"/></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label><input type="date" value={newTaskForm.dueDate} onChange={e => setNewTaskForm({...newTaskForm, dueDate: e.target.value})} className="w-full p-2 border border-gray-300 rounded"/></div>
            <div><label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
              <select value={newTaskForm.priority} onChange={e => setNewTaskForm({...newTaskForm, priority: e.target.value})} className="w-full p-2 border border-gray-300 rounded">
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addTask} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">Add Task</button>
            <button onClick={() => setShowAddTask(false)} className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tasks.map(task => (
          <div key={task.id} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex justify-between items-start">
              <div className="flex-1"><p className="font-semibold text-gray-800">{task.task}</p><p className="text-sm text-gray-600 mt-1">Due: {task.dueDate}</p></div>
              <button onClick={() => deleteTask(task.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18}/></button>
            </div>
            <div className="mt-3 flex gap-2 items-center">
              <span className={`px-2 py-1 text-xs rounded-full font-medium ${task.priority==='High'?'bg-red-100 text-red-700':task.priority==='Medium'?'bg-yellow-100 text-yellow-700':'bg-green-100 text-green-700'}`}>{task.priority}</span>
              <select value={task.status} onChange={e => updateTaskStatus(task.id, e.target.value)} className="text-xs px-2 py-1 border border-gray-300 rounded cursor-pointer">
                <option>Pending</option><option>In Progress</option><option>Completed</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Business Information</h2>
          <button onClick={() => { setBusinessDraft(businessInfo); setEditingBusiness(!editingBusiness); }} className={`px-4 py-2 rounded font-medium text-sm text-white ${editingBusiness ? 'bg-gray-400 hover:bg-gray-500' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {editingBusiness ? 'Cancel' : '✏️ Edit'}
          </button>
        </div>
        {!editingBusiness ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[['Business Name', businessInfo.name],['Founder Name', businessInfo.founder],['Mobile Number', businessInfo.mobile],['Address', businessInfo.address]].map(([label, val]) => (
              <div key={label}><label className="block text-xs font-semibold text-gray-500 mb-1">{label}</label><p className="p-2 bg-gray-50 rounded text-gray-800 font-medium text-sm">{val}</p></div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[['Business Name','name'],['Founder Name','founder'],['Mobile Number','mobile']].map(([label, field]) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-500 mb-1">{label}</label>
                  <p className="p-2 bg-gray-100 rounded text-gray-600 font-medium text-sm border border-gray-200">{businessDraft[field]}</p>
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                <textarea rows={2} value={businessDraft.address} onChange={e => setBusinessDraft(d => ({...d, address: e.target.value}))} className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 resize-none"/>
              </div>
            </div>
            <button onClick={() => { setBusinessInfo(businessDraft); setEditingBusiness(false); }} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-medium text-sm">✅ Save Changes</button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button onClick={() => setSettingsTab('products')} className={`flex-1 py-3 font-semibold text-sm transition ${settingsTab==='products' ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>➕ Add Product</button>
          <button onClick={() => setSettingsTab('prices')} className={`flex-1 py-3 font-semibold text-sm transition ${settingsTab==='prices' ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>✏️ Edit Prices</button>
        </div>
        <div className="p-6">
          {settingsTab === 'products' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 p-5 rounded-lg">
                <h3 className="font-bold text-gray-800 mb-4">New Product / Variant</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2 mb-3 cursor-pointer">
                      <input type="checkbox" checked={newProductForm.isNewCategory} onChange={e => setNewProductForm({...newProductForm, isNewCategory: e.target.checked, category: ''})} className="w-4 h-4"/>
                      <span className="text-sm font-semibold text-gray-700">Create a new category</span>
                    </label>
                    {!newProductForm.isNewCategory ? (
                      <select value={newProductForm.category} onChange={e => setNewProductForm({...newProductForm, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded text-sm">
                        <option value="">-- Select existing category --</option>
                        {Object.keys(productPrices).map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    ) : (
                      <input type="text" placeholder="New category name (e.g. Keychain)" value={newProductForm.category} onChange={e => setNewProductForm({...newProductForm, category: e.target.value})} className="w-full p-2 border border-gray-300 rounded text-sm"/>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Product / Variant Name</label>
                    <input type="text" placeholder="e.g. White Mug" value={newProductForm.name} onChange={e => setNewProductForm({...newProductForm, name: e.target.value})} className="w-full p-2 border border-gray-300 rounded text-sm"/>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹)</label>
                    <input type="number" placeholder="e.g. 150" value={newProductForm.price} onChange={e => setNewProductForm({...newProductForm, price: e.target.value})} className="w-full p-2 border border-gray-300 rounded text-sm"/>
                  </div>
                </div>
                <button onClick={addNewProduct} className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-medium text-sm">
                  {newProductForm.isNewCategory ? '✅ Create Category & Add' : '✅ Add Product'}
                </button>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-3">All Products</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.keys(productPrices).map(cat => (
                    <div key={cat} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <h4 className="font-bold text-gray-700 mb-2 pb-1 border-b border-gray-200">{cat}</h4>
                      <div className="space-y-1">
                        {productPrices[cat]?.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                            <div><p className="text-sm text-gray-700">{item.name}</p><p className="text-xs font-bold text-green-600">₹{item.price}</p></div>
                            <button onClick={() => deleteProduct(cat, idx)} className="text-red-500 hover:text-red-700"><Trash2 size={15}/></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {settingsTab === 'prices' && (
            <div className="space-y-4">
              <p className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded p-3">💡 Edit any price directly and it updates immediately.</p>
              {Object.keys(productPrices).map(cat => (
                <div key={cat} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-bold text-gray-800 mb-3">{cat}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {productPrices[cat]?.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 p-2 bg-gray-50 rounded">
                        <p className="text-sm text-gray-700 flex-1">{item.name}</p>
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-gray-500">₹</span>
                          <input type="number" value={item.price} onChange={e => updateProductPrice(cat, idx, e.target.value)} className="w-24 p-1 border border-gray-300 rounded text-right font-bold text-green-700 text-sm focus:outline-none focus:border-blue-500"/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto"><h1 className="text-3xl font-bold">MiBin Print</h1><p className="text-blue-100 text-sm mt-1">Complete Business Management Dashboard</p></div>
      </div>
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 flex gap-1">
          {[['dashboard','Dashboard',<Home size={20}/>],['orders','Orders',<Package size={20}/>],['tasks','Tasks',<CheckCircle size={20}/>],['settings','Settings',<Settings size={20}/>]].map(([page, label, icon]) => (
            <button key={page} onClick={() => setCurrentPage(page)} className={`px-4 py-3 font-medium flex items-center gap-2 border-b-2 transition ${currentPage===page?'border-blue-600 text-blue-600':'border-transparent text-gray-700 hover:text-blue-600'}`}>{icon} {label}</button>
          ))}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {currentPage==='dashboard' && renderDashboard()}
        {currentPage==='orders' && renderOrders()}
        {currentPage==='tasks' && renderTasks()}
        {currentPage==='settings' && renderSettings()}
      </div>

      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4"><div className="text-3xl">⚠️</div><h3 className="text-xl font-bold text-gray-800">Confirm Reset</h3></div>
            <p className="text-gray-600 mb-6">Are you sure you want to delete all {resetType==='orders'?'Orders':'Tasks'}?<br/><span className="font-semibold text-red-600">This action cannot be undone.</span></p>
            <div className="flex gap-3">
              <button onClick={confirmReset} className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium">Yes, Delete All</button>
              <button onClick={() => {setShowResetConfirm(false); setResetType('');}} className="flex-1 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded font-medium">No, Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && selectedOrderForPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-2">💳 Payment Clearance</h3>
            <p className="text-sm text-gray-600 mb-4">Clear remaining amount to mark order as Delivered</p>
            <div className="space-y-4">
              <div><label className="block text-sm font-semibold text-gray-700 mb-1">Order</label><p className="p-2 bg-gray-50 rounded text-gray-800">{selectedOrderForPayment.customer} - {getItemSummary(selectedOrderForPayment)}</p></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-1">Remaining Amount Due</label><p className="text-2xl font-bold text-red-600">₹{selectedOrderForPayment.remainingBalance}</p></div>
              <div><label className="block text-sm font-semibold text-gray-700 mb-2">Payment Received</label><input type="number" value={paymentAmount} onChange={e => setPaymentAmount(parseInt(e.target.value)||0)} className="w-full p-2 border border-gray-300 rounded"/></div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Status</label>
                <div className="flex gap-2">
                  <button onClick={() => setPaymentStatus('pending')} className={`flex-1 px-3 py-2 rounded font-medium text-sm ${paymentStatus==='pending'?'bg-orange-500 text-white':'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Pending</button>
                  <button onClick={() => setPaymentStatus('successful')} className={`flex-1 px-3 py-2 rounded font-medium text-sm ${paymentStatus==='successful'?'bg-green-500 text-white':'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Successful</button>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 p-3 rounded"><p className="text-sm text-blue-800">ℹ️ Select <strong>"Successful"</strong> to clear the remaining balance and mark order as <strong>"Delivered"</strong>.</p></div>
            </div>
            <div className="mt-6 flex gap-2">
              <button onClick={clearPayment} disabled={paymentStatus!=='successful'} className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium disabled:bg-gray-400 disabled:cursor-not-allowed">✅ Clear & Mark Delivered</button>
              <button onClick={() => {setShowPaymentModal(false); setSelectedOrderForPayment(null); setPaymentAmount(0); setPaymentStatus('');}} className="flex-1 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showBillModal && billOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full shadow-2xl flex flex-col" style={{maxHeight:'90vh'}}>
            <div className="p-8 overflow-y-auto flex-1">
              <div className="text-center border-b-2 border-gray-800 pb-4 mb-4">
                {businessInfo.logo && <img src={businessInfo.logo} alt="Logo" className="w-16 h-16 object-contain mx-auto mb-2 rounded"/>}
                <h2 className="text-2xl font-bold text-gray-800">{businessInfo.name}</h2>
                <p className="text-sm text-gray-600">{businessInfo.address}</p>
                <p className="text-sm text-gray-600">Mobile: {businessInfo.mobile} | Founder: {businessInfo.founder}</p>
                {businessInfo.gst && <p className="text-sm text-gray-600">GST: {businessInfo.gst}</p>}
              </div>
              <div className="flex justify-between mb-4 text-sm">
                <div><p className="font-semibold text-gray-700">Invoice No: <span className="font-normal">{generateInvoiceNumber(billOrder.id)}</span></p><p className="font-semibold text-gray-700">Order Date: <span className="font-normal">{billOrder.orderDate||billOrder.date}</span></p></div>
                <div className="text-right"><p className="font-semibold text-gray-700">Bill Date: <span className="font-normal">{getBillDate()}</span></p><p className="font-semibold text-green-700">Status: Delivered</p></div>
              </div>
              <div className="bg-gray-50 p-3 rounded mb-4 text-sm"><p className="font-semibold text-gray-700 mb-1">Billed To</p><p className="text-gray-800">{billOrder.customer}</p><p className="text-gray-600">Mobile: {billOrder.mobile}</p></div>
              <table className="w-full text-sm mb-4 border border-gray-200">
                <thead className="bg-gray-100"><tr><th className="p-2 text-left border-b border-gray-200">Description</th><th className="p-2 text-left border-b border-gray-200">Qty</th><th className="p-2 text-left border-b border-gray-200">Unit Price</th><th className="p-2 text-right border-b border-gray-200">Amount</th></tr></thead>
                <tbody>
                  {(billOrder.items&&billOrder.items.length>0?billOrder.items:[{id:'x',name:billOrder.item,qty:1,unitPrice:billOrder.amount,lineTotal:billOrder.amount}]).map(it => (
                    <tr key={it.id}><td className="p-2 border-b border-gray-100">{it.name}</td><td className="p-2 border-b border-gray-100">{it.qty}</td><td className="p-2 border-b border-gray-100">₹{it.unitPrice}</td><td className="p-2 text-right border-b border-gray-100">₹{it.lineTotal}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between"><span className="text-gray-600">Total Amount</span><span className="font-medium text-gray-800">₹{billOrder.amount}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Advance Paid</span><span className="font-medium text-blue-600">₹{billOrder.advancePayment}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Paid on Delivery</span><span className="font-medium text-blue-600">₹{billOrder.amount-billOrder.advancePayment}</span></div>
                <div className="flex justify-between border-t border-gray-300 pt-2 mt-2"><span className="font-bold text-gray-800">Balance Due</span><span className="font-bold text-green-700">₹0 (Fully Paid)</span></div>
              </div>
              <div className="text-center text-xs text-gray-500 border-t border-gray-200 pt-3">Thank you for your business! Please retain this bill for your records.</div>
            </div>
            <div className="p-4 border-t border-gray-200 flex gap-2">
              <button onClick={handleDownloadBill} className="flex-1 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded font-medium">⬇️ Download Bill</button>
              <button onClick={() => {setShowBillModal(false); setBillOrder(null);}} className="flex-1 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded font-medium">Close</button>
            </div>
          </div>
        </div>
      )}

      {showOrderDetails && detailsOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => {setShowOrderDetails(false); setDetailsOrder(null);}}>
          <div className="bg-white rounded-lg max-w-2xl w-full shadow-2xl max-h-screen overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-5 rounded-t-lg flex justify-between items-start">
              <div><h2 className="text-xl font-bold">Order #{detailsOrder.id}</h2><p className="text-blue-100 text-sm mt-1">{detailsOrder.customer} • {detailsOrder.mobile}</p></div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${detailsOrder.status==='Delivered'?'bg-green-500':detailsOrder.status==='Completed'?'bg-green-300 text-green-900':detailsOrder.status==='In Progress'?'bg-blue-300 text-blue-900':'bg-yellow-300 text-yellow-900'}`}>{detailsOrder.status}</span>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[['Order Date', detailsOrder.orderDate||detailsOrder.date],['Expected Delivery', detailsOrder.expectedDeliveryDate||'—'],['Order Type', detailsOrder.type],['Delivery Status', detailsOrder.expectedDeliveryDate?getDeliveryStatus(detailsOrder.expectedDeliveryDate):'—']].map(([label, val]) => (
                  <div key={label}><p className="text-gray-500">{label}</p><p className="font-semibold text-gray-800">{val}</p></div>
                ))}
              </div>
              <div>
                <h3 className="font-bold text-gray-800 mb-2">Items Ordered</h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100"><tr><th className="p-2 text-left">Item</th><th className="p-2 text-left">Type</th><th className="p-2 text-left">Qty</th><th className="p-2 text-left">Unit Price</th><th className="p-2 text-right">Line Total</th></tr></thead>
                    <tbody>
                      {(detailsOrder.items&&detailsOrder.items.length>0?detailsOrder.items:[{id:'x',name:detailsOrder.item,type:detailsOrder.type,qty:1,unitPrice:detailsOrder.amount,lineTotal:detailsOrder.amount}]).map(it => (
                        <tr key={it.id} className="border-t"><td className="p-2">{it.name}</td><td className="p-2">{it.type}</td><td className="p-2">{it.qty}</td><td className="p-2">₹{it.unitPrice}</td><td className="p-2 text-right font-medium">₹{it.lineTotal}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Total Amount</span><span className="font-semibold text-gray-800">₹{detailsOrder.amount}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">Advance Paid</span><span className="font-semibold text-blue-600">₹{detailsOrder.advancePayment}</span></div>
                <div className="flex justify-between border-t border-gray-200 pt-2 mt-1"><span className="font-semibold text-gray-800">Remaining Balance</span><span className={`font-bold ${detailsOrder.remainingBalance>0?'text-red-600':'text-green-600'}`}>{detailsOrder.remainingBalance>0?`₹${detailsOrder.remainingBalance}`:'✅ Fully Paid'}</span></div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex gap-2">
              {detailsOrder.status==='Delivered' && <button onClick={() => {setBillOrder(detailsOrder); setShowBillModal(true); setShowOrderDetails(false);}} className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium">🧾 View Bill</button>}
              <button onClick={() => {setShowOrderDetails(false); setDetailsOrder(null);}} className="flex-1 px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded font-medium">Close</button>
            </div>
          </div>
        </div>
      )}

      {showRevenueModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => setShowRevenueModal(false)}>
          <div className="bg-white rounded-lg max-w-3xl w-full shadow-2xl flex flex-col" style={{maxHeight:'90vh'}} onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-lg flex justify-between items-start">
              <div><h2 className="text-2xl font-bold flex items-center gap-2"><TrendingUp size={24}/> Revenue Overview</h2><p className="text-blue-100 text-sm mt-1">Money actually received across all orders</p></div>
              <button onClick={() => setShowRevenueModal(false)} className="text-white hover:text-blue-200"><X size={24}/></button>
            </div>
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[['Total Revenue',`₹${totalRevenue}`,'blue'],['From Printing',`₹${totalPrintingRevenue}`,'indigo'],['From Services',`₹${totalServiceRevenue}`,'purple'],['Outstanding Dues',`₹${totalOutstanding}`,'red']].map(([label,val,color]) => (
                  <div key={label} className={`bg-${color}-50 border border-${color}-200 rounded-lg p-4 text-center`}>
                    <p className={`text-xs text-${color}-700 font-medium`}>{label}</p>
                    <p className={`text-2xl font-bold text-${color}-700 mt-1`}>{val}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 text-sm text-gray-600 flex-wrap">
                <span>📦 {totalOrders} total orders</span>
                <span>💰 {payingOrdersCount} with payment received</span>
                <span>✅ {fullyPaidOrdersCount} fully paid</span>
              </div>
              {revenueByDate.length > 0 ? (
                <>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3">Daily Revenue (Printing vs Service)</h3>
                    <div className="w-full h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[...revenueByDate].reverse()} margin={{top:5,right:10,left:0,bottom:5}}>
                          <CartesianGrid strokeDasharray="3 3"/>
                          <XAxis dataKey="date" tick={{fontSize:11}}/>
                          <YAxis tick={{fontSize:11}}/>
                          <Tooltip formatter={v => `₹${v}`}/>
                          <Legend/>
                          <Bar dataKey="printing" stackId="a" fill="#6366f1" name="Printing"/>
                          <Bar dataKey="services" stackId="a" fill="#a855f7" name="Services" radius={[4,4,0,0]}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  {revenueByProduct.length > 0 && (
                    <div>
                      <h3 className="font-bold text-gray-800 mb-3">🖨️ Printing Revenue by Product</h3>
                      <div className="w-full h-56 mb-4">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={revenueByProduct} margin={{top:5,right:10,left:0,bottom:5}} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3"/>
                            <XAxis type="number" tick={{fontSize:11}} tickFormatter={v=>`₹${v}`}/>
                            <YAxis type="category" dataKey="product" tick={{fontSize:11}} width={90}/>
                            <Tooltip formatter={v=>`₹${v}`}/>
                            <Bar dataKey="revenue" fill="#6366f1" name="Revenue" radius={[0,4,4,0]}/>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-3">
                        {revenueByProduct.map((prod, idx) => {
                          const pct = totalPrintingRevenue > 0 ? Math.round((prod.revenue / totalPrintingRevenue) * 100) : 0;
                          const expanded = !!expandedProducts[idx];
                          return (
                            <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                              <div className="flex items-center justify-between p-3 bg-gray-50 cursor-pointer hover:bg-indigo-50 transition" onClick={() => toggleProduct(idx)}>
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="w-3 h-3 rounded-full bg-indigo-500 flex-shrink-0"></div>
                                  <span className="font-semibold text-gray-800">{prod.product}</span>
                                  <span className="text-xs text-gray-500">({prod.qty} units)</span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <div className="text-right"><span className="font-bold text-indigo-700">₹{prod.revenue}</span><span className="text-xs text-gray-500 ml-2">{pct}%</span></div>
                                  <span className="text-gray-400 text-xs">{expanded ? '▲' : '▼'}</span>
                                </div>
                              </div>
                              <div className="px-3 pb-1"><div className="h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-indigo-500 rounded-full" style={{width:`${pct}%`}}></div></div></div>
                              {expanded && prod.variants.length > 0 && (
                                <div className="border-t border-gray-100">
                                  <table className="w-full text-sm">
                                    <thead className="bg-indigo-50"><tr><th className="p-2 text-left text-indigo-700">Variant</th><th className="p-2 text-right text-indigo-700">Qty Sold</th><th className="p-2 text-right text-indigo-700">Revenue</th></tr></thead>
                                    <tbody>{prod.variants.map((v, vi) => <tr key={vi} className="border-t border-gray-100 hover:bg-gray-50"><td className="p-2 text-gray-700">{v.name}</td><td className="p-2 text-right text-gray-600">{v.qty}</td><td className="p-2 text-right font-semibold text-indigo-600">₹{v.revenue}</td></tr>)}</tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-gray-800 mb-3">Revenue by Date</h3>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-100"><tr><th className="p-2 text-left">Date</th><th className="p-2 text-right">Printing</th><th className="p-2 text-right">Services</th><th className="p-2 text-right">Total</th></tr></thead>
                        <tbody>{revenueByDate.map((r,idx) => <tr key={idx} className="border-t"><td className="p-2">{r.date}</td><td className="p-2 text-right text-indigo-600">₹{r.printing}</td><td className="p-2 text-right text-purple-600">₹{r.services}</td><td className="p-2 text-right font-semibold text-gray-800">₹{r.total}</td></tr>)}</tbody>
                        <tfoot><tr className="border-t-2 border-gray-300 bg-gray-50"><td className="p-2 font-bold">Total</td><td className="p-2 text-right font-bold text-indigo-700">₹{totalPrintingRevenue}</td><td className="p-2 text-right font-bold text-purple-700">₹{totalServiceRevenue}</td><td className="p-2 text-right font-bold text-blue-700">₹{totalRevenue}</td></tr></tfoot>
                      </table>
                    </div>
                  </div>
                </>
              ) : <p className="text-sm text-gray-500 text-center py-8">No revenue yet.</p>}
            </div>
            <div className="p-4 border-t border-gray-200">
              <button onClick={() => setShowRevenueModal(false)} className="w-full px-4 py-2 bg-gray-400 hover:bg-gray-500 text-white rounded font-medium">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}