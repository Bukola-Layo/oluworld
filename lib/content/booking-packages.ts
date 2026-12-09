export type PackageTier = {
  name: string;
  price: string;
  note?: string;
  features: string[];
  highlighted?: boolean;
};

export type PackageGroup = {
  id: string;
  title: string;
  subtitle: string;
  tiers: PackageTier[];
  footnote?: string;
};

export const BOOKING_PACKAGES: PackageGroup[] = [
  {
    id: "portraits",
    title: "Portrait Sessions",
    subtitle: "Birthdays, lifestyle, maternity & family portraits (per outfit/look).",
    tiers: [
      {
        name: "Lagos Portrait",
        price: "₦120,000",
        note: "Per person / outfit",
        features: ["40 mins session", "5 edited images", "Consultation & planning", "Studio or on-location session", "High-resolution online gallery delivery"],
      },
      {
        name: "Lagos Family",
        price: "₦180,000",
        note: "Per outfit",
        features: ["1 hour session", "8 edited images", "Family/group portraits", "Studio or on-location session", "High-resolution online gallery delivery"],
      },
      {
        name: "Ibadan Portrait",
        price: "₦70,000",
        note: "Per person / outfit",
        features: ["40 mins session", "5 edited images", "Consultation & planning", "Studio or on-location session", "High-resolution online gallery delivery"],
      },
      {
        name: "Ibadan Family",
        price: "₦120,000",
        note: "3–5 people / outfit",
        features: ["1 hour session", "8 edited images", "Family/group portraits", "Studio or on-location session", "High-resolution online gallery delivery"],
      },
    ],
    footnote: "Portrait delivery takes 5–10 days after image selection. Extra edited images: ₦15,000 each. 80% upfront secures booking.",
  },
  {
    id: "wedding",
    title: "Wedding Investment",
    subtitle: "Timeless wedding coverage with professional storytelling.",
    tiers: [
      {
        name: "Standard",
        price: "₦650,000",
        note: "1 day (2 days: ₦950,000)",
        features: ["2 professional photographers", "Full event coverage", "Professionally retouched images", "Secure online download link (6 months)"],
      },
      {
        name: "Gold",
        price: "₦1,250,000",
        note: "1 day (2 days: ₦1,550,000)",
        features: ["Pre-wedding session (2 outfits)", "2 professional photographers", "2 framed enlargements (16\" × 20\")", "Luxury synthetic photobook (12\" × 24\")", "Customized calendar & mini photobook", "Private online gallery (6 months)"],
        highlighted: true,
      },
      {
        name: "Premium",
        price: "₦1,750,000",
        note: "1 day (2 days: ₦2,250,000)",
        features: ["Pre-wedding session (3 outfits)", "2 professional photographers", "2 framed enlargements (20\" × 24\")", "Synthetic photobook (12\" × 32\") with case", "Same-day edit", "Flash drive + online gallery (6 months)"],
      },
      {
        name: "Platinum",
        price: "₦3,400,000",
        note: "1 day (2 days: ₦3,900,000)",
        features: ["Pre-wedding session (4 outfits)", "3 professional photographers", "4 framed enlargements (24\" × 36\")", "Premium photobooks + parent albums", "Wedding portraits photobook (18\" × 24\")", "Same-day edit + flash drive & online gallery"],
      },
    ],
    footnote: "A 40% non-refundable deposit secures your wedding date. Custom add-ons (extra day, frames, albums, after-party, etc.) are available.",
  },
  {
    id: "birthday",
    title: "Birthday Packages",
    subtitle: "Photography coverage for birthday celebrations.",
    tiers: [
      { name: "Soft Click", price: "₦600,000", features: ["2 professional photographers", "300+ edited photos", "Online gallery / Google Drive delivery", "Delivery within 10 days"] },
      { name: "Standard", price: "₦850,000", features: ["2 professional photographers", "300+ color-enhanced images", "12\" × 24\" photobook (40 pages)", "Online gallery delivery (within 15 days)"] },
      { name: "Ivory", price: "₦1,050,000", features: ["2 photographers + assistant", "400+ color-enhanced images", "12\" × 32\" synthetic photobook (50 pages)", "Customized briefcase, calendar & online gallery"], highlighted: true },
      { name: "Premium", price: "₦1,500,000", features: ["3 professional photographers", "3 digital cameras", "All color-enhanced images", "12\" × 36\" synthetic photobook (50 pages)", "Online gallery / Google Drive delivery"] },
      { name: "VVIP", price: "₦1,800,000", features: ["3 photographers + light assistant", "All images edited (flash drive + drive link)", "Two photobooks (12\" × 32\" & 12\" × 24\")", "Acrylic briefcase, wall calendar & throw pillow", "After-party bonus coverage"] },
    ],
    footnote: "Hotel accommodation for out-of-town events may be required. Final deliverables depend on selected package.",
  },
  {
    id: "burial",
    title: "Celebration of Life",
    subtitle: "Respectful coverage for burial and memorial events.",
    tiers: [
      { name: "Soft Click", price: "₦750,000", features: ["2 professional photographers", "400+ edited photos", "Online gallery / Google Drive delivery", "Delivery within 10 days"] },
      { name: "Standard", price: "₦1,000,000", features: ["2 professional photographers", "350+ color-enhanced images", "12\" × 24\" photobook (40 pages)", "Online gallery delivery (within 15 days)"] },
      { name: "Ivory", price: "₦1,350,000", features: ["2 photographers + assistant", "400+ color-enhanced images", "12\" × 32\" synthetic photobook (50 pages)", "Customized briefcase, calendar & online gallery"], highlighted: true },
      { name: "Premium", price: "₦1,700,000", features: ["3 professional photographers", "3 digital cameras", "All color-enhanced images", "12\" × 36\" synthetic photobook (50 pages)", "Online gallery / Google Drive delivery"] },
      { name: "VVIP", price: "₦2,100,000", features: ["3 photographers + light assistant", "All images edited (flash drive + drive link)", "Two photobooks (12\" × 32\" & 12\" × 24\")", "Acrylic briefcase, wall calendar & throw pillow", "After-party bonus coverage"] },
    ],
    footnote: "Hotel accommodation for out-of-town events may be required. Videography and add-ons are available on request.",
  },
];
