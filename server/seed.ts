import { storage } from "./storage";

const lifestyleProducts = [
  {
    name: "OPPORTUNITY",
    description: "Essential protection for life's unexpected moments with comprehensive emergency and legal support services.",
    price: "350.00",
    activationPoints: 2500,
    features: [
      "EMS Assist",
      "Legal Assist", 
      "Repatriation Cover",
      "Celebrate Life",
      "24/7 Nurse On-Call",
      "Funeral Cover",
      "Accidental Death Cover",
      "Funeral Assist",
      "Family Income Benefit",
      "Lawyer Assist",
      "Virtual GP Assistant",
      "Medical Second Opinion",
      "Crime Victim Assist",
      "Assault & Trauma Assist",
      "Emergency Medical Services"
    ],
    isActive: true
  },
  {
    name: "MOMENTUM",
    description: "Enhanced protection with increased funeral cover and comprehensive support services for growing families.",
    price: "450.00", 
    activationPoints: 5000,
    features: [
      "Funeral Assist",
      "EMS Assist",
      "Legal Assist",
      "Repatriation Cover", 
      "Celebrate Life",
      "24/7 Nurse On-Call",
      "Accidental Death Cover",
      "Family Income Benefit",
      "Lawyer Assist",
      "Virtual GP Assistant",
      "Medical Second Opinion",
      "Crime Victim Assist",
      "Assault & Trauma Assist",
      "Emergency Medical Services"
    ],
    funeralCover: "5000.00",
    isActive: true
  },
  {
    name: "PROSPER", 
    description: "Comprehensive protection with significant funeral and accidental death cover, plus family income benefits.",
    price: "550.00",
    activationPoints: 7500,
    features: [
      "Funeral Assist",
      "Family Income Benefit: R5,000 x6",
      "EMS Assist",
      "Legal Assist",
      "Repatriation Cover",
      "Celebrate Life", 
      "24/7 Nurse On-Call",
      "Virtual GP Assistant",
      "Medical Second Opinion",
      "Lawyer Assist",
      "Crime Victim Assist",
      "Assault & Trauma Assist",
      "Emergency Medical Services"
    ],
    funeralCover: "10000.00",
    accidentalDeathCover: "20000.00",
    familyIncomeBenefit: "5000.00",
    familyIncomeMonths: 6,
    isActive: true
  },
  {
    name: "PRESTIGE",
    description: "Premium protection with substantial coverage amounts and enhanced legal support for comprehensive peace of mind.",
    price: "695.00",
    activationPoints: 10000,
    features: [
      "Funeral Assist",
      "Family Income Benefit: R5,000 x6", 
      "EMS Assist",
      "Legal Assist",
      "Repatriation Cover",
      "Celebrate Life",
      "24/7 Nurse On-Call",
      "Virtual GP Assistant",
      "Medical Second Opinion",
      "Crime Victim Assist",
      "Assault & Trauma Assist", 
      "Emergency Medical Services",
      "Lawyer Assist"
    ],
    funeralCover: "15000.00",
    accidentalDeathCover: "50000.00",
    familyIncomeBenefit: "5000.00",
    familyIncomeMonths: 6,
    isActive: true
  },
  {
    name: "PINNACLE",
    description: "Ultimate protection with maximum coverage amounts and full legal assistance for complete lifestyle security.",
    price: "825.00", 
    activationPoints: 12500,
    features: [
      "Funeral Assist",
      "Family Income Benefit: R5,000 x6",
      "EMS Assist", 
      "Legal Assist",
      "Lawyer Assist",
      "Repatriation Cover",
      "Celebrate Life",
      "24/7 Nurse On-Call",
      "Virtual GP Assistant",
      "Medical Second Opinion",
      "Crime Victim Assist",
      "Assault & Trauma Assist",
      "Emergency Medical Services"
    ],
    funeralCover: "20000.00",
    accidentalDeathCover: "100000.00", 
    familyIncomeBenefit: "5000.00",
    familyIncomeMonths: 6,
    isActive: true
  }
];

const digitalProducts = [
  {
    name: "Business Planning Templates",
    description: "Complete business plan templates and financial models to help you start and grow your business effectively.",
    category: "Business Templates",
    price: "299.00",
    fileUrl: "https://example.com/downloads/business-planning-templates.zip",
    fileName: "business-planning-templates.zip",
    imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
    isActive: true
  },
  {
    name: "Marketing Materials Pack", 
    description: "Professional marketing templates and graphics to enhance your brand presence and customer engagement.",
    category: "Marketing",
    price: "199.00",
    fileUrl: "https://example.com/downloads/marketing-materials-pack.zip",
    fileName: "marketing-materials-pack.zip", 
    imageUrl: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
    isActive: true
  },
  {
    name: "Legal Documents Suite",
    description: "Essential business contracts and agreements to protect your business and streamline operations.",
    category: "Legal",
    price: "399.00",
    fileUrl: "https://example.com/downloads/legal-documents-suite.zip",
    fileName: "legal-documents-suite.zip",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250", 
    isActive: true
  }
];

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...");
    
    // Seed lifestyle products
    for (const product of lifestyleProducts) {
      try {
        await storage.createLifestyleProduct(product);
        console.log(`Created lifestyle product: ${product.name}`);
      } catch (error) {
        console.log(`Lifestyle product ${product.name} may already exist, skipping...`);
      }
    }
    
    // Seed digital products  
    for (const product of digitalProducts) {
      try {
        await storage.createDigitalProduct(product);
        console.log(`Created digital product: ${product.name}`);
      } catch (error) {
        console.log(`Digital product ${product.name} may already exist, skipping...`);
      }
    }
    
    console.log("Database seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}
