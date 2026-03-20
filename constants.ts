import { RadioInfo } from './types';

export interface ExtendedRadioInfo extends RadioInfo {
  frequency: string;
  slogan: string;
  location: string;
  promoter: string;
  tvStreamUrl: string;
}

export const RADIO_DATA: ExtendedRadioInfo = {
  name: "Al Houda Media",
  logo: "https://raw.githubusercontent.com/sadekhinformatique/RADIO-AL-HOUDA-/main/logo al houda média.png",
  streamUrl: "https://radioiqrabf-1.ice.infomaniak.ch/radioiqra-bf-128.mp3",
  tvStreamUrl: "https://radioiqrabf-1.radiohls.infomaniak.com/radioiqrabf-1/manifest.m3u8",
  description: "Le premier groupe de média de confession musulmane au Burkina Faso. Radio, Télévision et Digital.",
  frequency: "98.5 FM",
  slogan: "Sur le Saint Coran et la Sounnah du Prophète.",
  location: "Ouagadougou, Burkina Faso",
  promoter: "Groupe Al Houda Media"
};

export const COLORS = {
  GREEN: "#009E49",
  RED: "#EF2B2D",
  YELLOW: "#FCD116",
  DARK: "#111111"
};
