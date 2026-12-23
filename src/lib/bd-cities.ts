import type { DeliveryZone } from "@/lib/contracts";

export interface BdCityOption {
  name: string;
  division: string;
  zone: DeliveryZone;
}

export const BD_CITIES: BdCityOption[] = [
  { name: "Dhaka", division: "Dhaka", zone: "inside_dhaka" },
  { name: "Chattogram", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Sylhet", division: "Sylhet", zone: "outside_dhaka" },
  { name: "Rajshahi", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Khulna", division: "Khulna", zone: "outside_dhaka" },
  { name: "Barishal", division: "Barishal", zone: "outside_dhaka" },
  { name: "Rangpur", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Mymensingh", division: "Mymensingh", zone: "outside_dhaka" },
  { name: "Gazipur", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Narayanganj", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Cumilla", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Cox's Bazar", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Bogura", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Jashore", division: "Khulna", zone: "outside_dhaka" },
  { name: "Bagerhat", division: "Khulna", zone: "outside_dhaka" },
  { name: "Bandarban", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Barguna", division: "Barishal", zone: "outside_dhaka" },
  { name: "Bhola", division: "Barishal", zone: "outside_dhaka" },
  { name: "Brahmanbaria", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Chandpur", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Chapainawabganj", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Chuadanga", division: "Khulna", zone: "outside_dhaka" },
  { name: "Dinajpur", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Faridpur", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Feni", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Gaibandha", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Gopalganj", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Habiganj", division: "Sylhet", zone: "outside_dhaka" },
  { name: "Jamalpur", division: "Mymensingh", zone: "outside_dhaka" },
  { name: "Jhalokati", division: "Barishal", zone: "outside_dhaka" },
  { name: "Jhenaidah", division: "Khulna", zone: "outside_dhaka" },
  { name: "Joypurhat", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Khagrachhari", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Kishoreganj", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Kurigram", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Kushtia", division: "Khulna", zone: "outside_dhaka" },
  { name: "Lakshmipur", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Lalmonirhat", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Madaripur", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Magura", division: "Khulna", zone: "outside_dhaka" },
  { name: "Manikganj", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Meherpur", division: "Khulna", zone: "outside_dhaka" },
  { name: "Moulvibazar", division: "Sylhet", zone: "outside_dhaka" },
  { name: "Munshiganj", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Naogaon", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Narail", division: "Khulna", zone: "outside_dhaka" },
  { name: "Narsingdi", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Natore", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Netrokona", division: "Mymensingh", zone: "outside_dhaka" },
  { name: "Nilphamari", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Noakhali", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Pabna", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Panchagarh", division: "Rangpur", zone: "outside_dhaka" },
  { name: "Patuakhali", division: "Barishal", zone: "outside_dhaka" },
  { name: "Pirojpur", division: "Barishal", zone: "outside_dhaka" },
  { name: "Rajbari", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Rangamati", division: "Chattogram", zone: "outside_dhaka" },
  { name: "Satkhira", division: "Khulna", zone: "outside_dhaka" },
  { name: "Shariatpur", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Sherpur", division: "Mymensingh", zone: "outside_dhaka" },
  { name: "Sirajganj", division: "Rajshahi", zone: "outside_dhaka" },
  { name: "Sunamganj", division: "Sylhet", zone: "outside_dhaka" },
  { name: "Tangail", division: "Dhaka", zone: "outside_dhaka" },
  { name: "Thakurgaon", division: "Rangpur", zone: "outside_dhaka" },
];

export function resolveZoneForCity(cityName: string): DeliveryZone {
  const normalized = cityName.trim().toLowerCase();
  if (normalized === "dhaka" || normalized === "dhaka city") {
    return "inside_dhaka";
  }
  return "outside_dhaka";
}
