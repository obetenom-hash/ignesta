import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type ServiceSeed = {
  category: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl?: string;
  isFeatured?: boolean;
};

// Extracted from "Ignesta Service Menu Price List.docx". Prices are as listed
// (values marked "From" in the source are stored as the base price). Duration
// is not in the source document — durations below are salon-typical estimates
// and can be adjusted per service in the admin dashboard.
const SERVICES: ServiceSeed[] = [
  // Consultation Services
  {
    category: "Consultation Services",
    name: "Hair & Scalp Consultation",
    description:
      "A personalised assessment of your hair and scalp, including discussion of your hair history, concerns, goals and recommended care routine.",
    price: 3000,
    durationMinutes: 30,
  },
  {
    category: "Consultation Services",
    name: "Hair Extension Consultation",
    description:
      "A consultation to discuss your desired extension or sew-in style, assess your hair, and determine the most suitable installation method for you.",
    price: 3000,
    durationMinutes: 30,
  },
  {
    category: "Consultation Services",
    name: "Chemical Service Consultation",
    description:
      "A pre-service assessment to evaluate your hair's condition, discuss your desired result and determine the most appropriate chemical service for your hair.",
    price: 3000,
    durationMinutes: 30,
  },

  // Hair Health Services
  {
    category: "Hair Health Services",
    name: "Scalp Detox",
    description:
      "A deep cleansing treatment that helps remove excess oil, product buildup and impurities from the scalp and hair.",
    price: 8000,
    durationMinutes: 45,
  },
  {
    category: "Hair Health Services",
    name: "Moisture Treatment",
    description:
      "An intensive conditioning treatment designed to restore moisture, softness and manageability to dry or dehydrated hair.",
    price: 12000,
    durationMinutes: 60,
  },
  {
    category: "Hair Health Services",
    name: "Protein Treatment",
    description:
      "A strengthening treatment for weakened hair that helps improve resilience and reduce breakage.",
    price: 15000,
    durationMinutes: 60,
  },
  {
    category: "Hair Health Services",
    name: "Bond Repair Treatment",
    description:
      "A restorative treatment designed for damaged hair to help strengthen and improve the condition of the hair fibre.",
    price: 20000,
    durationMinutes: 75,
  },
  {
    category: "Hair Health Services",
    name: "Heat Damage Recovery",
    description:
      "A restorative treatment for hair affected by excessive heat styling, focused on conditioning, strengthening and preventing further damage.",
    price: 18000,
    durationMinutes: 60,
  },
  {
    category: "Hair Health Services",
    name: "Post-Chemical Recovery",
    description:
      "Intensive restorative care for hair following chemical services such as relaxing, texturizing or colouring.",
    price: 20000,
    durationMinutes: 75,
  },

  // Wash Services
  {
    category: "Wash Services",
    name: "Essential Wash",
    description:
      "A basic cleansing and conditioning service that prepares the hair for styling or maintenance. Includes detangling, shampooing, conditioning and blow-drying.",
    price: 3000,
    durationMinutes: 30,
  },
  {
    category: "Wash Services",
    name: "Wash for Braids",
    description:
      "A gentle cleansing service for braided hair, helping to refresh the scalp and hair without removing the braids.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Wash Services",
    name: "Wash for Locs",
    description:
      "A thorough cleansing service designed to refresh the scalp and locs while maintaining the integrity of the locs.",
    price: 4000,
    durationMinutes: 30,
  },
  {
    category: "Wash Services",
    name: "Signature Wash Day Experience",
    description:
      "A complete wash-day experience including hair loosening, detangling, shampooing, deep conditioning, blow-drying, trimming when necessary, a scalp and shoulder massage, and installation of a simple hairstyle such as cornrows.",
    price: 10000,
    durationMinutes: 90,
  },

  // Natural Hair Styling
  {
    category: "Natural Hair Styling",
    name: "Silk Press",
    description:
      "A smooth, heat-styled finish that transforms natural hair into a sleek, silky look.",
    price: 18000,
    durationMinutes: 90,
    imageUrl: "/gallery/014d998d-c398-4626-bef6-4462decbf535.webp",
    isFeatured: true,
  },
  {
    category: "Natural Hair Styling",
    name: "Cornrows",
    description:
      "Neat, low-manipulation cornrow styling suitable for simple everyday looks.",
    price: 2000,
    durationMinutes: 20,
  },
  {
    category: "Natural Hair Styling",
    name: "Wash & Go",
    description:
      "Defines the natural curl pattern for a fresh, defined and naturally textured finish.",
    price: 15000,
    durationMinutes: 60,
  },
  {
    category: "Natural Hair Styling",
    name: "Finger Coils",
    description:
      "Individual curls are shaped around the finger to create a defined, coiled finish.",
    price: 15000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Two-Strand Twists",
    description:
      "Hair is divided into sections and twisted in pairs for a simple, versatile natural style.",
    price: 5000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Mini Twists",
    description:
      "Smaller two-strand twists designed for a fuller, longer-lasting natural hairstyle.",
    price: 7000,
    durationMinutes: 150,
  },
  {
    category: "Natural Hair Styling",
    name: "Mini Braids",
    description:
      "Small individual braids that provide a neat, versatile and long-lasting natural style.",
    price: 7000,
    durationMinutes: 150,
  },
  {
    category: "Natural Hair Styling",
    name: "Flat Twists",
    description: "Hair is twisted close to the scalp to create a neat, defined style.",
    price: 7000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Twist-Out",
    description:
      "Two-strand twists are unravelled to create a soft, defined and textured finish.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Natural Hair Styling",
    name: "Braid-Out",
    description:
      "Braids are unravelled to create defined waves and texture throughout the hair.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Natural Hair Styling",
    name: "Bantu Knots",
    description:
      "Hair is sectioned and wrapped into compact knots for a distinctive natural hairstyle.",
    price: 7000,
    durationMinutes: 60,
  },
  {
    category: "Natural Hair Styling",
    name: "Bantu Knot-Out",
    description:
      "Bantu knots are unravelled to create defined curls and a voluminous finish.",
    price: 10000,
    durationMinutes: 45,
  },
  {
    category: "Natural Hair Styling",
    name: "Flexi Rod Set",
    description:
      "Hair is wrapped around flexible rods to create defined curls without direct heat.",
    price: 12000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Perm Rod Set",
    description:
      "Hair is wrapped around perm rods to create defined curls with added shape and volume.",
    price: 12000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Roller Set",
    description:
      "Hair is set on rollers to create smooth curls, volume and a polished finish.",
    price: 10000,
    durationMinutes: 75,
  },
  {
    category: "Natural Hair Styling",
    name: "Curlformers Set",
    description: "Hair is styled using Curlformers to create uniform, defined curls.",
    price: 22000,
    durationMinutes: 120,
  },
  {
    category: "Natural Hair Styling",
    name: "African Threading",
    description: "Hair is sectioned and wrapped with thread to stretch and style the hair.",
    price: 7000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "High Puff Styling",
    description: "Hair is gathered into a high puff for a simple, polished natural look.",
    price: 7000,
    durationMinutes: 30,
  },
  {
    category: "Natural Hair Styling",
    name: "Low Puff Styling",
    description: "Hair is gathered into a low puff for an elegant and understated look.",
    price: 7000,
    durationMinutes: 30,
  },
  {
    category: "Natural Hair Styling",
    name: "Afro Styling",
    description: "The natural texture is shaped and styled into a full, defined afro.",
    price: 8000,
    durationMinutes: 45,
  },
  {
    category: "Natural Hair Styling",
    name: "Natural Hair Updo",
    description: "A customised updo created to suit your hair, occasion and desired look.",
    price: 20000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Crown/Halo Braid",
    description:
      "A braid is styled around the head to create an elegant crown or halo effect.",
    price: 18000,
    durationMinutes: 90,
  },
  {
    category: "Natural Hair Styling",
    name: "Bridal Natural Styling",
    description: "Bespoke natural hair styling designed for your bridal look and special day.",
    price: 70000,
    durationMinutes: 180,
    imageUrl: "/gallery/29fe47d6-d1c4-4852-8d6a-16688c37178b.webp",
    isFeatured: true,
  },

  // Braiding Styles
  {
    category: "Braiding Styles",
    name: "Cornrows (Braided)",
    description:
      "Hair is braided close to the scalp in clean, defined sections to create a variety of simple or intricate designs.",
    price: 8000,
    durationMinutes: 120,
  },
  {
    category: "Braiding Styles",
    name: "Stitch Braids",
    description:
      "Clean, defined feed-in style braids created with precise horizontal partings for a sleek finish.",
    price: 10000,
    durationMinutes: 150,
  },
  {
    category: "Braiding Styles",
    name: "Fulani Braids",
    description:
      "A combination of cornrows and individual braids inspired by traditional Fulani-inspired styling.",
    price: 12000,
    durationMinutes: 150,
  },
  {
    category: "Braiding Styles",
    name: "Knotless Braids",
    description: "Lightweight individual braids created without a traditional knot at the base.",
    price: 15000,
    durationMinutes: 240,
    imageUrl: "/gallery/07a0f10e-9ab3-46d5-8210-2c27b055ec3c.webp",
    isFeatured: true,
  },
  {
    category: "Braiding Styles",
    name: "Box Braids",
    description: "Individual three-strand braids created in square or customised sections.",
    price: 12000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Boho Braids",
    description:
      "Braids combined with loose curls or waves for a soft, textured and bohemian finish.",
    price: 18000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Tribal Braids",
    description:
      "Decorative braided styles combining different braid patterns, sections and details.",
    price: 28000,
    durationMinutes: 300,
  },
  {
    category: "Braiding Styles",
    name: "Lemonade Braids",
    description:
      "Side-swept cornrow and braid patterns styled for a distinctive, sculpted look.",
    price: 12000,
    durationMinutes: 180,
  },
  {
    category: "Braiding Styles",
    name: "Goddess Braids",
    description: "Braids incorporating loose or curly strands for a fuller, softer finish.",
    price: 20000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Senegalese Twists",
    description: "Smooth, rope-like two-strand twists created for a neat and polished finish.",
    price: 15000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Passion Twists",
    description: "Textured, bohemian-style twists with a soft and distinctive finish.",
    price: 15000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Spring Twists",
    description: "Lightweight, springy twists with a textured and voluminous appearance.",
    price: 15000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Marley Twists",
    description: "Twists created with textured extension hair for a natural, fuller appearance.",
    price: 15000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Butterfly Locs",
    description: "Distressed, textured faux locs with a soft, bohemian appearance.",
    price: 18000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Faux Locs",
    description: "Extension hair is wrapped to create the appearance of traditional locs.",
    price: 15000,
    durationMinutes: 240,
  },
  {
    category: "Braiding Styles",
    name: "Soft Locs",
    description: "Lightweight, flexible faux locs with a soft and natural-looking finish.",
    price: 35000,
    durationMinutes: 300,
    imageUrl: "/gallery/0a5e22a3-a284-416a-9fca-88d5a9553dd6.webp",
  },
  {
    category: "Braiding Styles",
    name: "Invisible Loc Braids",
    description:
      "A braid-and-extension technique designed to create a seamless loc-inspired appearance.",
    price: 35000,
    durationMinutes: 300,
  },

  // Loc Services (Microlocs Installation and Loc Extensions omitted — priced only
  // as "Consultation Required" in the source with no fixed rate to import)
  {
    category: "Loc Services",
    name: "Starter Locs",
    description:
      "Creation of new locs using a suitable technique based on your hair type, density, length and desired loc size.",
    price: 15000,
    durationMinutes: 180,
  },
  {
    category: "Loc Services",
    name: "Loc Maintenance",
    description:
      "Routine maintenance to retighten, neaten and maintain the structure and appearance of your locs.",
    price: 12000,
    durationMinutes: 90,
  },
  {
    category: "Loc Services",
    name: "Interlocking",
    description:
      "A maintenance technique that secures new growth by interlocking the loc at the root.",
    price: 7000,
    durationMinutes: 60,
  },
  {
    category: "Loc Services",
    name: "Palm Rolling",
    description:
      "A traditional loc maintenance technique that uses the palms to smooth and shape the locs.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Loc Services",
    name: "Loc Detox",
    description:
      "A deep cleansing treatment designed to help remove buildup, residue and impurities from the locs and scalp.",
    price: 10000,
    durationMinutes: 45,
  },
  {
    category: "Loc Services",
    name: "Loc Styling",
    description: "Styling and finishing of mature locs into a neat and creative look.",
    price: 3000,
    durationMinutes: 45,
  },
  {
    category: "Loc Services",
    name: "Loc Repair",
    description:
      "Reinforcement and restoration of weak, thinning, broken or damaged locs. Priced per loc.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Loc Services",
    name: "Loc Colour",
    description:
      "Professional colouring service for locs, including colour application and appropriate aftercare.",
    price: 10000,
    durationMinutes: 90,
  },
  {
    category: "Loc Services",
    name: "Instant Locs",
    description:
      "Creation of locs using an instant-locking technique for clients who want to begin their loc journey with established-looking locs.",
    price: 20000,
    durationMinutes: 180,
  },
  {
    category: "Loc Services",
    name: "Annual Loc Health Assessment",
    description:
      "A comprehensive yearly assessment of the scalp, roots and locs to identify areas requiring attention and help maintain healthy, sustainable locs.",
    price: 20000,
    durationMinutes: 60,
  },

  // Chemical Services
  {
    category: "Chemical Services",
    name: "Virgin Relaxer",
    description:
      "A first-time relaxing service for natural hair to create a smoother, more manageable texture.",
    price: 10000,
    durationMinutes: 90,
  },
  {
    category: "Chemical Services",
    name: "Relaxer Retouch",
    description: "Application of relaxer to new growth while protecting previously relaxed hair.",
    price: 7000,
    durationMinutes: 75,
  },
  {
    category: "Chemical Services",
    name: "Texturizer",
    description:
      "A chemical service that loosens the natural curl pattern while retaining some of the hair's natural texture and movement.",
    price: 25000,
    durationMinutes: 120,
  },
  {
    category: "Chemical Services",
    name: "Jheri Curl",
    description:
      "A chemical texture service that creates a soft, defined curl pattern with a moisturised, glossy finish.",
    price: 35000,
    durationMinutes: 150,
  },

  // Hair Colour (Colour Correction omitted — "Consultation Required", no fixed rate)
  {
    category: "Hair Colour",
    name: "Virgin Hair Colour",
    description: "Colour application on hair that has not previously been chemically coloured.",
    price: 15000,
    durationMinutes: 120,
  },
  {
    category: "Hair Colour",
    name: "Full Hair Colour",
    description: "All-over colour application to refresh or transform the overall colour of the hair.",
    price: 15000,
    durationMinutes: 120,
  },
  {
    category: "Hair Colour",
    name: "Root Touch-Up",
    description: "Colour application to the new growth area to refresh and maintain an existing colour.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Hair Colour",
    name: "Highlights",
    description: "Selected strands of hair are lightened to create dimension, brightness and contrast.",
    price: 20000,
    durationMinutes: 120,
  },
  {
    category: "Hair Colour",
    name: "Lowlights",
    description: "Selected strands are coloured darker to add depth and dimension to the hair.",
    price: 20000,
    durationMinutes: 120,
  },
  {
    category: "Hair Colour",
    name: "Face-Framing Highlights",
    description:
      "Strategically placed lighter pieces around the face to brighten and enhance the overall look.",
    price: 20000,
    durationMinutes: 60,
  },
  {
    category: "Hair Colour",
    name: "Grey Coverage",
    description:
      "Colour service designed to blend or cover visible grey hair while maintaining a natural-looking finish.",
    price: 7000,
    durationMinutes: 60,
  },
  {
    category: "Hair Colour",
    name: "Bleach",
    description: "Lightening of the hair.",
    price: 8000,
    durationMinutes: 60,
  },
  {
    category: "Hair Colour",
    name: "Bleach & Tone",
    description: "Lightening of the hair followed by toning to achieve the desired blonde or colour.",
    price: 20000,
    durationMinutes: 120,
  },

  // Extensions & Sew-Ins (Tape-In Extensions omitted — "Consultation Required")
  {
    category: "Extensions & Sew-Ins",
    name: "Classic Sew-In",
    description:
      "A traditional weave installation where extensions are sewn onto a prepared foundation for a secure, versatile finish.",
    price: 15000,
    durationMinutes: 150,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Closure Sew-In",
    description: "A sew-in installation using a closure to create a natural-looking parting and hairline.",
    price: 15000,
    durationMinutes: 150,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Frontal Sew-In",
    description:
      "A sew-in installation using a frontal to create a more versatile, natural-looking hairline and styling options.",
    price: 30000,
    durationMinutes: 180,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "U-Part Sew-In",
    description:
      "A sew-in installation that leaves a section of your natural hair out to blend with the extensions.",
    price: 15000,
    durationMinutes: 120,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Flip-Over Sew-In",
    description:
      "A versatile sew-in that allows the extensions to be styled without a visible closure or frontal.",
    price: 20000,
    durationMinutes: 150,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Invisible Sew-In",
    description: "A discreet extension installation designed to create a seamless, natural-looking finish.",
    price: 35000,
    durationMinutes: 180,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Installation",
    description: "Professional installation of a wig for a secure, polished and natural-looking finish.",
    price: 30000,
    durationMinutes: 90,
    imageUrl: "/gallery/1278a72f-dae9-413d-b8a8-025e119d65de.webp",
    isFeatured: true,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Glueless Wig Installation",
    description: "A secure wig installation without adhesive, allowing for easy removal and wear.",
    price: 5000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Frontal Wig Installation",
    description: "Professional installation of a frontal wig with attention to the hairline and overall finish.",
    price: 30000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Closure Wig Installation",
    description: "Professional installation of a closure wig for a neat and natural-looking finish.",
    price: 18000,
    durationMinutes: 75,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Removal",
    description: "Careful removal of an installed wig while minimising unnecessary tension on the natural hair.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Revamp",
    description: "Refreshing and restyling a previously worn wig to restore its appearance and manageability.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Washing",
    description: "Gentle cleansing and conditioning of your wig to remove buildup and refresh the hair.",
    price: 7000,
    durationMinutes: 45,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Styling",
    description: "Styling of your wig to achieve your desired curls, waves, straight finish or other look.",
    price: 5000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Customization",
    description:
      "Personalised preparation of a wig, including adjustments and styling to create a more natural and comfortable fit.",
    price: 20000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Colouring",
    description: "Professional colour application to transform or refresh the colour of your wig.",
    price: 25000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Wig Repair",
    description: "Restoration of damaged or worn areas of a wig to improve its appearance and usability.",
    price: 12000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Clip-In Installation",
    description: "Professional placement and styling of clip-in extensions for added volume, length or versatility.",
    price: 10000,
    durationMinutes: 45,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Half-Up Half-Down",
    description: "A versatile extension hairstyle combining an elevated upper section with hair flowing freely below.",
    price: 15000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Sleek Ponytail",
    description: "A polished ponytail style designed for a smooth, sleek and elegant finish.",
    price: 7000,
    durationMinutes: 45,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Curly Ponytail",
    description: "A ponytail styled with curls or waves for a fuller and more textured finish.",
    price: 10000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Braided Ponytail",
    description: "A ponytail finished with a braided design for a neat and stylish look.",
    price: 8000,
    durationMinutes: 60,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Bridal Ponytail",
    description: "A customised, elegant ponytail designed specifically for bridal and special-occasion styling.",
    price: 40000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Traditional Quick Weave",
    description: "A quick extension installation using a prepared foundation for a stylish and efficient finish.",
    price: 10000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Closure Quick Weave",
    description: "A quick weave installation using a closure for a more natural-looking parting.",
    price: 12000,
    durationMinutes: 90,
  },
  {
    category: "Extensions & Sew-Ins",
    name: "Invisible Part Quick Weave",
    description: "A quick weave designed to create a natural-looking part without a visible closure.",
    price: 12000,
    durationMinutes: 90,
  },

  // Extension Maintenance (Reinstallation omitted — "Quote Required")
  {
    category: "Extension Maintenance",
    name: "Sew-In Tightening",
    description: "Adjustment of a loose sew-in to restore a secure and comfortable fit.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Extension Maintenance",
    name: "Sew-In Refresh",
    description:
      "A maintenance service to refresh the installation, including basic cleansing, conditioning and restyling where appropriate.",
    price: 12000,
    durationMinutes: 60,
  },
  {
    category: "Extension Maintenance",
    name: "Sew-In Removal",
    description: "Careful removal of a sew-in installation while minimising unnecessary tension on the natural hair.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Extension Maintenance",
    name: "Extension Washing",
    description: "Gentle cleansing and conditioning of installed extensions to refresh the hair and scalp.",
    price: 5000,
    durationMinutes: 30,
  },
  {
    category: "Extension Maintenance",
    name: "Extension Deep Conditioning",
    description:
      "An intensive conditioning treatment designed to restore softness, moisture and manageability to extensions.",
    price: 12000,
    durationMinutes: 45,
  },
  {
    category: "Extension Maintenance",
    name: "Track Replacement",
    description: "Replacement of loose or damaged extension tracks to restore the integrity of the installation.",
    price: 10000,
    durationMinutes: 45,
  },
];

async function main() {
  // Idempotent: clear dependent rows first so re-running the seed doesn't duplicate data.
  await prisma.booking.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.stylist.deleteMany();
  await prisma.service.deleteMany();

  const passwordHash = await bcrypt.hash("Ignesta@2026", 10);
  await prisma.admin.upsert({
    where: { email: "admin@ignesta.com" },
    update: {},
    create: {
      email: "admin@ignesta.com",
      passwordHash,
      name: "Ignesta Admin",
    },
  });

  // Business hours: one row per weekday (0 = Sunday ... 6 = Saturday). The admin
  // dashboard edits these in place, so they must exist before first use — the
  // public footer and booking slot logic assume all 7 rows are present.
  // 0 = Sunday, 1 = Monday (closed), 2-6 = Tue-Sat.
  const BUSINESS_HOURS = [
    { dayOfWeek: 0, isOpen: true, openTime: "12:00", closeTime: "18:00" },
    { dayOfWeek: 1, isOpen: false, openTime: null, closeTime: null },
    { dayOfWeek: 2, isOpen: true, openTime: "08:30", closeTime: "18:00" },
    { dayOfWeek: 3, isOpen: true, openTime: "08:30", closeTime: "18:00" },
    { dayOfWeek: 4, isOpen: true, openTime: "08:30", closeTime: "18:00" },
    { dayOfWeek: 5, isOpen: true, openTime: "08:30", closeTime: "18:00" },
    { dayOfWeek: 6, isOpen: true, openTime: "08:30", closeTime: "18:00" },
  ];
  for (const row of BUSINESS_HOURS) {
    await prisma.businessHours.upsert({
      where: { dayOfWeek: row.dayOfWeek },
      update: {},
      create: row,
    });
  }

  await prisma.service.createMany({ data: SERVICES });
  const allServices = await prisma.service.findMany();
  // Every service's category is covered by exactly one stylist below so no
  // service is ever left without a bookable stylist.
  const byCategory = (categories: string[]) =>
    allServices.filter((s) => categories.includes(s.category)).map((s) => ({ id: s.id }));

  await prisma.stylist.create({
    data: {
      name: "Amara Johnson",
      bio: "Amara has over 10 years of experience specializing in protective styling and braid artistry.",
      imageUrl: "/media/woman-showcasing-sisterlocks-portrait.jpeg",
      phone: "0901 666 0209",
      email: "amara@ignesta.com",
      isActive: true,
      services: {
        connect: byCategory(["Natural Hair Styling", "Braiding Styles", "Extension Maintenance"]),
      },
    },
  });

  await prisma.stylist.create({
    data: {
      name: "Zola Reid",
      bio: "Zola is a certified loctician known for meticulous loc installs and maintenance.",
      imageUrl: "/media/model-wearing-structured-white-jacket.jpeg",
      phone: "0901 666 0209",
      email: "zola@ignesta.com",
      isActive: true,
      services: {
        connect: byCategory([
          "Loc Services",
          "Wash Services",
          "Hair Health Services",
          "Consultation Services",
        ]),
      },
    },
  });

  await prisma.stylist.create({
    data: {
      name: "Nia Carter",
      bio: "Nia blends modern techniques with natural hair health, specializing in silk presses, colour and extensions.",
      imageUrl: "/media/woman-showcasing-sisterlocks-portrait.jpeg",
      phone: "0901 666 0209",
      email: "nia@ignesta.com",
      isActive: true,
      services: {
        connect: byCategory(["Chemical Services", "Hair Colour", "Extensions & Sew-Ins"]),
      },
    },
  });

  await prisma.product.createMany({
    data: [
      {
        name: "Nourishing Curl Cream",
        slug: "nourishing-curl-cream",
        description:
          "A lightweight, moisture-rich cream that defines curls while taming frizz for all-day hold.",
        price: 8500,
        stock: 50,
        category: "Styling",
        imageUrl: "/media/cream-swiped-on-rock.jpeg",
        ingredients: "Shea butter, coconut oil, aloe vera, vitamin E",
        usageDirections:
          "Apply a coin-sized amount to damp hair, sectioning as needed. Rake through with fingers or a wide-tooth comb, then style as usual. Use daily or as needed to refresh curls.",
        isFeatured: true,
      },
      {
        name: "Restorative Hair Oil",
        slug: "restorative-hair-oil",
        description:
          "A blend of botanical oils formulated to strengthen strands and promote a healthy scalp.",
        price: 9500,
        stock: 40,
        category: "Treatment",
        imageUrl: "/media/oil-mixing-with-white-cream.jpeg",
        ingredients: "Jojoba oil, castor oil, rosemary extract, argan oil",
        usageDirections:
          "Warm a few drops between palms and massage into the scalp 2-3 times per week. Can also be applied to ends to seal in moisture after styling.",
        isFeatured: true,
      },
      {
        name: "Hydrating Shampoo Bar",
        slug: "hydrating-shampoo-bar",
        description:
          "A sulfate-free cleansing bar that gently removes buildup while preserving natural moisture.",
        price: 6000,
        stock: 60,
        category: "Cleanse",
        imageUrl: "/media/glass-bottle-on-marble-surface.jpeg",
        ingredients: "Coconut-derived surfactants, glycerin, oat extract",
        usageDirections:
          "Lather directly onto wet hair and scalp, massaging gently for 30-60 seconds. Rinse thoroughly and follow with conditioner. Store on a draining dish between uses.",
        isFeatured: false,
      },
      {
        name: "Silk Wrap Bonnet",
        slug: "silk-wrap-bonnet",
        description: "A pure silk bonnet designed to protect styles overnight and reduce breakage.",
        price: 7500,
        stock: 75,
        category: "Accessories",
        imageUrl: "/media/glass-bottle-on-marble-surface.jpeg",
        ingredients: "100% mulberry silk",
        usageDirections:
          "Gather hair loosely and cover completely before bed, adjusting the elastic band for a secure but gentle fit. Hand wash in cold water and air dry.",
        isFeatured: true,
      },
    ],
  });

  await prisma.review.createMany({
    data: [
      {
        clientName: "Danielle W.",
        rating: 5,
        reviewText:
          "Ignesta transformed how I care for my natural hair. My braids have never looked so polished and lasted so long!",
        clientImageUrl: "/media/woman-showcasing-sisterlocks-portrait.jpeg",
        isFeatured: true,
      },
      {
        clientName: "Michelle A.",
        rating: 5,
        reviewText:
          "The sisterlocks retwist was flawless and the salon atmosphere is pure luxury. Worth every minute.",
        clientImageUrl: "/media/model-wearing-structured-white-jacket.jpeg",
        isFeatured: true,
      },
      {
        clientName: "Renee T.",
        rating: 5,
        reviewText:
          "I bought the curl cream after my appointment and it's now a permanent part of my routine. Incredible quality.",
        clientImageUrl: "/media/woman-showcasing-sisterlocks-portrait.jpeg",
        isFeatured: true,
      },
    ],
  });

  console.log(`Seed complete. Imported ${SERVICES.length} services.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
