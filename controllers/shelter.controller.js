const Shelter = require('../models/Shelter');
const logger = require('../utils/logger');

// Helper function: Calculate distance without Google API
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return R * c; // Distance in km
}

// @desc    Get nearest shelters
// @route   GET /api/shelters/nearest
// @access  Public
exports.getNearestShelters = async (req, res) => {
  try {
    const { latitude, longitude, radius = 10, limit = 10 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const userLat = parseFloat(latitude);
    const userLng = parseFloat(longitude);
    const maxDistance = parseFloat(radius);
    const limitNum = parseInt(limit);

    // Get all shelters
    const allShelters = await Shelter.find({ 
      status: { $in: ['Open', 'Full'] } 
    });

    // Calculate distances and filter
    const sheltersWithDistance = allShelters.map(shelter => {
      const shelterLat = shelter.location.coordinates[1];
      const shelterLng = shelter.location.coordinates[0];
      
      const distance = calculateDistance(userLat, userLng, shelterLat, shelterLng);
      
      return {
        ...shelter.toJSON(),
        distance: Math.round(distance * 1000),
        distanceKm: Math.round(distance * 100) / 100,
        availableCapacity: shelter.capacity.total - shelter.capacity.current,
        occupancyRate: Math.round((shelter.capacity.current / shelter.capacity.total) * 100)
      };
    }).filter(shelter => shelter.distanceKm <= maxDistance)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limitNum);

    res.json({
      success: true,
      count: sheltersWithDistance.length,
      data: sheltersWithDistance,
      searchParams: {
        center: { latitude: userLat, longitude: userLng },
        radius: maxDistance * 1000,
        radiusKm: maxDistance
      }
    });

  } catch (error) {
    logger.error('Get nearest shelters error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get shelters by city
// @route   GET /api/shelters/city/:city
// @access  Public
exports.getSheltersByCity = async (req, res) => {
  try {
    const { city } = req.params;
    const { limit = 20 } = req.query;

    const shelters = await Shelter.find({ 
      'address.city': new RegExp(city, 'i') 
    })
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: shelters.length,
      data: shelters
    });

  } catch (error) {
    logger.error('Get shelters by city error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single shelter
// @route   GET /api/shelters/:id
// @access  Public
exports.getShelter = async (req, res) => {
  try {
    const shelter = await Shelter.findById(req.params.id);

    if (!shelter) {
      return res.status(404).json({
        success: false,
        message: 'Shelter not found'
      });
    }

    res.json({
      success: true,
      data: shelter
    });

  } catch (error) {
    logger.error('Get shelter error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create new shelter (Admin only)
// @route   POST /api/shelters
// @access  Private/Admin
exports.createShelter = async (req, res) => {
  try {
    const {
      name, address, contact, facilities, capacity,
      operatingHours, description, status, coordinates
    } = req.body;

    const location = coordinates ? {
      type: 'Point',
      coordinates: [coordinates.longitude, coordinates.latitude]
    } : {
      type: 'Point',
      coordinates: [72.8777, 19.0760]
    };

    const shelter = await Shelter.create({
      name,
      address,
      location,
      contact,
      facilities,
      capacity,
      operatingHours,
      description,
      status: status || 'Open',
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Shelter created successfully',
      data: shelter
    });

  } catch (error) {
    logger.error('Create shelter error:', error.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: error.message 
    });
  }
};

// @desc    Update shelter (Admin only)
// @route   PUT /api/shelters/:id
// @access  Private/Admin
exports.updateShelter = async (req, res) => {
  try {
    let shelter = await Shelter.findById(req.params.id);

    if (!shelter) {
      return res.status(404).json({
        success: false,
        message: 'Shelter not found'
      });
    }

    shelter = await Shelter.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Shelter updated successfully',
      data: shelter
    });

  } catch (error) {
    logger.error('Update shelter error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete shelter (Admin only)
// @route   DELETE /api/shelters/:id
// @access  Private/Admin
exports.deleteShelter = async (req, res) => {
  try {
    const shelter = await Shelter.findById(req.params.id);

    if (!shelter) {
      return res.status(404).json({
        success: false,
        message: 'Shelter not found'
      });
    }

    await shelter.deleteOne();

    res.json({
      success: true,
      message: 'Shelter deleted successfully'
    });

  } catch (error) {
    logger.error('Delete shelter error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get directions to shelter
// @route   POST /api/shelters/:id/directions
// @access  Public
exports.getDirections = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    const shelter = await Shelter.findById(req.params.id);
    if (!shelter) {
      return res.status(404).json({
        success: false,
        message: 'Shelter not found'
      });
    }

    const shelterLat = shelter.location.coordinates[1];
    const shelterLng = shelter.location.coordinates[0];
    const distance = calculateDistance(latitude, longitude, shelterLat, shelterLng);

    const googleMapsUrl = `https://www.google.com/maps/dir/${latitude},${longitude}/${shelterLat},${shelterLng}`;
    
    res.json({
      success: true,
      shelter: {
        id: shelter._id,
        name: shelter.name,
        address: shelter.address
      },
      distance: {
        km: Math.round(distance * 100) / 100,
        estimatedWalkingTime: Math.round(distance * 12) + ' minutes',
        estimatedDrivingTime: Math.round(distance * 2) + ' minutes'
      },
      googleMapsUrl,
      coordinates: {
        destination: { latitude: shelterLat, longitude: shelterLng }
      }
    });

  } catch (error) {
    logger.error('Get directions error:', error.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
