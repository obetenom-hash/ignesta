export type StylistLite = {
  id: string;
  name: string;
  bio: string;
  imageUrl: string;
  phone: string;
  email: string;
};

export type ServiceWithStylists = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  category: string;
  imageUrl: string | null;
  stylists: StylistLite[];
};

/** A selected service with its chosen stylist, before date/time is picked. */
export type SelectedItem = {
  serviceId: string;
  serviceName: string;
  serviceImageUrl: string | null;
  price: number;
  durationMinutes: number;
  stylistId: string; // a real stylist id, or "any"
  stylistName: string; // display label chosen during stylist step
};

/** A selected item with its computed position in the back-to-back chain. */
export type ResolvedItem = SelectedItem & {
  date: string;
  startTime: string;
  endTime: string;
};
