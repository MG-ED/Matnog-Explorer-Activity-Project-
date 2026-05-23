import { ImageSourcePropType } from "react-native";

export interface CampusPlace {
  id: string;
  title: string;
  description: string;
  fullDescription: string;
  image: ImageSourcePropType;
  hours: string;
  facilities: string[];
  color?: string;
}

export const CAMPUS_PLACES: CampusPlace[] = [
  {
    id: "1",
    title: "Anahawan Island",
    description: "Island Getaway",
    fullDescription:
      "Anahawan Island is a pristine paradise in Matnog, Sorsogon, featuring white sandy shores, crystal-clear waters, and vibrant coral reefs. A perfect destination for snorkeling, island hopping, and unwinding amidst untouched natural beauty.",
    image: require("@/assets/matnogpicture/Anahawan Island.jpg"),
    hours: "Open daily · 6:00 AM – 6:00 PM\nBoat rides available at the port",
    facilities: ["Boat Rentals", "Snorkeling", "Picnic Area", "Swimming"],
    color: "#0EA5E9",
  },
  {
    id: "2",
    title: "Calantas Lighthouse",
    description: "Heritage Site",
    fullDescription:
      "The Calantas Lighthouse stands as a proud sentinel overlooking the sea straits of Matnog. Built during the Spanish colonial era, this historic lighthouse offers panoramic views of the surrounding islands and is a beloved landmark of the town.",
    image: require("@/assets/matnogpicture/Calantas Lighthouse.jpg"),
    hours: "Open daily · 7:00 AM – 5:00 PM\nGuided tours available",
    facilities: ["Viewing Deck", "Photography", "Historical Tour"],
    color: "#F59E0B",
  },
  {
    id: "3",
    title: "Calintaan Cave",
    description: "Natural Wonder",
    fullDescription:
      "Calintaan Cave is a stunning limestone cavern nestled in the hills of Matnog. Its dramatic stalactite and stalagmite formations create an otherworldly atmosphere, drawing spelunkers and nature enthusiasts from across the region.",
    image: require("@/assets/matnogpicture/Calintaan Cave.jpg"),
    hours: "Open daily · 8:00 AM – 4:00 PM\nGuide required for entry",
    facilities: ["Guided Tours", "Cave Trekking", "Photography", "Lighting"],
    color: "#8B5CF6",
  },
  {
    id: "4",
    title: "Juag Lagoon Fish Sanctuary",
    description: "Marine Reserve",
    fullDescription:
      "The Juag Lagoon Marine Fish Sanctuary is a thriving marine ecosystem protected by the local community. Its calm, mangrove-fringed lagoon is home to diverse fish species and serves as both a conservation area and an eco-tourism destination.",
    image: require("@/assets/matnogpicture/Juag Lagoon Fish Sanctuary.jpg"),
    hours: "Open daily · 6:00 AM – 5:00 PM\nFishing restrictions in effect",
    facilities: [
      "Kayaking",
      "Bird Watching",
      "Eco-Tour",
      "Mangrove Walk",
      "Fishing",
    ],
    color: "#10B981",
  },
  {
    id: "5",
    title: "Tikling Island",
    description: "Island Escape",
    fullDescription:
      "Tikling Island is a secluded gem in the San Bernardino Strait, known for its powdery white beaches and emerald waters. It is a favorite stop for ferry passengers crossing to Samar and a haven for beach lovers seeking quiet solitude.",
    image: require("@/assets/matnogpicture/Tikling Island.jpg"),
    hours:
      "Open daily · 6:00 AM – 6:00 PM\nAccessible by boat from Matnog Port",
    facilities: ["Beach Swimming", "Camping", "Snorkeling", "Boat Rides"],
    color: "#06B6D4",
  },
  {
    id: "6",
    title: "Subic Beach",
    description: "Scenic Beach",
    fullDescription:
      "Subic Beach in Matnog is a laid-back coastal stretch famous for its dark volcanic sand and lively local atmosphere. The beach offers stunning sunsets, fresh seafood, and a glimpse into the authentic coastal life of Sorsogon.",
    image: require("@/assets/matnogpicture/subic.jpg"),
    hours: "Open daily · All hours\nBest visited at sunrise and sunset",
    facilities: [
      "Beach Volleyball",
      "Seafood Stalls",
      "Sunset Viewing",
      "Swimming",
    ],
    color: "#EF4444",
  },
];
