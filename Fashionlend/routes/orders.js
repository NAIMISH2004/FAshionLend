const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendOrderNotification, sendSMSNotification } = require('../services/emailService');

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { items, rentalDates, shippingAddress, paymentMethod, notes } = req.body;
    const userId = req.user._id;

    // Get product details and group by owner
    const productIds = items.map(item => item.product);
    const products = await Product.find({ _id: { $in: productIds } }).populate('owner', 'firstName lastName email phoneNumber');
    
    // Check if all products have owners
    const productsWithoutOwners = products.filter(product => !product.owner);
    if (productsWithoutOwners.length > 0) {
      console.error('Products without owners found:', productsWithoutOwners.map(p => p._id));
      return res.status(400).json({
        message: 'Some products do not have owners assigned. Please contact support.'
      });
    }

    // Group items by owner
    const ownerGroups = {};
    products.forEach(product => {
      if (product.owner) {
        const ownerId = product.owner._id.toString();
        if (!ownerGroups[ownerId]) {
          ownerGroups[ownerId] = {
            owner: product.owner,
            products: []
          };
        }
        
        const orderItem = items.find(item => item.product === product._id.toString());
        if (orderItem) {
          ownerGroups[ownerId].products.push({
            productId: product._id,
            productName: product.name,
            quantity: orderItem.quantity
          });
        }
      }
    });

    // Create owner notifications array
    const ownerNotifications = Object.values(ownerGroups).map(group => ({
      owner: group.owner._id,
      notified: false,
      products: group.products
    }));

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const shippingCost = 0; // Free shipping
    const tax = subtotal * 0.18; // 18% GST
    const totalAmount = subtotal + shippingCost + tax;
    const advancePayment = paymentMethod === 'cod' ? totalAmount * 0.3 : 0; // 30% advance for COD
    const remainingPayment = totalAmount - advancePayment;

    // Determine payment status based on payment method
    let paymentStatus = 'pending';
    if (paymentMethod === 'online' || paymentMethod === 'card') {
      paymentStatus = 'paid'; // Payment is processed immediately for online/card
    } else if (paymentMethod === 'cod') {
      paymentStatus = 'pending'; // Payment due on delivery
    }

    // Create order
    const order = new Order({
      user: userId,
      items,
      rentalDates,
      shippingAddress,
      paymentMethod,
      paymentStatus, // Add payment status
      subtotal,
      shippingCost,
      tax,
      totalAmount,
      advancePayment,
      remainingPayment,
      notes,
      ownerNotifications,
      trackingHistory: [{
        status: 'pending',
        description: 'Order placed successfully',
        updatedAt: new Date()
      }]
    });

    await order.save();

    // Send notifications to owners (you can implement email/SMS here)
    try {
      await notifyProductOwners(order, ownerGroups);
    } catch (notificationError) {
      console.error('Notification error (non-blocking):', notificationError);
      // Don't fail the order creation if notifications fail
    }

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to notify product owners
async function notifyProductOwners(order, ownerGroups) {
  try {
    for (const [ownerId, group] of Object.entries(ownerGroups)) {
      const owner = group.owner;
      const products = group.products;

      console.log(`\n=== ORDER NOTIFICATION FOR OWNER ===`);
      console.log(`Owner: ${owner.firstName} ${owner.lastName}`);
      console.log(`Email: ${owner.email}`);
      console.log(`Phone: ${owner.phoneNumber}`);
      console.log(`Order ID: ${order._id}`);
      console.log(`Products: ${products.map(p => `${p.productName} (Qty: ${p.quantity})`).join(', ')}`);
      console.log(`Total Amount: ₹${order.totalAmount}`);

      // Send email notification if configured
      if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
        try {
          await sendOrderNotification(owner, order, products);
          console.log(`Email notification sent to ${owner.email}`);
        } catch (emailError) {
          console.error('Email notification failed:', emailError);
        }
      }

      // Send SMS notification if enabled
      if (owner.phoneNumber && process.env.SMS_ENABLED === 'true') {
        try {
          const message = `New order #${order._id.toString().slice(-6)} received for your products. Total: ₹${order.totalAmount}`;
          await sendSMSNotification(owner.phoneNumber, message);
          console.log(`SMS notification sent to ${owner.phoneNumber}`);
        } catch (smsError) {
          console.error('SMS notification failed:', smsError);
        }
      }

      // Update notification status in database
      await Order.updateOne(
        { _id: order._id, 'ownerNotifications.owner': owner._id },
        {
          'ownerNotifications.$.notified': true,
          'ownerNotifications.$.notifiedAt': new Date()
        }
      );
    }
  } catch (error) {
    console.error('Error notifying owners:', error);
  }
}

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, search, dateRange, page = 1, limit = 10 } = req.query;

    const filter = { user: userId };
    if (status) filter.orderStatus = status;
    if (search) {
      filter.$or = [
        { _id: { $regex: search, $options: 'i' } },
        { 'items.productName': { $regex: search, $options: 'i' } }
      ];
    }
    if (dateRange) {
      const [startDate, endDate] = dateRange.split('to');
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(filter)
      .populate('items.product', 'name images rentalPrice')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalOrders: total
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/owner
// @desc    Get orders for product owners
// @access  Private (Owner only)
router.get('/owner', auth, async (req, res) => {
  try {
    // Check if user is an owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const { page = 1, limit = 10, status, search, dateRange } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {
      'ownerNotifications.owner': req.user._id
    };
    
    if (status) filter.orderStatus = status;
    
    if (search) {
      filter.$or = [
        { _id: { $regex: search, $options: 'i' } },
        { 'user.firstName': { $regex: search, $options: 'i' } },
        { 'user.lastName': { $regex: search, $options: 'i' } },
        { 'user.email': { $regex: search, $options: 'i' } },
        { 'shippingAddress.phone': { $regex: search, $options: 'i' } }
      ];
    }
    
    if (dateRange) {
      const [startDate, endDate] = dateRange.split('to');
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const orders = await Order.find(filter)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images rentalPrice')
      .populate('ownerNotifications.owner', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalOrders: total
      }
    });
  } catch (error) {
    console.error('Get owner orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/owner/stats
// @desc    Get owner dashboard statistics
// @access  Private (Owner only)
router.get('/owner/stats', auth, async (req, res) => {
  try {
    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const ownerId = req.user._id;

    // Get orders that contain products owned by this user
    const orders = await Order.find({
      'ownerNotifications.owner': ownerId
    }).populate('user', 'firstName lastName email');

    // Calculate statistics
    const totalProducts = await Product.countDocuments({ owner: ownerId });
    const pendingOrders = orders.filter(order => order.orderStatus === 'pending').length;
    const totalRevenue = orders
      .filter(order => order.paymentStatus === 'paid')
      .reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Get unique customers
    const uniqueCustomers = new Set(orders.map(order => order.user._id.toString()));
    const totalCustomers = uniqueCustomers.size;

    res.json({
      totalProducts,
      pendingOrders,
      totalRevenue,
      totalCustomers
    });
  } catch (error) {
    console.error('Get owner stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/stats/summary
// @desc    Get order statistics summary for customers
// @access  Private
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user's orders
    const orders = await Order.find({ user: userId });

    // Calculate statistics
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(order => order.orderStatus === 'pending').length;
    const deliveredOrders = orders.filter(order => order.orderStatus === 'delivered').length;
    const totalSpent = orders
      .filter(order => order.paymentStatus === 'paid')
      .reduce((sum, order) => sum + order.totalAmount, 0);

    res.json({
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalSpent
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/track
// @desc    Track order by order ID and phone number (public)
// @access  Public
router.get('/track', async (req, res) => {
  try {
    const { orderId: rawOrderId, phoneNumber } = req.query;

    if (!rawOrderId || !phoneNumber) {
      return res.status(400).json({ 
        message: 'Order ID and phone number are required' 
      });
    }

    // Clean the order ID by removing hash symbol and trimming
    const orderId = rawOrderId.trim().replace('#', '');

    let order;
    
    // Check if it's a full 24-character ObjectId
    if (orderId.match(/^[0-9a-fA-F]{24}$/)) {
      // Find order by full ObjectId and phone number
      order = await Order.findOne({
        _id: orderId,
        'shippingAddress.phone': phoneNumber
      })
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images rentalPrice description')
      .populate('ownerNotifications.owner', 'firstName lastName email');
    } else {
      // Handle shortened order ID (6 characters)
      if (orderId.length !== 6) {
        return res.status(400).json({ 
          message: 'Invalid Order ID format. Please enter either a 24-character Order ID or a 6-character shortened Order ID.' 
        });
      }
      
      // Find order by shortened ID (last 6 characters) and phone number
      // Use a simpler approach: find all orders and filter in JavaScript
      const allOrders = await Order.find({
        'shippingAddress.phone': phoneNumber
      })
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name images rentalPrice description')
      .populate('ownerNotifications.owner', 'firstName lastName email');
      
      // Filter by the last 6 characters of the ObjectId
      order = allOrders.find(o => o._id.toString().slice(-6).toLowerCase() === orderId.toLowerCase());
    }

    if (!order) {
      return res.status(404).json({ 
        message: 'Order not found. Please check your Order ID and phone number.' 
      });
    }

    res.json(order);
  } catch (error) {
    console.error('Track order error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ 
        message: 'Invalid Order ID format. Please enter either a 24-character Order ID or a 6-character shortened Order ID.' 
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const orderId = req.params.id;

    // Validate ObjectId format
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        message: 'Invalid Order ID format. Please enter a valid 24-character Order ID.' 
      });
    }

    // Check if user is owner/admin or the order belongs to the user
    let order;
    if (req.user.role === 'owner' || req.user.isAdmin) {
      // For owners/admins, check if they own products in this order
      order = await Order.findById(orderId)
        .populate('items.product', 'name images rentalPrice description')
        .populate('user', 'firstName lastName email')
        .populate('ownerNotifications.owner', 'firstName lastName email');
      
      if (order) {
        const hasOwnership = order.ownerNotifications.some(
          notification => notification.owner.toString() === userId.toString()
        );
        
        if (!hasOwnership && !req.user.isAdmin) {
          return res.status(403).json({ message: 'Access denied. You can only view orders for your own products.' });
        }
      }
    } else {
      // For regular users, check if the order belongs to them
      order = await Order.findOne({ _id: orderId, user: userId })
        .populate('items.product', 'name images rentalPrice description');
    }

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ 
        message: 'Invalid Order ID format. Please enter a valid 24-character Order ID.' 
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const orderId = req.params.id;
    const { orderStatus, paymentStatus } = req.body;

    const order = await Order.findOne({ _id: orderId, user: userId });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();

    res.json({
      message: 'Order status updated',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/owner-update
// @desc    Owner updates order status, payment status, tracking number, and notes
// @access  Private (Owner only)
router.put('/:id/owner-update', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus, trackingNumber, notes } = req.body;
    const ownerId = req.user._id;

    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if this order contains products owned by the user
    const ownerNotification = order.ownerNotifications.find(
      notification => notification.owner.toString() === ownerId.toString()
    );

    if (!ownerNotification) {
      return res.status(403).json({ message: 'You can only update orders for your own products.' });
    }

    // Update order fields
    if (orderStatus) {
      order.orderStatus = orderStatus;
      
      // Add to tracking history
      order.trackingHistory.push({
        status: orderStatus,
        description: notes || `Order status updated to ${orderStatus}`,
        updatedBy: ownerId,
        updatedAt: new Date()
      });
    }
    
    // Update payment status (for COD orders)
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      
      // Add payment status update to tracking history
      order.trackingHistory.push({
        status: orderStatus || order.orderStatus,
        description: `Payment status updated to ${paymentStatus}`,
        updatedBy: ownerId,
        updatedAt: new Date()
      });
    }
    
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }
    if (notes) {
      order.notes = order.notes ? `${order.notes}\n${notes}` : notes;
    }

    // Update the updatedAt timestamp
    order.updatedAt = new Date();

    await order.save();

    // Send notification to customer (you can implement email/SMS here)
    try {
      console.log(`Order ${id} updated by owner ${ownerId}: Status=${orderStatus}, Payment=${paymentStatus}, Tracking=${trackingNumber}`);
    } catch (notificationError) {
      console.error('Notification error (non-blocking):', notificationError);
    }

    res.json({
      message: 'Order updated successfully',
      order
    });
  } catch (error) {
    console.error('Owner update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/owner-action
// @desc    Owner accepts or rejects an order
// @access  Private (Owner only)
router.put('/:id/owner-action', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'
    const ownerId = req.user._id;

    // Check if user is owner
    if (req.user.role !== 'owner' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Owner only.' });
    }

    // Validate action
    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Must be "accept" or "reject".' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if this order contains products owned by the user
    const ownerNotification = order.ownerNotifications.find(
      notification => notification.owner.toString() === ownerId.toString()
    );

    if (!ownerNotification) {
      return res.status(403).json({ message: 'You can only manage orders for your own products.' });
    }

    // Update order status based on action
    if (action === 'accept') {
      order.orderStatus = 'confirmed';
      // Mark notification as sent
      ownerNotification.notified = true;
      ownerNotification.notifiedAt = new Date();
    } else if (action === 'reject') {
      order.orderStatus = 'cancelled';
      order.notes = order.notes ? `${order.notes}\nOrder rejected by owner.` : 'Order rejected by owner.';
    }

    await order.save();

    // Send notification to customer (you can implement email/SMS here)
    try {
      if (action === 'accept') {
        // Send acceptance notification
        console.log(`Order ${id} accepted by owner ${ownerId}`);
      } else {
        // Send rejection notification
        console.log(`Order ${id} rejected by owner ${ownerId}`);
      }
    } catch (notificationError) {
      console.error('Notification error (non-blocking):', notificationError);
    }

    res.json({
      message: `Order ${action}ed successfully`,
      order
    });
  } catch (error) {
    console.error('Owner action error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id/invoice
// @desc    Generate and download invoice PDF
// @access  Private
router.get('/:id/invoice', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const orderId = req.params.id;

    // Validate ObjectId format
    if (!orderId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        message: 'Invalid Order ID format. Please enter a valid 24-character Order ID.' 
      });
    }

    // Check if user is owner/admin or the order belongs to the user
    let order;
    if (req.user.role === 'owner' || req.user.isAdmin) {
      // For owners/admins, check if they own products in this order
      order = await Order.findById(orderId)
        .populate('items.product', 'name images rentalPrice description')
        .populate('user', 'firstName lastName email')
        .populate('ownerNotifications.owner', 'firstName lastName email');
      
      if (order) {
        const hasOwnership = order.ownerNotifications.some(
          notification => notification.owner.toString() === userId.toString()
        );
        
        if (!hasOwnership && !req.user.isAdmin) {
          return res.status(403).json({ message: 'Access denied. You can only view orders for your own products.' });
        }
      }
    } else {
      // For regular users, check if the order belongs to them
      order = await Order.findOne({ _id: orderId, user: userId })
        .populate('items.product', 'name images rentalPrice description')
        .populate('user', 'firstName lastName email phoneNumber');
    }

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    console.log('Order data for PDF generation:', {
      orderId: order._id,
      userId: order.user,
      totalAmount: order.totalAmount,
      createdAt: order.createdAt,
      userData: order.user,
      userPopulated: !!order.user?.firstName
    });

    // Generate PDF invoice
    try {
      console.log('Starting PDF generation...');
      
      // Import PDFKit
      const PDFDocument = require('pdfkit');
      console.log('PDFKit loaded successfully');
      
      const doc = new PDFDocument();
      console.log('PDF document created');

      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${order._id.toString().slice(-6)}.pdf"`);

      // Pipe the PDF document to the response
      doc.pipe(res);

      // Create a comprehensive invoice with tabular format (compact)
      doc.fontSize(20).text('Fashion Lend Invoice', { align: 'center' });
      doc.moveDown(0.3);
      
      // Header section with lines
      doc.fontSize(10);
      doc.text(`Order #: ${order._id.toString().slice(-6)}`, { align: 'left' });
      doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, { align: 'left' });
      doc.moveDown(0.3);
      
      // Draw separator line
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);
      
      // Customer Information section
      doc.fontSize(14).text('Customer Information', { align: 'left' });
      doc.moveDown(0.2);
      
      // Customer info table
      const customerData = [
        ['Name:', `${order.user?.firstName || 'N/A'} ${order.user?.lastName || 'N/A'}`],
        ['Email:', order.user?.email || 'N/A'],
        ['Phone:', order.user?.phoneNumber || 'N/A']
      ];
      
      customerData.forEach(([label, value]) => {
        doc.fontSize(10);
        doc.text(label, 50, doc.y, { width: 100 });
        doc.text(value, 150, doc.y, { width: 300 });
        doc.moveDown(0.2);
      });
      
      doc.moveDown(0.3);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);
      
      // Shipping Address section
      doc.fontSize(14).text('Shipping Address', { align: 'left' });
      doc.moveDown(0.2);
      
      const addressData = [
        ['Street:', order.shippingAddress.street],
        ['City/State/ZIP:', `${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`],
        ['Country:', order.shippingAddress.country]
      ];
      
      addressData.forEach(([label, value]) => {
        doc.fontSize(10);
        doc.text(label, 50, doc.y, { width: 100 });
        doc.text(value, 150, doc.y, { width: 300 });
        doc.moveDown(0.2);
      });
      
      doc.moveDown(0.3);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);
      
      // Order Items section with table
      doc.fontSize(14).text('Order Items', { align: 'left' });
      doc.moveDown(0.2);
      
      // Table header
      doc.fontSize(10);
      doc.font('Helvetica-Bold');
      doc.text('Product', 50, doc.y, { width: 200 });
      doc.text('Size', 250, doc.y, { width: 80 });
      doc.text('Qty', 330, doc.y, { width: 50 });
      doc.text('Duration', 380, doc.y, { width: 80 });
      doc.text('Price', 460, doc.y, { width: 80 });
      doc.moveDown(0.2);
      
      // Draw table header line
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.2);
      
      // Table rows
      doc.font('Helvetica');
      order.items.forEach((item, index) => {
        const startY = doc.y;
        
        doc.text(item.product?.name || 'Product', 50, doc.y, { width: 200 });
        doc.text(item.size, 250, startY, { width: 80 });
        doc.text(item.quantity.toString(), 330, startY, { width: 50 });
        doc.text(`${item.rentalDuration} days`, 380, startY, { width: 80 });
        doc.text(`₹${item.totalPrice}`, 460, startY, { width: 80 });
        
        doc.moveDown(0.2);
        
        // Draw row separator
        if (index < order.items.length - 1) {
          doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
          doc.moveDown(0.2);
        }
      });
      
      // Draw table bottom line
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);
      
      // Payment Summary section
      doc.fontSize(14).text('Payment Summary', { align: 'left' });
      doc.moveDown(0.2);
      
      // Payment summary table
      const paymentData = [
        ['Subtotal:', `₹${order.subtotal}`],
        ['Shipping:', 'Free'],
        ['Tax (18% GST):', `₹${order.tax}`]
      ];
      
      if (order.advancePayment > 0) {
        paymentData.push(['Advance Payment:', `₹${order.advancePayment}`]);
        paymentData.push(['Remaining Payment:', `₹${order.remainingPayment}`]);
      }
      
      paymentData.forEach(([label, value]) => {
        doc.fontSize(10);
        doc.text(label, 350, doc.y, { width: 150 });
        doc.text(value, 500, doc.y, { width: 100 });
        doc.moveDown(0.2);
      });
      
      // Total amount with emphasis
      doc.moveDown(0.3);
      doc.moveTo(350, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.2);
      
      doc.fontSize(14);
      doc.font('Helvetica-Bold');
      doc.text('Total Amount:', 350, doc.y, { width: 150 });
      doc.text(`₹${order.totalAmount}`, 500, doc.y, { width: 100 });
      
      // Reset font
      doc.font('Helvetica');

      console.log('PDF content added');

      // Finalize the PDF
      doc.end();
      console.log('PDF sent successfully');
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError);
      console.error('Error stack:', pdfError.stack);
      
      // Fallback: Generate a simple HTML invoice
      try {
        console.log('Attempting HTML fallback...');
        
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Invoice - Order ${order._id.toString().slice(-6)}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
              .section { margin-bottom: 20px; }
              .section h3 { color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
              .item { margin-bottom: 10px; padding: 5px; background-color: #f9f9f9; }
              .total { font-weight: bold; font-size: 18px; margin-top: 20px; padding-top: 10px; border-top: 2px solid #333; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Fashion Lend Invoice</h1>
              <p>Order #: ${order._id.toString().slice(-6)}</p>
              <p>Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
            </div>
            
            <div class="section">
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${order.user?.firstName || 'N/A'} ${order.user?.lastName || 'N/A'}</p>
              <p><strong>Email:</strong> ${order.user?.email || 'N/A'}</p>
              <p><strong>Phone:</strong> ${order.user?.phoneNumber || 'N/A'}</p>
            </div>
            
            <div class="section">
              <h3>Shipping Address</h3>
              <p>${order.shippingAddress.street}</p>
              <p>${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</p>
              <p>${order.shippingAddress.country}</p>
            </div>
            
            <div class="section">
              <h3>Order Items</h3>
              ${order.items.map(item => `
                <div class="item">
                  <p><strong>${item.product?.name || 'Product'}</strong></p>
                  <p>Size: ${item.size} | Quantity: ${item.quantity} | Duration: ${item.rentalDuration} days</p>
                  <p><strong>Price:</strong> ₹${item.totalPrice}</p>
                </div>
              `).join('')}
            </div>
            
            <div class="section">
              <h3>Payment Summary</h3>
              <p><strong>Subtotal:</strong> ₹${order.subtotal}</p>
              <p><strong>Shipping:</strong> Free</p>
              <p><strong>Tax (18% GST):</strong> ₹${order.tax}</p>
              ${order.advancePayment > 0 ? `<p><strong>Advance Payment:</strong> ₹${order.advancePayment}</p>` : ''}
              ${order.advancePayment > 0 ? `<p><strong>Remaining Payment:</strong> ₹${order.remainingPayment}</p>` : ''}
              <div class="total">
                <p><strong>Total Amount: ₹${order.totalAmount}</strong></p>
              </div>
            </div>
          </body>
          </html>
        `;
        
        res.setHeader('Content-Type', 'text/html');
        res.setHeader('Content-Disposition', `attachment; filename="invoice-${order._id.toString().slice(-6)}.html"`);
        res.send(htmlContent);
        console.log('HTML fallback sent successfully');
      } catch (htmlError) {
        console.error('HTML fallback also failed:', htmlError);
        res.status(500).json({ message: 'Failed to generate invoice', error: 'Both PDF and HTML generation failed' });
      }
    }

  } catch (error) {
    console.error('Generate invoice error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ 
        message: 'Invalid Order ID format. Please enter a valid 24-character Order ID.' 
      });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 