// Coordinates format: [longitude, latitude] - MongoDB uses longitude FIRST!
const testShelterData = [
  // Mumbai Shelters
  {
    name: "Pawan Dharamshala",
    address: {
      street: "Ulhasnagar Road",
      city: "Mumbai",
      state: "Maharashtra",
      zipCode: "400001",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [72.877426, 19.076090] // [longitude, latitude]
    },
    contact: {
      phone: "+91-9876543210",
      email: "pawan@example.com",
      website: "https://example.com"
    },
    facilities: ["AC", "Water", "Food", "Beds", "Shower", "Toilet", "Parking"],
    capacity: {
      total: 50,
      current: 20
    },
    operatingHours: {
      open: "06:00",
      close: "22:00",
      is24Hours: false
    },
    status: "Open",
    description: "Comfortable dharamshala with AC rooms and food facilities",
    images: [],
    adminNotes: "Regular maintenance required"
  },
  {
    name: "Chembur Jain Dharamshala",
    address: {
      street: "Chembur Gaothan",
      city: "Mumbai",
      state: "Maharashtra",
      zipCode: "400071",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [72.899629, 19.062932]
    },
    contact: {
      phone: "+91-9876543211",
      email: "chembur@example.com"
    },
    facilities: ["AC", "Water", "Food", "Beds", "Toilet"],
    capacity: {
      total: 40,
      current: 15
    },
    operatingHours: {
      open: "00:00",
      close: "23:59",
      is24Hours: true
    },
    status: "Open",
    description: "Jain dharamshala with bhojanshala facility",
    images: [],
    adminNotes: "Vegetarian food only"
  },
  {
    name: "BMC Cool Rooms - Worli",
    address: {
      street: "Worli Sea Face",
      city: "Mumbai",
      state: "Maharashtra",
      zipCode: "400018",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [72.813156, 19.013626]
    },
    contact: {
      phone: "+91-9876543212",
      email: "worli@bmc.gov.in"
    },
    facilities: ["AC", "Water", "Medical", "Beds"],
    capacity: {
      total: 25,
      current: 5
    },
    operatingHours: {
      open: "08:00",
      close: "20:00",
      is24Hours: false
    },
    status: "Open",
    description: "BMC operated cooling center with medical facilities",
    images: [],
    adminNotes: "Emergency heatwave facility"
  },

  // Delhi Shelters
  {
    name: "Birla Dharamshala (Laxmi Narayan Mandir)",
    address: {
      street: "Near Ashram Marg Metro",
      city: "Delhi",
      state: "Delhi",
      zipCode: "110001",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [77.069710, 28.679079]
    },
    contact: {
      phone: "+91-9876543213",
      email: "birla@example.com",
      website: "https://birladharamshala.com"
    },
    facilities: ["AC", "Water", "Food", "Beds", "Shower", "Toilet", "WiFi"],
    capacity: {
      total: 100,
      current: 45
    },
    operatingHours: {
      open: "00:00",
      close: "23:59",
      is24Hours: true
    },
    status: "Open",
    description: "Spacious dharamshala near metro station",
    images: [],
    adminNotes: "High capacity facility"
  },
  {
    name: "Delhi Heat Action Plan Shelter - Connaught Place",
    address: {
      street: "Connaught Place",
      city: "Delhi",
      state: "Delhi",
      zipCode: "110001",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [77.217094, 28.632244]
    },
    contact: {
      phone: "+91-9876543214",
      email: "cp.shelter@delhi.gov.in"
    },
    facilities: ["Water", "Medical", "Beds", "Toilet"],
    capacity: {
      total: 30,
      current: 10
    },
    operatingHours: {
      open: "06:00",
      close: "22:00",
      is24Hours: false
    },
    status: "Open",
    description: "Government cooling center with ORS distribution",
    images: [],
    adminNotes: "Water ATM available"
  },

  // Dehradun Shelters
  {
    name: "Clock Tower Shelter",
    address: {
      street: "Behind GPO, Clock Tower, Chukkuwala",
      city: "Dehradun",
      state: "Uttarakhand",
      zipCode: "248001",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [78.032188, 30.316496]
    },
    contact: {
      phone: "+91-9876543215",
      email: "clocktower@example.com"
    },
    facilities: ["Water", "Beds", "Toilet"],
    capacity: {
      total: 100,
      current: 60
    },
    operatingHours: {
      open: "18:00",
      close: "08:00",
      is24Hours: false
    },
    status: "Open",
    description: "Basic night shelter with morning tea facility",
    images: [],
    adminNotes: "NGO support for morning tea"
  },
  {
    name: "Patel Nagar Shelter",
    address: {
      street: "Patel Nagar",
      city: "Dehradun",
      state: "Uttarakhand",
      zipCode: "248001",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [78.043962, 30.325513]
    },
    contact: {
      phone: "+91-9876543216"
    },
    facilities: ["Water", "Beds", "Toilet"],
    capacity: {
      total: 150,
      current: 80
    },
    operatingHours: {
      open: "18:00",
      close: "08:00",
      is24Hours: false
    },
    status: "Open",
    description: "Large capacity night shelter",
    images: [],
    adminNotes: "Lacks hot water and meals"
  },

  // Jaipur Shelters
  {
    name: "Public Night Shelter - Shastri Nagar",
    address: {
      street: "Nagar Nigam, Vidhydhar Nagar Zone",
      city: "Jaipur",
      state: "Rajasthan",
      zipCode: "302016",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [75.739639, 26.907524]
    },
    contact: {
      phone: "+91-9876543217",
      email: "jaipur.shelter@rajasthan.gov.in"
    },
    facilities: ["Water", "Beds", "Toilet"],
    capacity: {
      total: 75,
      current: 30
    },
    operatingHours: {
      open: "19:00",
      close: "07:00",
      is24Hours: false
    },
    status: "Open",
    description: "Municipal night shelter facility",
    images: [],
    adminNotes: "Basic bedding provided"
  },

  // Haridwar Shelters
  {
    name: "Kishori Ji Sewa Dham Trust",
    address: {
      street: "Harki Puri Main Road, Har Ki Pauri",
      city: "Haridwar",
      state: "Uttarakhand",
      zipCode: "249401",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [78.163895, 29.945850]
    },
    contact: {
      phone: "+91-9876543218",
      email: "kishori@example.com"
    },
    facilities: ["Water", "Food", "Beds", "Toilet"],
    capacity: {
      total: 60,
      current: 25
    },
    operatingHours: {
      open: "00:00",
      close: "23:59",
      is24Hours: true
    },
    status: "Open",
    description: "Trust-run shelter for homeless individuals",
    images: [],
    adminNotes: "Religious trust operated"
  },

  // Roorkee Shelters
  {
    name: "Roorkee Municipal Corporation Shelter",
    address: {
      street: "Near Roorkee Bus Stand",
      city: "Roorkee",
      state: "Uttarakhand",
      zipCode: "247667",
      country: "India"
    },
    location: {
      type: "Point",
      coordinates: [77.888000, 29.854263]
    },
    contact: {
      phone: "+91-9876543219",
      email: "roorkee@municipal.gov.in"
    },
    facilities: ["Water", "Beds", "Toilet"],
    capacity: {
      total: 50,
      current: 20
    },
    operatingHours: {
      open: "18:00",
      close: "08:00",
      is24Hours: false
    },
    status: "Open",
    description: "Municipal corporation operated shelter",
    images: [],
    adminNotes: "Near bus stand for easy access"
  }
];

module.exports = testShelterData;
