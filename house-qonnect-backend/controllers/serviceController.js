const Service = require('../models/Service');
const User = require('../models/User');

// @desc    Create a new service
// @route   POST /api/services
// @access  Private/Service-Provider
exports.createService = async (req, res) => {
    const { serviceType, description, phone } = req.body;
    try {
        const existingService = await Service.findOne({ provider: req.user._id });
        if (existingService) {
            return res.status(400).json({ message: 'You have already listed a service. Please edit your existing one.' });
        }
        const service = new Service({
            serviceType,
            description,
            phone,
            provider: req.user._id,
        });
        const createdService = await service.save();
        res.status(201).json(createdService);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all services with filtering
// @route   GET /api/services
// @access  Public
exports.getServices = async (req, res) => {
    const { serviceType, searchTerm } = req.query;
    const filter = {};

    if (serviceType) {
        filter.serviceType = serviceType;
    }

    if (searchTerm) {
        const regex = new RegExp(searchTerm, 'i'); // 'i' for case-insensitive
        filter.$or = [
            { serviceType: regex },
            { description: regex }
        ];
    }

    try {
        const services = await Service.find(filter).populate('provider', 'name email');
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get a single service by ID
// @route   GET /api/services/:id
// @access  Public
exports.getServiceById = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id).populate('provider', 'name email');
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }
        res.json(service);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get service listed by the logged-in user
// @route   GET /api/services/my-service
// @access  Private/Service-Provider
exports.getMyService = async (req, res) => {
    try {
        const service = await Service.findOne({ provider: req.user._id });
        if (!service) {
            return res.json(null);
        }
        res.json(service);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a service listing
// @route   PUT /api/services/:id
// @access  Private/Service-Provider
exports.updateService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }
        if (service.provider.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }
        const { serviceType, description, phone } = req.body;
        service.serviceType = serviceType || service.serviceType;
        service.description = description || service.description;
        service.phone = phone || service.phone;
        const updatedService = await service.save();
        res.json(updatedService);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete a service listing
// @route   DELETE /api/services/:id
// @access  Private/Service-Provider
exports.deleteService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }
        if (service.provider.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }
        await service.deleteOne();
        res.json({ message: 'Service removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};