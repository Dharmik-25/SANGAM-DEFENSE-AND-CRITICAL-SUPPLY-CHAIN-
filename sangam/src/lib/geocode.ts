// Known Indian military/logistics locations with coordinates
const LOCATION_COORDINATES: Record<string, { lat: number; lng: number }> = {
    // Major Ports
    "mumbai port": { lat: 18.9388, lng: 72.8354 },
    "mumbai": { lat: 19.0760, lng: 72.8777 },
    "chennai port": { lat: 13.0827, lng: 80.2707 },
    "chennai": { lat: 13.0827, lng: 80.2707 },
    "vizag naval base": { lat: 17.6868, lng: 83.2185 },
    "vizag": { lat: 17.6868, lng: 83.2185 },
    "visakhapatnam": { lat: 17.6868, lng: 83.2185 },
    "kolkata port": { lat: 22.5726, lng: 88.3639 },
    "kolkata": { lat: 22.5726, lng: 88.3639 },
    "cochin port": { lat: 9.9312, lng: 76.2673 },
    "kochi": { lat: 9.9312, lng: 76.2673 },
    "kandla port": { lat: 23.0333, lng: 70.2167 },
    "kandla": { lat: 23.0333, lng: 70.2167 },
    "porbandar port": { lat: 21.6417, lng: 69.6293 },
    "porbandar": { lat: 21.6417, lng: 69.6293 },
    "surat port": { lat: 21.1702, lng: 72.8311 },
    "surat": { lat: 21.1702, lng: 72.8311 },
    "tuticorin port": { lat: 8.7642, lng: 78.1348 },
    "tuticorin": { lat: 8.7642, lng: 78.1348 },
    "paradip port": { lat: 20.3167, lng: 86.6167 },
    "paradip": { lat: 20.3167, lng: 86.6167 },
    "mangalore port": { lat: 12.9141, lng: 74.8560 },
    "mangalore": { lat: 12.9141, lng: 74.8560 },
    "new mangalore": { lat: 12.9141, lng: 74.8560 },
    "mormugao port": { lat: 15.4023, lng: 73.7967 },
    "goa port": { lat: 15.4023, lng: 73.7967 },
    
    // Major Cities
    "new delhi": { lat: 28.6139, lng: 77.2090 },
    "delhi": { lat: 28.6139, lng: 77.2090 },
    "bangalore": { lat: 12.9716, lng: 77.5946 },
    "bengaluru": { lat: 12.9716, lng: 77.5946 },
    "hyderabad": { lat: 17.3850, lng: 78.4867 },
    "pune": { lat: 18.5204, lng: 73.8567 },
    "ahmedabad": { lat: 23.0225, lng: 72.5714 },
    "jaipur": { lat: 26.9124, lng: 75.7873 },
    "lucknow": { lat: 26.8467, lng: 80.9462 },
    "chandigarh": { lat: 30.7333, lng: 76.7794 },
    "bhopal": { lat: 23.2599, lng: 77.4126 },
    "nagpur": { lat: 21.1458, lng: 79.0882 },
    "indore": { lat: 22.7196, lng: 75.8577 },
    "patna": { lat: 25.5941, lng: 85.1376 },
    "guwahati": { lat: 26.1445, lng: 91.7362 },
    "bhubaneswar": { lat: 20.2961, lng: 85.8245 },
    "thiruvananthapuram": { lat: 8.5241, lng: 76.9366 },
    "kanyakumari": { lat: 8.0883, lng: 77.5385 },
    "coimbatore": { lat: 11.0168, lng: 76.9558 },
    "madurai": { lat: 9.9252, lng: 78.1198 },
    "vadodara": { lat: 22.3072, lng: 73.1812 },
    "rajkot": { lat: 22.3039, lng: 70.8022 },
    
    // Military Bases / Strategic Locations
    "checkpoint alpha": { lat: 28.7041, lng: 77.1025 },
    "forward base delta": { lat: 34.0837, lng: 74.7973 },
    "naval station karwar": { lat: 14.8135, lng: 74.1240 },
    "ins kadamba": { lat: 14.8135, lng: 74.1240 },
    "air force station agra": { lat: 27.1767, lng: 78.0081 },
    "army cantonment": { lat: 26.8946, lng: 75.8279 },
    "ordnance factory": { lat: 18.5204, lng: 73.8567 },
    "location-device-alpha": { lat: 19.9975, lng: 73.7898 }, // Nashik area
    "device-alpha": { lat: 19.9975, lng: 73.7898 },
    
    // Border Areas
    "jaisalmer": { lat: 26.9157, lng: 70.9083 },
    "jodhpur": { lat: 26.2389, lng: 73.0243 },
    "srinagar": { lat: 34.0837, lng: 74.7973 },
    "leh": { lat: 34.1526, lng: 77.5771 },
    "siliguri": { lat: 26.7271, lng: 88.6393 },
    "imphal": { lat: 24.8170, lng: 93.9368 },
    "aizawl": { lat: 23.7271, lng: 92.7176 },
    "gangtok": { lat: 27.3389, lng: 88.6065 },
    "itanagar": { lat: 27.0844, lng: 93.6053 },
    
    // Generic/Fallback
    "unknown": { lat: 20.5937, lng: 78.9629 },
    "unknown location": { lat: 20.5937, lng: 78.9629 },
    "unknown field location": { lat: 22.5726, lng: 77.4126 }, // Central India
  };
  
  // Spread assets across India for better visualization
  const FALLBACK_POSITIONS = [
    { lat: 28.6139, lng: 77.2090 },  // Delhi
    { lat: 19.0760, lng: 72.8777 },  // Mumbai
    { lat: 13.0827, lng: 80.2707 },  // Chennai
    { lat: 22.5726, lng: 88.3639 },  // Kolkata
    { lat: 12.9716, lng: 77.5946 },  // Bangalore
    { lat: 17.3850, lng: 78.4867 },  // Hyderabad
    { lat: 23.0225, lng: 72.5714 },  // Ahmedabad
    { lat: 18.5204, lng: 73.8567 },  // Pune
    { lat: 26.9124, lng: 75.7873 },  // Jaipur
  ];
  
  export function geocodeLocation(
    locationString: string | null | undefined,
    fallbackIndex: number = 0
  ): { lat: number; lng: number } | null {
    if (!locationString) {
      // Return a spread-out position based on index
      const pos = FALLBACK_POSITIONS[fallbackIndex % FALLBACK_POSITIONS.length];
      // Add small jitter to prevent exact overlap
      return {
        lat: pos.lat + (Math.random() - 0.5) * 0.5,
        lng: pos.lng + (Math.random() - 0.5) * 0.5,
      };
    }
  
    const normalized = locationString.toLowerCase().trim();
  
    // Direct match
    if (LOCATION_COORDINATES[normalized]) {
      return LOCATION_COORDINATES[normalized];
    }
  
    // Partial match - check if any known location is contained in the string
    for (const [key, coords] of Object.entries(LOCATION_COORDINATES)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        return coords;
      }
    }
  
    // No match found - return spread fallback
    const pos = FALLBACK_POSITIONS[fallbackIndex % FALLBACK_POSITIONS.length];
    return {
      lat: pos.lat + (Math.random() - 0.5) * 0.3,
      lng: pos.lng + (Math.random() - 0.5) * 0.3,
    };
  }
  
  export function getLocationName(locationString: string | null | undefined): string {
    if (!locationString) return "Unknown Location";
    return locationString;
  }