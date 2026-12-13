"use client";

import { VenueWeatherWidget } from "./VenueWeatherWidget";

export function StarfireWeatherWidget() {
  return (
    <VenueWeatherWidget
      title="Tukwila / Starfire Field Conditions"
      subtitle="14800 Starfire Way"
      lat={47.4694}
      lng={-122.2489}
    />
  );
}
