export type EquipmentImage = {
  src: string;
  alt: string;
  credit: string;
  licence: string;
  sourcePage: string;
};

const images: Array<{ match: RegExp; image: EquipmentImage }> = [
  {
    match: /^tejas(?:\s|$)|^lca tejas/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL%20Tejas.jpg?width=1200",
      alt: "HAL Tejas light combat aircraft at Aero India",
      credit: "Rahuldevnath",
      licence: "CC BY 3.0",
      sourcePage: "https://commons.wikimedia.org/wiki/File:HAL_Tejas.jpg",
    },
  },
  {
    match: /^su-30mki$/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/Su-30MKI.jpg?width=1200",
      alt: "Indian Air Force Su-30MKI performing a low-speed pass",
      credit: "Sanil Nath",
      licence: "CC BY 4.0",
      sourcePage: "https://commons.wikimedia.org/wiki/File:Su-30MKI.jpg",
    },
  },
  {
    match: /^ins vikrant$/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/INS%20Vikrant%20and%20tanker%20at%20sea.jpg?width=1200",
      alt: "INS Vikrant operating at sea",
      credit: "Government of India",
      licence: "Government Open Data Licence - India",
      sourcePage: "https://commons.wikimedia.org/wiki/File:INS_Vikrant_and_tanker_at_sea.jpg",
    },
  },
  {
    match: /kalvari/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/INS%20Kalvari.jpg?width=1200",
      alt: "INS Kalvari submarine",
      credit: "Indian Navy",
      licence: "CC BY-SA (see source page)",
      sourcePage: "https://commons.wikimedia.org/wiki/File:INS_Kalvari.jpg",
    },
  },
  {
    match: /t-90.*bhishma|bhishma/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/T-90-Bhisma.jpg?width=1200",
      alt: "Indian Army T-90 Bhishma main battle tank",
      credit: "Ministry of Defence, India",
      licence: "Government of India work; reuse terms on source page",
      sourcePage: "https://commons.wikimedia.org/wiki/File:T-90-Bhisma.jpg",
    },
  },
  {
    match: /^arjun(?:\s|$)/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/Arjun%20Tank.jpg?width=1200",
      alt: "Indian Army Arjun main battle tank",
      credit: "Hemantphoto79",
      licence: "CC BY-SA 3.0",
      sourcePage: "https://commons.wikimedia.org/wiki/File:Arjun_Tank.jpg",
    },
  },
  {
    match: /bmp-2|sarath/i,
    image: {
      src: "https://commons.wikimedia.org/wiki/Special:FilePath/Indian%20Army%20BMP-2.jpg?width=1200",
      alt: "Indian Army BMP-2 Sarath infantry fighting vehicle",
      credit: "Flickr user cell105",
      licence: "CC BY 2.0",
      sourcePage: "https://commons.wikimedia.org/wiki/File:Indian_Army_BMP-2.jpg",
    },
  },
];

export function getEquipmentImage(platform: string): EquipmentImage | null {
  return images.find(({ match }) => match.test(platform))?.image ?? null;
}
