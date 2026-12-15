import { AE, AU, AW, BR, CA, CW, DE, GB, GD, GY, IN, KN, LC, MX, NL, PA, QA, SR, TT, US, VE } from "country-flag-icons/react/3x2";
import type { FlagComponent } from "country-flag-icons/react/3x2";

export type AtlasCountry = {
  code: string;
  name: string;
  capital: string;
  Flag: FlagComponent;
};

/** The 21 countries on Mandeep's globe. SVG flags, because Windows doesn't draw flag emoji. */
export const ATLAS: AtlasCountry[] = [
  { code: "IN", name: "India", capital: "New Delhi", Flag: IN },
  { code: "TT", name: "Trinidad & Tobago", capital: "Port of Spain", Flag: TT },
  { code: "AU", name: "Australia", capital: "Canberra", Flag: AU },
  { code: "US", name: "United States", capital: "Washington, D.C.", Flag: US },
  { code: "CA", name: "Canada", capital: "Ottawa", Flag: CA },
  { code: "MX", name: "Mexico", capital: "Mexico City", Flag: MX },
  { code: "PA", name: "Panama", capital: "Panama City", Flag: PA },
  { code: "CW", name: "Curaçao", capital: "Willemstad", Flag: CW },
  { code: "AW", name: "Aruba", capital: "Oranjestad", Flag: AW },
  { code: "VE", name: "Venezuela", capital: "Caracas", Flag: VE },
  { code: "GY", name: "Guyana", capital: "Georgetown", Flag: GY },
  { code: "SR", name: "Suriname", capital: "Paramaribo", Flag: SR },
  { code: "BR", name: "Brazil", capital: "Brasília", Flag: BR },
  { code: "GD", name: "Grenada", capital: "St. George's", Flag: GD },
  { code: "LC", name: "Saint Lucia", capital: "Castries", Flag: LC },
  { code: "KN", name: "St Kitts & Nevis", capital: "Basseterre", Flag: KN },
  { code: "GB", name: "United Kingdom", capital: "London", Flag: GB },
  { code: "NL", name: "Netherlands", capital: "Amsterdam", Flag: NL },
  { code: "DE", name: "Germany", capital: "Berlin", Flag: DE },
  { code: "QA", name: "Qatar", capital: "Doha", Flag: QA },
  { code: "AE", name: "United Arab Emirates", capital: "Abu Dhabi", Flag: AE },
];
