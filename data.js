/**
 * NESTORA - Property Data Module
 * All property listings, agents, and locations are fictional demonstration data.
 * No real estate company integration or real offers.
 * Supports localStorage persistence for Admin Dashboard custom listings & overrides.
 */

(function (global) {
  "use strict";

  const PROPERTY_TYPES = [
    "All Properties",
    "Apartment",
    "Independent House",
    "Villa",
    "Studio Apartment",
    "Plot/Land"
  ];

  const LOCATIONS = [
    "Adyar",
    "Velachery",
    "Anna Nagar",
    "OMR",
    "Tambaram",
    "Porur",
    "ECR",
    "Sholinganallur"
  ];

  const FALLBACK_IMAGES = {
    property: "assets/images/placeholder-property.svg",
    hero: "assets/images/placeholder-hero.svg",
    agent: "assets/images/placeholder-agent.svg"
  };

  // 20 distinct real apartment, villa, independent house, studio, and estate photos.
  const REAL_PROPERTY_IMAGES = {
    modernVillaAdyar: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80",
    luxuryAptVelachery: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    indepHouseAnnaNagar: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    studioOmr: "https://images.unsplash.com/photo-1502672260266-1c1efd3e3b8c?auto=format&fit=crop&w=1200&q=80",
    coastalVillaEcr: "https://images.unsplash.com/photo-1580587771525-78b9dba3b91d?auto=format&fit=crop&w=1200&q=80",
    familyAptTambaram: "https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=1200&q=80",
    duplexHousePorur: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
    premiumAptSholinganallur: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    residentialPlotEcr: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    gardenVillaAdyar: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    smartAptOmr: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    indepHousePorur: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80",
    seaViewAptEcr: "https://images.unsplash.com/photo-1530877872966-40bb5529f558?auto=format&fit=crop&w=1200&q=80",
    heritageBungalowAnnaNagar: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    compactStudioVelachery: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
    penthouseSholinganallur: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    execRentalAptOmr: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
    courtyardRentalVillaAdyar: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
    furnishedStudioVelachery: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
    familyRentalHouseTambaram: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
  };

  const IMAGE_POOL = {
    villa: [
      REAL_PROPERTY_IMAGES.modernVillaAdyar,
      REAL_PROPERTY_IMAGES.coastalVillaEcr,
      REAL_PROPERTY_IMAGES.gardenVillaAdyar,
      REAL_PROPERTY_IMAGES.courtyardRentalVillaAdyar
    ],
    apartment: [
      REAL_PROPERTY_IMAGES.luxuryAptVelachery,
      REAL_PROPERTY_IMAGES.familyAptTambaram,
      REAL_PROPERTY_IMAGES.seaViewAptEcr,
      REAL_PROPERTY_IMAGES.execRentalAptOmr
    ],
    house: [
      REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
      REAL_PROPERTY_IMAGES.duplexHousePorur,
      REAL_PROPERTY_IMAGES.indepHousePorur,
      REAL_PROPERTY_IMAGES.heritageBungalowAnnaNagar
    ],
    studio: [
      REAL_PROPERTY_IMAGES.studioOmr,
      REAL_PROPERTY_IMAGES.compactStudioVelachery,
      REAL_PROPERTY_IMAGES.furnishedStudioVelachery
    ],
    plot: [
      REAL_PROPERTY_IMAGES.residentialPlotEcr,
      REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
      REAL_PROPERTY_IMAGES.gardenVillaAdyar
    ],
    interiors: [
      REAL_PROPERTY_IMAGES.premiumAptSholinganallur,
      REAL_PROPERTY_IMAGES.smartAptOmr,
      REAL_PROPERTY_IMAGES.penthouseSholinganallur,
      REAL_PROPERTY_IMAGES.familyRentalHouseTambaram
    ],
    exteriors: [
      REAL_PROPERTY_IMAGES.modernVillaAdyar,
      REAL_PROPERTY_IMAGES.coastalVillaEcr,
      REAL_PROPERTY_IMAGES.indepHousePorur
    ]
  };

  const AGENTS = [
    {
      name: "Ravi Krishnan",
      role: "Senior Property Consultant",
      email: "ravi.krishnan@nestora.in",
      phone: "+91 98765 43210",
      image: "https://images.unsplash.com/photo-1507003211169-0a1272e8e0ca?w=400&q=80"
    },
    {
      name: "Anita Desai",
      role: "Real Estate Advisor",
      email: "anita.desai@nestora.in",
      phone: "+91 91234 56789",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80"
    },
    {
      name: "Suresh Menon",
      role: "Senior Property Consultant",
      email: "suresh.menon@nestora.in",
      phone: "+91 99887 76655",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80"
    },
    {
      name: "Priya Nair",
      role: "Real Estate Advisor",
      email: "priya.nair@nestora.in",
      phone: "+91 90011 22334",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80"
    }
  ];

  const BASE_PROPERTIES = [
    {
      id: "P-1001",
      title: "Modern Family Villa",
      location: "Adyar",
      price: "1.2 Cr",
      priceValue: 12000000,
      bedrooms: 4,
      bathrooms: 3,
      area: 2850,
      type: "Villa",
      status: "For Sale",
      featured: true,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.modernVillaAdyar,
      images: [
        REAL_PROPERTY_IMAGES.modernVillaAdyar,
        REAL_PROPERTY_IMAGES.gardenVillaAdyar,
        REAL_PROPERTY_IMAGES.premiumAptSholinganallur,
        REAL_PROPERTY_IMAGES.courtyardRentalVillaAdyar
      ],
      description: "A spacious modern family villa set in the heart of Adyar. Designed with open-plan living areas, large windows for natural light, and premium finishes throughout. Ideal for families seeking privacy and elegance in an established residential neighbourhood.",
      amenities: ["Parking", "Swimming pool", "Garden", "Security", "Power backup", "Balcony"],
      specifications: {
        Flooring: "Italian marble and vitrified tiles",
        Kitchen: "Modular kitchen with granite countertop",
        Security: "24x7 CCTV and security personnel",
        Maintenance: "Society maintenance included",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Schools nearby", "Sample: Multi-specialty clinic", "Sample: Neighbourhood retail", "Sample: Transit corridor access"],
      locationInfo: "Adyar is a well-known residential locality in Chennai recognised for tree-lined streets, coastal proximity, and social infrastructure (sample description).",
      highlights: ["Spacious living room", "Private garden", "Dedicated parking", "Power backup"],
      agent: AGENTS[0]
    },
    {
      id: "P-1002",
      title: "Luxury Apartment",
      location: "Velachery",
      price: "85 Lakh",
      priceValue: 8500000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1450,
      type: "Apartment",
      status: "For Sale",
      featured: true,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.luxuryAptVelachery,
      images: [
        REAL_PROPERTY_IMAGES.luxuryAptVelachery,
        REAL_PROPERTY_IMAGES.smartAptOmr,
        REAL_PROPERTY_IMAGES.familyAptTambaram,
        REAL_PROPERTY_IMAGES.penthouseSholinganallur
      ],
      description: "A contemporary luxury apartment in Velachery with modern community amenities and convenient access to commercial hubs. Features a balanced floor plan and quality interior fittings.",
      amenities: ["Parking", "Swimming pool", "Security", "Power backup", "Gym", "Lift"],
      specifications: {
        Flooring: "Vitrified tiles throughout",
        Kitchen: "Modular kitchen",
        Security: "Gated community with CCTV",
        Maintenance: "Monthly maintenance applicable",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Commercial offices", "Sample: Healthcare centre", "Sample: Shopping complex", "Sample: Bus corridor"],
      locationInfo: "Velachery is a prominent residential and commercial hub in South Chennai with strong connectivity (sample description).",
      highlights: ["Modern apartment", "Gym access", "Swimming pool", "Lift access"],
      agent: AGENTS[1]
    },
    {
      id: "P-1003",
      title: "Premium Independent House",
      location: "Anna Nagar",
      price: "1.8 Cr",
      priceValue: 18000000,
      bedrooms: 5,
      bathrooms: 4,
      area: 3600,
      type: "Independent House",
      status: "For Sale",
      featured: true,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
      images: [
        REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
        REAL_PROPERTY_IMAGES.heritageBungalowAnnaNagar,
        REAL_PROPERTY_IMAGES.premiumAptSholinganallur,
        REAL_PROPERTY_IMAGES.indepHousePorur
      ],
      description: "A premium independent house in Anna Nagar offering expansive living spaces, high ceilings, and a private driveway. Crafted for buyers who value space, privacy, and timeless architecture.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Balcony"],
      specifications: {
        Flooring: "Marble and wooden flooring",
        Kitchen: "Spacious modular kitchen",
        Security: "Boundary wall with security gate",
        Maintenance: "Owner-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Educational institutions", "Sample: Hospital access", "Sample: Neighbourhood markets", "Sample: Public parks"],
      locationInfo: "Anna Nagar is an established planned residential neighbourhood in Chennai (sample description).",
      highlights: ["Private driveway", "High ceilings", "Large plot size", "Garden area"],
      agent: AGENTS[2]
    },
    {
      id: "P-1004",
      title: "Elegant Studio Apartment",
      location: "OMR",
      price: "42 Lakh",
      priceValue: 4200000,
      bedrooms: 1,
      bathrooms: 1,
      area: 550,
      type: "Studio Apartment",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.studioOmr,
      images: [
        REAL_PROPERTY_IMAGES.studioOmr,
        REAL_PROPERTY_IMAGES.compactStudioVelachery,
        REAL_PROPERTY_IMAGES.furnishedStudioVelachery
      ],
      description: "An elegant studio apartment along OMR, ideal for young professionals and first-time buyers. Compact, efficient layout with modern interiors and convenient IT-corridor access.",
      amenities: ["Parking", "Security", "Power backup", "Balcony"],
      specifications: {
        Flooring: "Vitrified tiles",
        Kitchen: "Compact kitchenette",
        Security: "Building security with CCTV",
        Maintenance: "Applicable",
        Possession: "Under construction"
      },
      nearbyFacilities: ["Sample: Tech parks", "Sample: Cafes & dining", "Sample: Daily retail", "Sample: Main road transit"],
      locationInfo: "OMR (Old Mahabalipuram Road) is a major technology and residential corridor in Chennai (sample description).",
      highlights: ["Compact and efficient", "Modern interiors", "IT corridor location", "Accessible pricing"],
      agent: AGENTS[3]
    },
    {
      id: "P-1005",
      title: "Contemporary Villa",
      location: "ECR",
      price: "2.4 Cr",
      priceValue: 24000000,
      bedrooms: 5,
      bathrooms: 4,
      area: 4200,
      type: "Villa",
      status: "For Sale",
      featured: true,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.coastalVillaEcr,
      images: [
        REAL_PROPERTY_IMAGES.coastalVillaEcr,
        REAL_PROPERTY_IMAGES.modernVillaAdyar,
        REAL_PROPERTY_IMAGES.smartAptOmr,
        REAL_PROPERTY_IMAGES.gardenVillaAdyar
      ],
      description: "A contemporary villa on East Coast Road featuring generous terraces, natural ventilation, and coastal ambience. Designed for serene residential living with refined materials and open spaces.",
      amenities: ["Parking", "Swimming pool", "Garden", "Security", "Power backup", "Gym", "Balcony"],
      specifications: {
        Flooring: "Imported marble and teak wood",
        Kitchen: "Gourmet modular kitchen",
        Security: "24x7 security with surveillance",
        Maintenance: "Society-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Coastal stretch", "Sample: Leisure resorts", "Sample: Medical clinic", "Sample: International schools"],
      locationInfo: "ECR offers a relaxed coastal lifestyle with scenic stretches and residential communities (sample description).",
      highlights: ["Coastal location", "Spacious terraces", "Private pool", "Gourmet kitchen"],
      agent: AGENTS[0]
    },
    {
      id: "P-1006",
      title: "Family Apartment",
      location: "Tambaram",
      price: "65 Lakh",
      priceValue: 6500000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1250,
      type: "Apartment",
      status: "For Sale",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.familyAptTambaram,
      images: [
        REAL_PROPERTY_IMAGES.familyAptTambaram,
        REAL_PROPERTY_IMAGES.penthouseSholinganallur,
        REAL_PROPERTY_IMAGES.seaViewAptEcr
      ],
      description: "A comfortable family apartment in Tambaram equipped with essential residential amenities. Well-situated near suburban rail and arterial roads for convenient daily commuting.",
      amenities: ["Parking", "Security", "Power backup", "Lift", "Water supply"],
      specifications: {
        Flooring: "Vitrified tiles",
        Kitchen: "Modular kitchen",
        Security: "CCTV and security staff",
        Maintenance: "Monthly maintenance",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Suburban rail hub", "Sample: Schools", "Sample: Local markets", "Sample: Clinics"],
      locationInfo: "Tambaram is a well-connected southern residential suburb with established neighbourhoods (sample description).",
      highlights: ["Rail connectivity", "Family-friendly", "Essential amenities", "Value pricing"],
      agent: AGENTS[1]
    },
    {
      id: "P-1007",
      title: "Modern Duplex House",
      location: "Porur",
      price: "1.1 Cr",
      priceValue: 11000000,
      bedrooms: 4,
      bathrooms: 3,
      area: 2400,
      type: "Independent House",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.duplexHousePorur,
      images: [
        REAL_PROPERTY_IMAGES.duplexHousePorur,
        REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
        REAL_PROPERTY_IMAGES.familyRentalHouseTambaram
      ],
      description: "A modern duplex house in Porur with separate levels for entertaining and private family living. Features contemporary elevations, a covered car porch, and cross ventilation.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Balcony"],
      specifications: {
        Flooring: "Marble and tiles",
        Kitchen: "Modular kitchen with chimney",
        Security: "Compound wall with gate",
        Maintenance: "Owner-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Schools", "Sample: Hospitals", "Sample: Shopping centres", "Sample: Arterial bus routes"],
      locationInfo: "Porur is a fast-growing residential area in West Chennai with expanding civic infrastructure (sample description).",
      highlights: ["Duplex layout", "Car porch", "Ample ventilation", "Contemporary design"],
      agent: AGENTS[2]
    },
    {
      id: "P-1008",
      title: "Premium Apartment",
      location: "Sholinganallur",
      price: "95 Lakh",
      priceValue: 9500000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1550,
      type: "Apartment",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.premiumAptSholinganallur,
      images: [
        REAL_PROPERTY_IMAGES.premiumAptSholinganallur,
        REAL_PROPERTY_IMAGES.luxuryAptVelachery,
        REAL_PROPERTY_IMAGES.familyAptTambaram
      ],
      description: "A premium apartment in Sholinganallur with clubhouse facilities and convenient proximity to the OMR corridor. Offers spacious balconies and thoughtful room proportions.",
      amenities: ["Parking", "Swimming pool", "Security", "Power backup", "Gym", "Lift"],
      specifications: {
        Flooring: "Vitrified tiles and laminate",
        Kitchen: "Modular kitchen",
        Security: "Gated society with CCTV",
        Maintenance: "Applicable",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: IT campuses", "Sample: Retail plazas", "Sample: Hospitals", "Sample: Transit stops"],
      locationInfo: "Sholinganallur is a prominent residential junction along OMR with strong employment proximity (sample description).",
      highlights: ["Clubhouse facilities", "Spacious balconies", "Modern interiors", "IT corridor access"],
      agent: AGENTS[3]
    },
    {
      id: "P-1009",
      title: "Residential Plot",
      location: "ECR",
      price: "75 Lakh",
      priceValue: 7500000,
      bedrooms: 0,
      bathrooms: 0,
      area: 2400,
      type: "Plot/Land",
      status: "For Sale",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.residentialPlotEcr,
      images: [
        REAL_PROPERTY_IMAGES.residentialPlotEcr,
        REAL_PROPERTY_IMAGES.gardenVillaAdyar,
        REAL_PROPERTY_IMAGES.indepHouseAnnaNagar
      ],
      description: "A level residential plot on ECR suited for designing and building a bespoke home. Features clear demarcation, paved road access, and peaceful surroundings.",
      amenities: ["Water supply", "Security"],
      specifications: {
        Flooring: "N/A (Open Plot)",
        Kitchen: "N/A (Open Plot)",
        Security: "Boundary demarcation available",
        Maintenance: "N/A",
        Possession: "Immediate"
      },
      nearbyFacilities: ["Sample: Coastal road", "Sample: Paved approach", "Sample: Dining & resorts", "Sample: Schools"],
      locationInfo: "ECR plots offer calm surroundings and flexibility to build a custom home near the coast (sample description).",
      highlights: ["Clear demarcation", "Build your own home", "Coastal location", "Long-term potential"],
      agent: AGENTS[0]
    },
    {
      id: "P-1010",
      title: "Garden Villa",
      location: "Adyar",
      price: "2.1 Cr",
      priceValue: 21000000,
      bedrooms: 5,
      bathrooms: 4,
      area: 3900,
      type: "Villa",
      status: "For Sale",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.gardenVillaAdyar,
      images: [
        REAL_PROPERTY_IMAGES.gardenVillaAdyar,
        REAL_PROPERTY_IMAGES.modernVillaAdyar,
        REAL_PROPERTY_IMAGES.penthouseSholinganallur,
        REAL_PROPERTY_IMAGES.coastalVillaEcr
      ],
      description: "A refined garden villa in Adyar featuring a landscaped private lawn, sit-out balconies, and well-proportioned interiors in a quiet residential pocket.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Balcony", "Gym"],
      specifications: {
        Flooring: "Italian marble and hardwood",
        Kitchen: "Designer modular kitchen",
        Security: "24x7 security personnel",
        Maintenance: "Society-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Schools", "Sample: Hospitals", "Sample: Parks", "Sample: Coastal zone"],
      locationInfo: "Adyar remains one of Chennai's established residential addresses with green avenues (sample description).",
      highlights: ["Landscaped lawn", "Multiple balconies", "Designer kitchen", "Quiet neighbourhood"],
      agent: AGENTS[1]
    },
    {
      id: "P-1011",
      title: "Smart Apartment",
      location: "OMR",
      price: "72 Lakh",
      priceValue: 7200000,
      bedrooms: 2,
      bathrooms: 2,
      area: 1050,
      type: "Apartment",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.smartAptOmr,
      images: [
        REAL_PROPERTY_IMAGES.smartAptOmr,
        REAL_PROPERTY_IMAGES.execRentalAptOmr,
        REAL_PROPERTY_IMAGES.luxuryAptVelachery
      ],
      description: "A smart 2BHK apartment on OMR featuring modern conveniences, energy-conscious fixtures, and an efficient layout for nuclear families and professionals.",
      amenities: ["Parking", "Security", "Power backup", "Lift", "Water supply"],
      specifications: {
        Flooring: "Vitrified tiles",
        Kitchen: "Modular kitchen",
        Security: "Access control and CCTV",
        Maintenance: "Monthly maintenance",
        Possession: "Under construction"
      },
      nearbyFacilities: ["Sample: IT corridor", "Sample: Supermarkets", "Sample: Hospitals", "Sample: Transit corridor"],
      locationInfo: "OMR combines employment proximity with residential communities and retail conveniences (sample description).",
      highlights: ["Energy-efficient", "Modern conveniences", "IT corridor location", "2BHK smart layout"],
      agent: AGENTS[2]
    },
    {
      id: "P-1012",
      title: "Independent House",
      location: "Porur",
      price: "98 Lakh",
      priceValue: 9800000,
      bedrooms: 4,
      bathrooms: 3,
      area: 2200,
      type: "Independent House",
      status: "For Sale",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.indepHousePorur,
      images: [
        REAL_PROPERTY_IMAGES.indepHousePorur,
        REAL_PROPERTY_IMAGES.duplexHousePorur,
        REAL_PROPERTY_IMAGES.premiumAptSholinganallur
      ],
      description: "A well-built independent house in Porur featuring spacious rooms, a private yard, and covered car parking. Suited for families seeking independent living.",
      amenities: ["Parking", "Garden", "Security", "Power backup"],
      specifications: {
        Flooring: "Marble and tiles",
        Kitchen: "Separate dining kitchen",
        Security: "Security gate and CCTV",
        Maintenance: "Owner-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Schools", "Sample: Clinics", "Sample: Markets", "Sample: Bus stops"],
      locationInfo: "Porur provides spacious independent housing options with improving connectivity across West Chennai (sample description).",
      highlights: ["Independent home", "Private garden", "Car parking", "Spacious rooms"],
      agent: AGENTS[3]
    },
    {
      id: "P-1013",
      title: "Sea View Apartment",
      location: "ECR",
      price: "1.5 Cr",
      priceValue: 15000000,
      bedrooms: 3,
      bathrooms: 2,
      area: 1750,
      type: "Apartment",
      status: "For Sale",
      featured: true,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.seaViewAptEcr,
      images: [
        REAL_PROPERTY_IMAGES.seaViewAptEcr,
        REAL_PROPERTY_IMAGES.coastalVillaEcr,
        REAL_PROPERTY_IMAGES.familyRentalHouseTambaram
      ],
      description: "A sea-view apartment on ECR with expansive windows welcoming coastal breezes and natural daylight. Combines lock-and-leave convenience with coastal calm.",
      amenities: ["Parking", "Swimming pool", "Security", "Power backup", "Balcony", "Gym"],
      specifications: {
        Flooring: "Marble and vitrified tiles",
        Kitchen: "Modular kitchen",
        Security: "24x7 building security",
        Maintenance: "Applicable",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Beachfront", "Sample: Cafes & resorts", "Sample: Healthcare", "Sample: Coastal highway"],
      locationInfo: "ECR apartments deliver a relaxed coastal lifestyle with modern residential amenities (sample description).",
      highlights: ["Coastal view", "Large windows", "Fresh sea breeze", "Resort-style amenities"],
      agent: AGENTS[0]
    },
    {
      id: "P-1014",
      title: "Heritage Bungalow",
      location: "Anna Nagar",
      price: "2.6 Cr",
      priceValue: 26000000,
      bedrooms: 6,
      bathrooms: 5,
      area: 4800,
      type: "Independent House",
      status: "For Sale",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.heritageBungalowAnnaNagar,
      images: [
        REAL_PROPERTY_IMAGES.heritageBungalowAnnaNagar,
        REAL_PROPERTY_IMAGES.indepHouseAnnaNagar,
        REAL_PROPERTY_IMAGES.gardenVillaAdyar
      ],
      description: "A heritage-inspired bungalow in Anna Nagar showcasing high ceilings, warm woodwork accents, and a sprawling compound for multi-generational living.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Balcony"],
      specifications: {
        Flooring: "Teak wood and marble",
        Kitchen: "Large traditional kitchen",
        Security: "Compound wall with guard room",
        Maintenance: "Owner-maintained",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: Schools", "Sample: Hospitals", "Sample: Markets", "Sample: Parks"],
      locationInfo: "Anna Nagar is renowned for planned avenues and spacious independent residences (sample description).",
      highlights: ["Classic architecture", "Warm woodwork", "Sprawling compound", "High ceilings"],
      agent: AGENTS[1]
    },
    {
      id: "P-1015",
      title: "Compact Studio",
      location: "Velachery",
      price: "38 Lakh",
      priceValue: 3800000,
      bedrooms: 1,
      bathrooms: 1,
      area: 480,
      type: "Studio Apartment",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.compactStudioVelachery,
      images: [
        REAL_PROPERTY_IMAGES.compactStudioVelachery,
        REAL_PROPERTY_IMAGES.studioOmr,
        REAL_PROPERTY_IMAGES.furnishedStudioVelachery
      ],
      description: "A compact studio apartment in Velachery designed for single professionals. Thoughtful storage, bright interiors, and easy access to transit corridors.",
      amenities: ["Parking", "Security", "Power backup"],
      specifications: {
        Flooring: "Vitrified tiles",
        Kitchen: "Compact kitchenette",
        Security: "Building security",
        Maintenance: "Applicable",
        Possession: "Under construction"
      },
      nearbyFacilities: ["Sample: IT offices", "Sample: Transit stations", "Sample: Cafes", "Sample: Retail stores"],
      locationInfo: "Velachery offers practical studio residences close to major southern employment hubs (sample description).",
      highlights: ["Compact and affordable", "Close to workspaces", "Modern fittings", "Low maintenance"],
      agent: AGENTS[3]
    },
    {
      id: "P-1016",
      title: "Luxury Penthouse",
      location: "Sholinganallur",
      price: "3.2 Cr",
      priceValue: 32000000,
      bedrooms: 4,
      bathrooms: 4,
      area: 4500,
      type: "Apartment",
      status: "For Sale",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.penthouseSholinganallur,
      images: [
        REAL_PROPERTY_IMAGES.penthouseSholinganallur,
        REAL_PROPERTY_IMAGES.smartAptOmr,
        REAL_PROPERTY_IMAGES.luxuryAptVelachery
      ],
      description: "A luxury penthouse in Sholinganallur featuring a private landscaped terrace, panoramic skyline views, and bespoke interior finishes.",
      amenities: ["Parking", "Swimming pool", "Garden", "Security", "Power backup", "Gym", "Balcony", "Lift"],
      specifications: {
        Flooring: "Imported marble and wood",
        Kitchen: "Designer modular kitchen",
        Security: "Access control & CCTV",
        Maintenance: "Applicable",
        Possession: "Ready to move"
      },
      nearbyFacilities: ["Sample: IT parks", "Sample: Shopping malls", "Sample: Hospitals", "Sample: Fine dining"],
      locationInfo: "Sholinganallur penthouses deliver elevated living with views along OMR (sample description).",
      highlights: ["Private terrace", "Panoramic views", "Designer finishes", "Top-floor privacy"],
      agent: AGENTS[2]
    },
    {
      id: "P-1017",
      title: "Executive Rental Apartment",
      location: "OMR",
      price: "32,000/mo",
      priceValue: 32000,
      bedrooms: 2,
      bathrooms: 2,
      area: 1120,
      type: "Apartment",
      status: "For Rent",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.execRentalAptOmr,
      images: [
        REAL_PROPERTY_IMAGES.execRentalAptOmr,
        REAL_PROPERTY_IMAGES.smartAptOmr,
        REAL_PROPERTY_IMAGES.luxuryAptVelachery
      ],
      description: "A semi-furnished 2BHK apartment available for rent on OMR. Bright living room, modular kitchen, and covered parking suited for working professionals.",
      amenities: ["Parking", "Security", "Power backup", "Lift", "Gym", "Water supply"],
      specifications: {
        Furnishing: "Semi-furnished",
        Deposit: "Sample: 6 months rent",
        Security: "24x7 gated security",
        Maintenance: "Included in sample rent",
        Availability: "Immediate"
      },
      nearbyFacilities: ["Sample: Tech campuses", "Sample: Supermarkets", "Sample: Bus stops", "Sample: Clinics"],
      locationInfo: "OMR is a preferred rental destination for professionals seeking shorter commutes (sample description).",
      highlights: ["Semi-furnished", "Covered parking", "Clubhouse gym", "Immediate move-in"],
      agent: AGENTS[1]
    },
    {
      id: "P-1018",
      title: "Courtyard Rental Villa",
      location: "Adyar",
      price: "75,000/mo",
      priceValue: 75000,
      bedrooms: 4,
      bathrooms: 3,
      area: 2600,
      type: "Villa",
      status: "For Rent",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.courtyardRentalVillaAdyar,
      images: [
        REAL_PROPERTY_IMAGES.courtyardRentalVillaAdyar,
        REAL_PROPERTY_IMAGES.modernVillaAdyar,
        REAL_PROPERTY_IMAGES.gardenVillaAdyar
      ],
      description: "A tranquil 4BHK rental villa in Adyar with a shaded courtyard, private parking, and spacious bedrooms for families seeking long-term lease comfort.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Balcony"],
      specifications: {
        Furnishing: "Partly furnished",
        Deposit: "Sample: 6 months rent",
        Security: "Gated enclave",
        Maintenance: "Tenant-managed",
        Availability: "Ready to occupy"
      },
      nearbyFacilities: ["Sample: Schools", "Sample: Parks", "Sample: Hospitals", "Sample: Local retail"],
      locationInfo: "Adyar offers leafy residential pockets ideal for families on long-term leases (sample description).",
      highlights: ["Shaded courtyard", "4 spacious bedrooms", "Quiet street", "Private parking"],
      agent: AGENTS[0]
    },
    {
      id: "P-1019",
      title: "Furnished Studio Rental",
      location: "Velachery",
      price: "22,000/mo",
      priceValue: 22000,
      bedrooms: 1,
      bathrooms: 1,
      area: 520,
      type: "Studio Apartment",
      status: "For Rent",
      featured: false,
      isNew: true,
      image: REAL_PROPERTY_IMAGES.furnishedStudioVelachery,
      images: [
        REAL_PROPERTY_IMAGES.furnishedStudioVelachery,
        REAL_PROPERTY_IMAGES.compactStudioVelachery,
        REAL_PROPERTY_IMAGES.studioOmr
      ],
      description: "A move-in-ready furnished studio apartment for rent in Velachery. Includes air conditioning, compact kitchenette, balcony, and lift access.",
      amenities: ["Parking", "Security", "Power backup", "Balcony", "Lift"],
      specifications: {
        Furnishing: "Fully furnished",
        Deposit: "Sample: 3 months rent",
        Security: "CCTV & intercom",
        Maintenance: "Monthly",
        Availability: "Immediate"
      },
      nearbyFacilities: ["Sample: Commercial hubs", "Sample: Cafes", "Sample: Transit access", "Sample: Pharmacies"],
      locationInfo: "Velachery provides vibrant neighbourhood amenities and convenient city connectivity (sample description).",
      highlights: ["Fully furnished", "Private balcony", "Power backup", "Ready immediately"],
      agent: AGENTS[3]
    },
    {
      id: "P-1020",
      title: "Family Rental House",
      location: "Tambaram",
      price: "38,000/mo",
      priceValue: 38000,
      bedrooms: 3,
      bathrooms: 3,
      area: 1850,
      type: "Independent House",
      status: "For Rent",
      featured: false,
      isNew: false,
      image: REAL_PROPERTY_IMAGES.familyRentalHouseTambaram,
      images: [
        REAL_PROPERTY_IMAGES.familyRentalHouseTambaram,
        REAL_PROPERTY_IMAGES.indepHousePorur,
        REAL_PROPERTY_IMAGES.duplexHousePorur
      ],
      description: "An independent 3BHK house for rent in Tambaram with a small front lawn, car porch, and reliable water supply for comfortable family living.",
      amenities: ["Parking", "Garden", "Security", "Power backup", "Water supply"],
      specifications: {
        Furnishing: "Unfurnished",
        Deposit: "Sample: 5 months rent",
        Security: "Gated compound",
        Maintenance: "Owner-assisted",
        Availability: "Ready to move"
      },
      nearbyFacilities: ["Sample: Railway station", "Sample: Schools", "Sample: Markets", "Sample: Clinics"],
      locationInfo: "Tambaram offers peaceful residential streets and strong suburban rail connectivity (sample description).",
      highlights: ["Independent compound", "Car porch", "Front lawn", "Reliable water supply"],
      agent: AGENTS[2]
    }
  ];

  // ---------------------------------------------------------------------------
  // Admin Custom Listings & Overrides Persistence
  // ---------------------------------------------------------------------------
  const CUSTOM_PROPS_KEY = "nestora_custom_properties";
  const OVERRIDES_KEY = "nestora_listing_overrides";

  function readJsonStorage(key, fallback) {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(key) : null;
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn("NestoraData: storage write failed", e);
    }
  }

  function getCustomProperties() {
    const arr = readJsonStorage(CUSTOM_PROPS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveCustomProperties(list) {
    writeJsonStorage(CUSTOM_PROPS_KEY, list);
    refreshProperties();
  }

  function getListingOverrides() {
    const obj = readJsonStorage(OVERRIDES_KEY, {});
    return obj && typeof obj === "object" ? obj : {};
  }

  function saveListingOverrides(overrides) {
    writeJsonStorage(OVERRIDES_KEY, overrides);
    refreshProperties();
  }

  function getAllProperties() {
    const overrides = getListingOverrides();
    const custom = getCustomProperties();

    const baseMerged = BASE_PROPERTIES.filter(
      (p) => !(overrides[p.id] && overrides[p.id].deleted)
    ).map((p) => (overrides[p.id] ? Object.assign({}, p, overrides[p.id]) : p));

    const customMerged = custom.filter(
      (p) => !(overrides[p.id] && overrides[p.id].deleted)
    );

    return [...baseMerged, ...customMerged];
  }

  const PROPERTIES = getAllProperties();

  function refreshProperties() {
    const updated = getAllProperties();
    PROPERTIES.length = 0;
    updated.forEach((p) => PROPERTIES.push(p));
    return PROPERTIES;
  }

  global.NestoraData = {
    BASE_PROPERTIES,
    PROPERTIES,
    PROPERTY_TYPES,
    LOCATIONS,
    AGENTS,
    IMAGE_POOL,
    REAL_PROPERTY_IMAGES,
    FALLBACK_IMAGES,
    getCustomProperties,
    saveCustomProperties,
    getListingOverrides,
    saveListingOverrides,
    getAllProperties,
    refreshProperties
  };
})(window);
