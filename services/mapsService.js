const { Client } = require('@googlemaps/google-maps-services-js');
const logger = require('../utils/logger');

const client = new Client({});

class MapsService {
  // Get directions between two points
  static async getDirections(origin, destination, mode = 'driving') {
    try {
      const response = await client.directions({
        params: {
          origin: `${origin.latitude},${origin.longitude}`,
          destination: `${destination.latitude},${destination.longitude}`,
          mode: mode, // driving, walking, transit, bicycling
          key: process.env.GOOGLE_MAPS_API_KEY,
          units: 'metric',
          alternatives: true
        }
      });

      if (response.data.status === 'OK') {
        const routes = response.data.routes.map(route => ({
          summary: route.summary,
          duration: route.legs[0].duration,
          distance: route.legs[0].distance,
          steps: route.legs[0].steps.map(step => ({
            instruction: step.html_instructions.replace(/<[^>]*>/g, ''), // Remove HTML tags
            distance: step.distance,
            duration: step.duration,
            startLocation: step.start_location,
            endLocation: step.end_location
          })),
          polyline: route.overview_polyline.points
        }));

        return {
          success: true,
          routes,
          status: response.data.status
        };
      } else {
        throw new Error(`Directions API error: ${response.data.status}`);
      }

    } catch (error) {
      logger.error('Maps directions error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Geocode address to coordinates
  static async geocodeAddress(address) {
    try {
      const response = await client.geocode({
        params: {
          address: address,
          key: process.env.GOOGLE_MAPS_API_KEY
        }
      });

      if (response.data.status === 'OK' && response.data.results.length > 0) {
        const result = response.data.results[0];
        return {
          success: true,
          coordinates: {
            latitude: result.geometry.location.lat,
            longitude: result.geometry.location.lng
          },
          formattedAddress: result.formatted_address,
          addressComponents: result.address_components
        };
      } else {
        throw new Error(`Geocoding failed: ${response.data.status}`);
      }

    } catch (error) {
      logger.error('Geocoding error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Generate Google Maps URL for directions
  static generateMapsUrl(origin, destination) {
    const baseUrl = 'https://www.google.com/maps/dir/';
    const originStr = `${origin.latitude},${origin.longitude}`;
    const destStr = `${destination.latitude},${destination.longitude}`;
    return `${baseUrl}${originStr}/${destStr}`;
  }
}

module.exports = MapsService;
