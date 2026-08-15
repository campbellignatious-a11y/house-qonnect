const Apartment = require('../models/Apartment');
const User = require('../models/User');
// @desc    Create a new apartment listing
// @route   POST /api/apartments
// @access  Private/Landlord
exports.createApartment = async (req, res) => {
  const { name, type, price, description, area } = req.body;

  try {
    const apartment = new Apartment({
      name,
      type,
      price,
      description,
      area,
      landlord: req.user._id,
    });

    // Check for uploaded files and add their paths to the apartment
    if (req.files) {
      apartment.images = req.files.map(file => '/' + file.path.replace(/\\/g, '/')); // Standardize path format
    }

    const createdApartment = await apartment.save();
    res.status(201).json(createdApartment);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all apartments with filtering
// @route   GET /api/apartments
// @access  Public
exports.getApartments = async (req, res) => {
  const { area, type, maxPrice, searchTerm } = req.query;
  const filter = {};

  if (area) {
    filter.area = area;
  }
  if (type) {
    filter.type = type;
  }
  if (maxPrice) {
    // Ensure the price is less than or equal to the maxPrice
    filter.price = { $lte: maxPrice };
  }

  // If a search term is provided, create a regex to search name and description
  if (searchTerm) {
    const regex = new RegExp(searchTerm, 'i'); // 'i' for case-insensitive
    filter.$or = [
      { name: regex },
      { description: regex }
    ];
  }

  try {
    const apartments = await Apartment.find(filter).populate('landlord', 'name email');
    res.json(apartments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get a single apartment by ID
// @route   GET /api/apartments/:id
// @access  Public
exports.getApartmentById = async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id).populate('landlord', 'name email');
        if (!apartment) return res.status(404).json({ message: 'Apartment not found' });
        res.json(apartment);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update an apartment listing
// @route   PUT /api/apartments/:id
// @access  Private/Landlord
exports.updateApartment = async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id);
        if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

        // Check if the user is the landlord
        if (apartment.landlord.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        const { name, type, price, description, area } = req.body;
        apartment.name = name || apartment.name;
        apartment.type = type || apartment.type;
        apartment.price = price || apartment.price;
        apartment.description = description || apartment.description;
        apartment.area = area || apartment.area;

        const updatedApartment = await apartment.save();
        res.json(updatedApartment);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete an apartment listing
// @route   DELETE /api/apartments/:id
// @access  Private/Landlord
exports.deleteApartment = async (req, res) => {
    try {
        const apartment = await Apartment.findById(req.params.id);
        if (!apartment) return res.status(404).json({ message: 'Apartment not found' });

        // Check if the user is the landlord
        if (apartment.landlord.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await apartment.deleteOne(); // Use deleteOne() instead of remove()
        res.json({ message: 'Apartment removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// Add this new function to controllers/apartmentController.js

// @desc    Get apartments listed by the logged-in user
// @route   GET /api/apartments/my-apartments
// @access  Private/Landlord
exports.getMyApartments = async (req, res) => {
  try {
    // req.user._id is available from our 'protect' middleware
    const apartments = await Apartment.find({ landlord: req.user._id });
    res.json(apartments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// Add this function to controllers/apartmentController.js

// @desc    Get users who have bookmarked a specific apartment
// @route   GET /api/apartments/:id/bookmarks
// @access  Private/Landlord
exports.getApartmentBookmarks = async (req, res) => {
  try {
    const apartment = await Apartment.findById(req.params.id);

    if (!apartment) {
      return res.status(404).json({ message: 'Apartment not found' });
    }

    // Security check: Ensure the request is from the apartment's owner
    if (apartment.landlord.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    // Find all users who have this apartment's ID in their bookmarks array
    const users = await User.find({ bookmarkedApartments: req.params.id }).select('name');

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};