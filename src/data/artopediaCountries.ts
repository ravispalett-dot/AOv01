import { ARTOPEDIA_BASE_PATH } from './artopediaVolumesCore.ts';

export type UNGeoRegion = 'Africa' | 'Americas' | 'Asia' | 'Europe' | 'Oceania';

export type CountryUNStatus = 'un-member-state' | 'un-observer-state';

export type DependentEntityStatus =
  | 'dependent-territory'
  | 'special-administrative-region'
  | 'associated-state'
  | 'other-geographic-entity';

export interface ArtopediaCountryRecord {
  id: string;
  officialName: string;
  commonName: string;
  slug: string;
  iso2: string;
  iso3: string;
  unStatus: CountryUNStatus;
  unRegion: UNGeoRegion;
  subregion: string;
  capital: string;
  languages: string[];
  geographicDescription: string;
  flag: string;
  profileUrl: string;
  researchStatus: 'Directory Profile Indexed — Country Art Research Pending';
}

export interface ArtopediaGeographicEntityRecord {
  id: string;
  officialName: string;
  commonName: string;
  slug: string;
  iso2: string;
  iso3: string;
  entityStatus: DependentEntityStatus;
  statusLabel: string;
  unRegion: UNGeoRegion;
  subregion: string;
  capitalOrCenter: string;
  languages: string[];
  geographicDescription: string;
  flag: string;
  profileUrl: string;
  researchStatus: 'Directory Profile Indexed — Regional Art Research Pending';
}

export const ARTOPEDIA_COUNTRIES_BASE_PATH = `${ARTOPEDIA_BASE_PATH}/countries`;
export const ARTOPEDIA_TERRITORIES_BASE_PATH = `${ARTOPEDIA_BASE_PATH}/territories`;

export const UN_GEO_REGIONS: UNGeoRegion[] = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
];

export const DEPENDENT_ENTITY_STATUS_LABELS: Record<DependentEntityStatus, string> = {
  'dependent-territory': 'Dependent Territory',
  'special-administrative-region': 'Special Administrative Region',
  'associated-state': 'Self-Governing Associated State',
  'other-geographic-entity': 'Other Geographic Entity',
};

const toSlug = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Compute standard Unicode flag emoji deterministically from ISO 3166-1 alpha-2 code */
export const iso2ToFlagEmoji = (iso2: string): string => {
  const code = iso2.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return '🏳️';
  return String.fromCodePoint(
    0x1f1e6 + (code.charCodeAt(0) - 65),
    0x1f1e6 + (code.charCodeAt(1) - 65)
  );
};

export const getArtopediaCountryPath = (slug: string): string =>
  `${ARTOPEDIA_COUNTRIES_BASE_PATH}/${slug}`;

export const getArtopediaTerritoryPath = (slug: string): string =>
  `${ARTOPEDIA_TERRITORIES_BASE_PATH}/${slug}`;

/**
 * Compact tuple format for the conventional 195-state research scope:
 * [commonName, officialName, iso2, iso3, unRegion, subregion, capital, languages[], geoBrief, unStatus?]
 */
type RawCountryTuple = [
  string,
  string,
  string,
  string,
  UNGeoRegion,
  string,
  string,
  string[],
  string,
  CountryUNStatus?
];

const RAW_195_STATES: RawCountryTuple[] = [
  // A (11)
  ['Afghanistan', 'Afghanistan', 'AF', 'AFG', 'Asia', 'Southern Asia', 'Kabul', ['Pashto', 'Dari'], 'Landlocked mountainous country positioned at the crossroads of Central and Southern Asia.'],
  ['Albania', 'Republic of Albania', 'AL', 'ALB', 'Europe', 'Southern Europe', 'Tirana', ['Albanian'], 'Balkan republic on the Adriatic and Ionian coasts of Southeastern Europe.'],
  ['Algeria', 'People’s Democratic Republic of Algeria', 'DZ', 'DZA', 'Africa', 'Northern Africa', 'Algiers', ['Arabic', 'Tamazight'], 'Largest country in Africa by area, spanning the Mediterranean coast, Atlas Mountains, and Sahara.'],
  ['Andorra', 'Principality of Andorra', 'AD', 'AND', 'Europe', 'Southern Europe', 'Andorra la Vella', ['Catalan'], 'Landlocked microstate nestled in the eastern Pyrenees mountains between France and Spain.'],
  ['Angola', 'Republic of Angola', 'AO', 'AGO', 'Africa', 'Middle Africa', 'Luanda', ['Portuguese', 'Umbundu', 'Kimbundu', 'Kikongo'], 'South-central African nation bordered by the Atlantic Ocean, savanna highlands, and coastal basins.'],
  ['Antigua and Barbuda', 'Antigua and Barbuda', 'AG', 'ATG', 'Americas', 'Caribbean', 'Saint John’s', ['English'], 'Twin-island sovereign state in the Leeward Islands of the eastern Caribbean Sea.'],
  ['Argentina', 'Argentine Republic', 'AR', 'ARG', 'Americas', 'South America', 'Buenos Aires', ['Spanish'], 'Expansive South American republic stretching from the subtropical north and Andes to Patagonia.'],
  ['Armenia', 'Republic of Armenia', 'AM', 'ARM', 'Asia', 'Western Asia', 'Yerevan', ['Armenian'], 'Landlocked highland republic located in the South Caucasus region of Western Asia.'],
  ['Australia', 'Commonwealth of Australia', 'AU', 'AUS', 'Oceania', 'Australia and New Zealand', 'Canberra', ['English', 'Aboriginal & Torres Strait Islander languages'], 'Continental nation encompassing mainland Australia, Tasmania, and surrounding Indian and Pacific islands.'],
  ['Austria', 'Republic of Austria', 'AT', 'AUT', 'Europe', 'Western Europe', 'Vienna', ['German'], 'Landlocked Alpine republic situated in Central and Western Europe along the Danube basin.'],
  ['Azerbaijan', 'Republic of Azerbaijan', 'AZ', 'AZE', 'Asia', 'Western Asia', 'Baku', ['Azerbaijani'], 'Caspian-coast republic situated at the intersection of Eastern Europe and Western Asia.'],

  // B (17)
  ['Bahamas', 'Commonwealth of the Bahamas', 'BS', 'BHS', 'Americas', 'Caribbean', 'Nassau', ['English'], 'Archipelagic state comprising more than 700 islands and cays in the western Atlantic Ocean.'],
  ['Bahrain', 'Kingdom of Bahrain', 'BH', 'BHR', 'Asia', 'Western Asia', 'Manama', ['Arabic'], 'Island kingdom situated in the Persian Gulf off the northeastern coast of the Arabian Peninsula.'],
  ['Bangladesh', 'People’s Republic of Bangladesh', 'BD', 'BGD', 'Asia', 'Southern Asia', 'Dhaka', ['Bengali'], 'Riverine South Asian nation shaped by the fertile Ganges-Brahmaputra-Meghna delta on the Bay of Bengal.'],
  ['Barbados', 'Barbados', 'BB', 'BRB', 'Americas', 'Caribbean', 'Bridgetown', ['English'], 'Easternmost coral-limestone island republic in the Lesser Antilles of the Caribbean.'],
  ['Belarus', 'Republic of Belarus', 'BY', 'BLR', 'Europe', 'Eastern Europe', 'Minsk', ['Belarusian', 'Russian'], 'Landlocked Eastern European republic characterized by low-lying plains, forests, and wetlands.'],
  ['Belgium', 'Kingdom of Belgium', 'BE', 'BEL', 'Europe', 'Western Europe', 'Brussels', ['Dutch', 'French', 'German'], 'Low Countries kingdom bordering the North Sea between France, Germany, Luxembourg, and the Netherlands.'],
  ['Belize', 'Belize', 'BZ', 'BLZ', 'Americas', 'Central America', 'Belmopan', ['English', 'Spanish', 'Kriol'], 'Central American coastal nation along the Caribbean Sea known for its barrier reef and forested interior.'],
  ['Benin', 'Republic of Benin', 'BJ', 'BEN', 'Africa', 'Western Africa', 'Porto-Novo', ['French', 'Fon', 'Yoruba'], 'West African republic extending north from the Bight of Benin toward the Niger River basin.'],
  ['Bhutan', 'Kingdom of Bhutan', 'BT', 'BTN', 'Asia', 'Southern Asia', 'Thimphu', ['Dzongkha'], 'Landlocked Himalayan kingdom bordered by China to the north and India to the south.'],
  ['Bolivia', 'Plurinational State of Bolivia', 'BO', 'BOL', 'Americas', 'South America', 'Sucre / La Paz', ['Spanish', 'Quechua', 'Aymara', 'Guarani'], 'Landlocked South American state spanning the high Andean Altiplano, valleys, and Amazonian lowlands.'],
  ['Bosnia and Herzegovina', 'Bosnia and Herzegovina', 'BA', 'BIH', 'Europe', 'Southern Europe', 'Sarajevo', ['Bosnian', 'Croatian', 'Serbian'], 'Mountainous Balkan country in Southeastern Europe crossed by the Dinaric Alps and Sava tributaries.'],
  ['Botswana', 'Republic of Botswana', 'BW', 'BWA', 'Africa', 'Southern Africa', 'Gaborone', ['English', 'Setswana'], 'Landlocked Southern African republic defined by the Kalahari Desert and the Okavango Delta.'],
  ['Brazil', 'Federative Republic of Brazil', 'BR', 'BRA', 'Americas', 'South America', 'Brasília', ['Portuguese'], 'Largest country in South America, spanning the Amazon rainforest, coastal highlands, and Atlantic seaboard.'],
  ['Brunei', 'Brunei Darussalam', 'BN', 'BRN', 'Asia', 'South-Eastern Asia', 'Bandar Seri Begawan', ['Malay', 'English'], 'Coastal sultanate located on the northern shore of the island of Borneo facing the South China Sea.'],
  ['Bulgaria', 'Republic of Bulgaria', 'BG', 'BGR', 'Europe', 'Eastern Europe', 'Sofia', ['Bulgarian'], 'Southeastern European republic bordered by the Black Sea, Danube River, and Balkan mountain ranges.'],
  ['Burkina Faso', 'Burkina Faso', 'BF', 'BFA', 'Africa', 'Western Africa', 'Ouagadougou', ['Mossi', 'Fula', 'Dioula', 'French'], 'Landlocked Sahelian country in West Africa situated across savanna plateaus.'],
  ['Burundi', 'Republic of Burundi', 'BI', 'BDI', 'Africa', 'Eastern Africa', 'Gitega', ['Kirundi', 'French', 'English'], 'Landlocked Great Lakes nation bordered by Lake Tanganyika, Rwanda, Tanzania, and DR Congo.'],

  // C (18)
  ['Cabo Verde', 'Republic of Cabo Verde', 'CV', 'CPV', 'Africa', 'Western Africa', 'Praia', ['Portuguese', 'Cabo Verdean Creole'], 'Volcanic archipelago of ten islands located in the central Atlantic Ocean off West Africa.'],
  ['Cambodia', 'Kingdom of Cambodia', 'KH', 'KHM', 'Asia', 'South-Eastern Asia', 'Phnom Penh', ['Khmer'], 'Mainland Southeast Asian kingdom shaped by the Mekong River plains and Tonlé Sap lake basin.'],
  ['Cameroon', 'Republic of Cameroon', 'CM', 'CMR', 'Africa', 'Middle Africa', 'Yaoundé', ['French', 'English'], 'Central African nation spanning coastal rainforests, volcanic highlands, and northern Sahelian plains.'],
  ['Canada', 'Canada', 'CA', 'CAN', 'Americas', 'Northern America', 'Ottawa', ['English', 'French', 'Indigenous languages'], 'Second-largest country by area, stretching across northern North America from the Atlantic to the Pacific and Arctic.'],
  ['Central African Republic', 'Central African Republic', 'CF', 'CAF', 'Africa', 'Middle Africa', 'Bangui', ['Sango', 'French'], 'Landlocked equatorial nation positioned in the interior basin of Central Africa.'],
  ['Chad', 'Republic of Chad', 'TD', 'TCD', 'Africa', 'Middle Africa', 'N’Djamena', ['Arabic', 'French'], 'Landlocked north-central African state stretching from the Sahara to the Lake Chad basin.'],
  ['Chile', 'Republic of Chile', 'CL', 'CHL', 'Americas', 'South America', 'Santiago', ['Spanish'], 'Long narrow South American country running between the Andes Mountains and the Pacific Ocean.'],
  ['China', 'People’s Republic of China', 'CN', 'CHN', 'Asia', 'Eastern Asia', 'Beijing', ['Mandarin Chinese', 'Regional & ethnic languages'], 'Vast East Asian republic encompassing river plains, plateaus, deserts, mountain ranges, and Pacific coastline.'],
  ['Colombia', 'Republic of Colombia', 'CO', 'COL', 'Americas', 'South America', 'Bogotá', ['Spanish'], 'Northwestern South American republic bordering both the Caribbean Sea and the Pacific Ocean across the Andes.'],
  ['Comoros', 'Union of the Comoros', 'KM', 'COM', 'Africa', 'Eastern Africa', 'Moroni', ['Comorian', 'Arabic', 'French'], 'Volcanic archipelago nation located in the Mozambique Channel of the western Indian Ocean.'],
  ['Congo', 'Republic of the Congo', 'CG', 'COG', 'Africa', 'Middle Africa', 'Brazzaville', ['French', 'Lingala', 'Kituba'], 'Equatorial Central African republic bordering the Atlantic coast and the Congo River basin.'],
  ['Costa Rica', 'Republic of Costa Rica', 'CR', 'CRI', 'Americas', 'Central America', 'San José', ['Spanish'], 'Central American isthmus republic framed by Caribbean and Pacific coastlines and volcanic cordilleras.'],
  ['Côte d’Ivoire', 'Republic of Côte d’Ivoire', 'CI', 'CIV', 'Africa', 'Western Africa', 'Yamoussoukro', ['French', 'Baoulé', 'Dioula', 'Bété'], 'West African republic on the Gulf of Guinea spanning coastal lagoons, forests, and northern savannas.'],
  ['Croatia', 'Republic of Croatia', 'HR', 'HRV', 'Europe', 'Southern Europe', 'Zagreb', ['Croatian'], 'Central and Southeastern European republic defined by its long Dalmatian Adriatic coastline and islands.'],
  ['Cuba', 'Republic of Cuba', 'CU', 'CUB', 'Americas', 'Caribbean', 'Havana', ['Spanish'], 'Largest island republic in the Caribbean, situated at the confluence of the Gulf of Mexico and Atlantic.'],
  ['Cyprus', 'Republic of Cyprus', 'CY', 'CYP', 'Asia', 'Western Asia', 'Nicosia', ['Greek', 'Turkish'], 'Eastern Mediterranean island republic located south of Anatolia and west of the Levant.'],
  ['Czechia', 'Czech Republic', 'CZ', 'CZE', 'Europe', 'Eastern Europe', 'Prague', ['Czech'], 'Landlocked Central European republic formed by the historic regions of Bohemia, Moravia, and Silesia.'],
  ['Democratic Republic of the Congo', 'Democratic Republic of the Congo', 'CD', 'COD', 'Africa', 'Middle Africa', 'Kinshasa', ['French', 'Lingala', 'Swahili', 'Kikongo', 'Tshiluba'], 'Vast Central African republic anchored by the equatorial Congo River rainforest basin.'],

  // D (4)
  ['Denmark', 'Kingdom of Denmark', 'DK', 'DNK', 'Europe', 'Northern Europe', 'Copenhagen', ['Danish'], 'Nordic kingdom spanning the Jutland peninsula and over 400 islands between the North and Baltic seas.'],
  ['Djibouti', 'Republic of Djibouti', 'DJ', 'DJI', 'Africa', 'Eastern Africa', 'Djibouti', ['Arabic', 'French', 'Somali', 'Afar'], 'Horn of Africa nation situated on the Bab el-Mandeb strait linking the Red Sea and Gulf of Aden.'],
  ['Dominica', 'Commonwealth of Dominica', 'DM', 'DMA', 'Americas', 'Caribbean', 'Roseau', ['English', 'Dominican Creole'], 'Mountainous volcanic island state in the Windward Islands of the eastern Caribbean.'],
  ['Dominican Republic', 'Dominican Republic', 'DO', 'DOM', 'Americas', 'Caribbean', 'Santo Domingo', ['Spanish'], 'Caribbean republic occupying the eastern two-thirds of the island of Hispaniola.'],

  // E (8)
  ['Ecuador', 'Republic of Ecuador', 'EC', 'ECU', 'Americas', 'South America', 'Quito', ['Spanish', 'Kichwa', 'Shuar'], 'Andean republic straddling the equator across Pacific coast, sierra highlands, Amazonia, and the Galápagos.'],
  ['Egypt', 'Arab Republic of Egypt', 'EG', 'EGY', 'Africa', 'Northern Africa', 'Cairo', ['Arabic'], 'Transcontinental nation uniting northeastern Africa and the Sinai Peninsula along the Nile River valley.'],
  ['El Salvador', 'Republic of El Salvador', 'SV', 'SLV', 'Americas', 'Central America', 'San Salvador', ['Spanish'], 'Compact volcanic Pacific-coast republic in Central America bordered by Guatemala and Honduras.'],
  ['Equatorial Guinea', 'Republic of Equatorial Guinea', 'GQ', 'GNQ', 'Africa', 'Middle Africa', 'Malabo', ['Spanish', 'French', 'Portuguese'], 'Central African state comprising mainland Río Muni and volcanic Gulf of Guinea islands including Bioko.'],
  ['Eritrea', 'State of Eritrea', 'ER', 'ERI', 'Africa', 'Eastern Africa', 'Asmara', ['Tigrinya', 'Arabic', 'English'], 'Northeast African country bordering the Red Sea along the Horn of Africa.'],
  ['Estonia', 'Republic of Estonia', 'EE', 'EST', 'Europe', 'Northern Europe', 'Tallinn', ['Estonian'], 'Baltic republic in Northern Europe spanning mainland lowlands and more than 2,000 coastal islands.'],
  ['Eswatini', 'Kingdom of Eswatini', 'SZ', 'SWZ', 'Africa', 'Southern Africa', 'Mbabane / Lobamba', ['Swazi', 'English'], 'Landlocked Southern African kingdom bordered by South Africa and Mozambique.'],
  ['Ethiopia', 'Federal Democratic Republic of Ethiopia', 'ET', 'ETH', 'Africa', 'Eastern Africa', 'Addis Ababa', ['Amharic', 'Oromo', 'Tigrinya', 'Somali', 'Afar'], 'Landlocked highland nation in the Horn of Africa bisected by the Great Rift Valley.'],

  // F (3)
  ['Fiji', 'Republic of Fiji', 'FJ', 'FJI', 'Oceania', 'Melanesia', 'Suva', ['English', 'Fijian', 'Fiji Hindi'], 'South Pacific archipelagic republic of more than 300 islands centered on Viti Levu and Vanua Levu.'],
  ['Finland', 'Republic of Finland', 'FI', 'FIN', 'Europe', 'Northern Europe', 'Helsinki', ['Finnish', 'Swedish', 'Sámi'], 'Nordic republic of forests, archipelagos, and tens of thousands of glacial lakes in Northern Europe.'],
  ['France', 'French Republic', 'FR', 'FRA', 'Europe', 'Western Europe', 'Paris', ['French'], 'Western European republic extending from the English Channel and Atlantic Ocean to the Alps and Mediterranean.'],

  // G (11)
  ['Gabon', 'Gabonese Republic', 'GA', 'GAB', 'Africa', 'Middle Africa', 'Libreville', ['French', 'Fang', 'Myene'], 'Atlantic-facing equatorial Central African republic covered extensively by dense tropical rainforest.'],
  ['Gambia', 'Republic of the Gambia', 'GM', 'GMB', 'Africa', 'Western Africa', 'Banjul', ['English', 'Mandinka', 'Wolof', 'Fula'], 'Compact West African republic following the lower course of the Gambia River to the Atlantic coast.'],
  ['Georgia', 'Georgia', 'GE', 'GEO', 'Asia', 'Western Asia', 'Tbilisi', ['Georgian'], 'Transcontinental country on the Black Sea coast framed by the Greater and Lesser Caucasus mountains.'],
  ['Germany', 'Federal Republic of Germany', 'DE', 'DEU', 'Europe', 'Western Europe', 'Berlin', ['German'], 'Central and Western European federal republic spanning the North and Baltic lowlands to the Bavarian Alps.'],
  ['Ghana', 'Republic of Ghana', 'GH', 'GHA', 'Africa', 'Western Africa', 'Accra', ['English', 'Akan', 'Ewe', 'Ga', 'Dagbani'], 'West African coastal republic on the Gulf of Guinea traversed by the Volta River basin.'],
  ['Greece', 'Hellenic Republic', 'GR', 'GRC', 'Europe', 'Southern Europe', 'Athens', ['Greek'], 'Mediterranean republic occupying the southern Balkan peninsula and thousands of Aegean and Ionian islands.'],
  ['Grenada', 'Grenada', 'GD', 'GRD', 'Americas', 'Caribbean', 'Saint George’s', ['English'], 'Volcanic island nation in the southeastern Caribbean comprising Grenada, Carriacou, and Petite Martinique.'],
  ['Guatemala', 'Republic of Guatemala', 'GT', 'GTM', 'Americas', 'Central America', 'Guatemala City', ['Spanish', 'Mayan languages'], 'Central American country uniting volcanic highlands, Petén lowlands, and Pacific and Caribbean coasts.'],
  ['Guinea', 'Republic of Guinea', 'GN', 'GIN', 'Africa', 'Western Africa', 'Conakry', ['French', 'Fula', 'Maninka', 'Susu'], 'West African coastal republic containing the headwaters of the Niger, Senegal, and Gambia rivers.'],
  ['Guinea-Bissau', 'Republic of Guinea-Bissau', 'GW', 'GNB', 'Africa', 'Western Africa', 'Bissau', ['Portuguese', 'Crioulo'], 'Low-lying West African coastal nation encompassing river estuaries and the Bijagós archipelago.'],
  ['Guyana', 'Co-operative Republic of Guyana', 'GY', 'GUY', 'Americas', 'South America', 'Georgetown', ['English', 'Guyanese Creole'], 'Northeastern South American republic bordering the Atlantic Ocean and the Guiana Shield rainforests.'],

  // H (3 UN + 1 Observer)
  ['Haiti', 'Republic of Haiti', 'HT', 'HTI', 'Americas', 'Caribbean', 'Port-au-Prince', ['Haitian Creole', 'French'], 'Mountainous Caribbean republic occupying the western third of the island of Hispaniola.'],
  ['Holy See', 'Holy See (Vatican City State)', 'VA', 'VAT', 'Europe', 'Southern Europe', 'Vatican City', ['Italian', 'Latin'], 'Sovereign city-state enclave within Rome, Italy; permanent UN Observer State.', 'un-observer-state'],
  ['Honduras', 'Republic of Honduras', 'HN', 'HND', 'Americas', 'Central America', 'Tegucigalpa', ['Spanish'], 'Central American republic bordered by the Caribbean Sea to the north and the Gulf of Fonseca to the south.'],
  ['Hungary', 'Hungary', 'HU', 'HUN', 'Europe', 'Eastern Europe', 'Budapest', ['Hungarian'], 'Landlocked Central European republic situated across the Carpathian Basin and Danube plains.'],

  // I (8)
  ['Iceland', 'Iceland', 'IS', 'ISL', 'Europe', 'Northern Europe', 'Reykjavík', ['Icelandic'], 'Volcanic North Atlantic island republic positioned astride the Mid-Atlantic Ridge near the Arctic Circle.'],
  ['India', 'Republic of India', 'IN', 'IND', 'Asia', 'Southern Asia', 'New Delhi', ['Hindi', 'English', '22 Scheduled Languages'], 'Subcontinental South Asian republic spanning the Himalayas, Indo-Gangetic plains, Deccan plateau, and Indian Ocean coasts.'],
  ['Indonesia', 'Republic of Indonesia', 'ID', 'IDN', 'Asia', 'South-Eastern Asia', 'Jakarta', ['Indonesian', 'Regional languages'], 'World’s largest archipelagic state, spanning more than 17,000 islands between the Indian and Pacific oceans.'],
  ['Iran', 'Islamic Republic of Iran', 'IR', 'IRN', 'Asia', 'Southern Asia', 'Tehran', ['Persian'], 'Mountainous plateau republic bridging Western, Central, and Southern Asia between the Caspian Sea and Persian Gulf.'],
  ['Iraq', 'Republic of Iraq', 'IQ', 'IRQ', 'Asia', 'Western Asia', 'Baghdad', ['Arabic', 'Kurdish'], 'Western Asian republic shaped by the historic Tigris and Euphrates alluvial plains of Mesopotamia.'],
  ['Ireland', 'Ireland', 'IE', 'IRL', 'Europe', 'Northern Europe', 'Dublin', ['Irish', 'English'], 'North Atlantic island republic occupying most of the island of Ireland west of Great Britain.'],
  ['Israel', 'State of Israel', 'IL', 'ISR', 'Asia', 'Western Asia', 'Jerusalem', ['Hebrew', 'Arabic'], 'Eastern Mediterranean country located at the southwestern edge of the Levant in Western Asia.'],
  ['Italy', 'Italian Republic', 'IT', 'ITA', 'Europe', 'Southern Europe', 'Rome', ['Italian'], 'Southern European peninsula republic extending into the central Mediterranean alongside Sicily and Sardinia.'],

  // J (3)
  ['Jamaica', 'Jamaica', 'JM', 'JAM', 'Americas', 'Caribbean', 'Kingston', ['English', 'Jamaican Patois'], 'Mountainous Greater Antilles island nation located south of Cuba in the Caribbean Sea.'],
  ['Japan', 'Japan', 'JP', 'JPN', 'Asia', 'Eastern Asia', 'Tokyo', ['Japanese'], 'East Asian island archipelago spanning Honshu, Hokkaido, Kyushu, Shikoku, and Ryukyu island chains.'],
  ['Jordan', 'Hashemite Kingdom of Jordan', 'JO', 'JOR', 'Asia', 'Western Asia', 'Amman', ['Arabic'], 'Levant kingdom situated east of the Jordan River, stretching across desert plateaus to the Gulf of Aqaba.'],

  // K (7)
  ['Kazakhstan', 'Republic of Kazakhstan', 'KZ', 'KAZ', 'Asia', 'Central Asia', 'Astana', ['Kazakh', 'Russian'], 'World’s largest landlocked nation, spanning Central Asian steppes, deserts, and Altai-Tian Shan ranges.'],
  ['Kenya', 'Republic of Kenya', 'KE', 'KEN', 'Africa', 'Eastern Africa', 'Nairobi', ['Swahili', 'English'], 'Equatorial East African republic spanning Indian Ocean coast, Great Rift Valley highlands, and savannas.'],
  ['Kiribati', 'Republic of Kiribati', 'KI', 'KIR', 'Oceania', 'Micronesia', 'Tarawa', ['Gilbertese', 'English'], 'Central Pacific nation of 33 coral atolls dispersed across all four hemispheres.'],
  ['Kuwait', 'State of Kuwait', 'KW', 'KWT', 'Asia', 'Western Asia', 'Kuwait City', ['Arabic'], 'Arabian Peninsula state positioned at the northwestern corner of the Persian Gulf.'],
  ['Kyrgyzstan', 'Kyrgyz Republic', 'KG', 'KGZ', 'Asia', 'Central Asia', 'Bishkek', ['Kyrgyz', 'Russian'], 'Landlocked mountainous Central Asian republic dominated by the Tian Shan range and Issyk-Kul basin.'],
  ['North Korea', 'Democratic People’s Republic of Korea', 'KP', 'PRK', 'Asia', 'Eastern Asia', 'Pyongyang', ['Korean'], 'East Asian state occupying the northern half of the Korean Peninsula between the Yellow Sea and Sea of Japan.'],
  ['South Korea', 'Republic of Korea', 'KR', 'KOR', 'Asia', 'Eastern Asia', 'Seoul', ['Korean'], 'East Asian republic occupying the southern portion of the Korean Peninsula and surrounding islands.'],

  // L (9)
  ['Laos', 'Lao People’s Democratic Republic', 'LA', 'LAO', 'Asia', 'South-Eastern Asia', 'Vientiane', ['Lao'], 'Landlocked Southeast Asian republic defined by forested mountains and the Mekong River corridor.'],
  ['Latvia', 'Republic of Latvia', 'LV', 'LVA', 'Europe', 'Northern Europe', 'Riga', ['Latvian'], 'Baltic republic situated on the eastern shore of the Baltic Sea between Estonia and Lithuania.'],
  ['Lebanon', 'Lebanese Republic', 'LB', 'LBN', 'Asia', 'Western Asia', 'Beirut', ['Arabic', 'French'], 'Eastern Mediterranean republic framed by coastal plains, the Mount Lebanon range, and the Bekaa Valley.'],
  ['Lesotho', 'Kingdom of Lesotho', 'LS', 'LSO', 'Africa', 'Southern Africa', 'Maseru', ['Sesotho', 'English'], 'High-altitude mountainous kingdom completely encircled by South Africa.'],
  ['Liberia', 'Republic of Liberia', 'LR', 'LBR', 'Africa', 'Western Africa', 'Monrovia', ['English', 'Kpelle', 'Bassa', 'Vai'], 'Atlantic coastal republic in West Africa characterized by lagoons, mangrove forests, and interior hills.'],
  ['Libya', 'State of Libya', 'LY', 'LBY', 'Africa', 'Northern Africa', 'Tripoli', ['Arabic', 'Tamazight'], 'North African state extending from a long Mediterranean coastline southward into the Sahara Desert.'],
  ['Liechtenstein', 'Principality of Liechtenstein', 'LI', 'LIE', 'Europe', 'Western Europe', 'Vaduz', ['German'], 'Doubly landlocked Alpine principality positioned along the upper Rhine between Austria and Switzerland.'],
  ['Lithuania', 'Republic of Lithuania', 'LT', 'LTU', 'Europe', 'Northern Europe', 'Vilnius', ['Lithuanian'], 'Southernmost of the three Baltic states on the southeastern coast of the Baltic Sea.'],
  ['Luxembourg', 'Grand Duchy of Luxembourg', 'LU', 'LUX', 'Europe', 'Western Europe', 'Luxembourg', ['Luxembourgish', 'French', 'German'], 'Landlocked Western European grand duchy bordered by Belgium, France, and Germany.'],

  // M (18)
  ['Madagascar', 'Republic of Madagascar', 'MG', 'MDG', 'Africa', 'Eastern Africa', 'Antananarivo', ['Malagasy', 'French'], 'Fourth-largest island in the world, located off the southeastern coast of Africa in the Indian Ocean.'],
  ['Malawi', 'Republic of Malawi', 'MW', 'MWI', 'Africa', 'Eastern Africa', 'Lilongwe', ['Chichewa', 'English'], 'Landlocked southeastern African republic shaped by the Great Rift Valley and Lake Malawi.'],
  ['Malaysia', 'Malaysia', 'MY', 'MYS', 'Asia', 'South-Eastern Asia', 'Kuala Lumpur', ['Malay', 'English', 'Chinese', 'Tamil'], 'Southeast Asian federation divided across Peninsular Malaysia and Malaysian Borneo across the South China Sea.'],
  ['Maldives', 'Republic of Maldives', 'MV', 'MDV', 'Asia', 'Southern Asia', 'Malé', ['Dhivehi'], 'Indian Ocean archipelagic republic comprising 26 natural coral atolls southwest of India and Sri Lanka.'],
  ['Mali', 'Republic of Mali', 'ML', 'MLI', 'Africa', 'Western Africa', 'Bamako', ['Bambara', 'Fula', 'Songhai', 'Tamasheq', 'French'], 'Landlocked West African republic spanning the Sahara, Sahel, and upper Niger River inland delta.'],
  ['Malta', 'Republic of Malta', 'MT', 'MLT', 'Europe', 'Southern Europe', 'Valletta', ['Maltese', 'English'], 'Central Mediterranean archipelago republic positioned between Sicily and the North African coast.'],
  ['Marshall Islands', 'Republic of the Marshall Islands', 'MH', 'MHL', 'Oceania', 'Micronesia', 'Majuro', ['Marshallese', 'English'], 'Micronesian island republic of 29 coral atolls and 5 islands in the central Pacific Ocean.'],
  ['Mauritania', 'Islamic Republic of Mauritania', 'MR', 'MRT', 'Africa', 'Western Africa', 'Nouakchott', ['Arabic', 'Pulaar', 'Soninke', 'Wolof'], 'Northwest African country bridging the Atlantic coast, Sahara Desert, and Senegal River valley.'],
  ['Mauritius', 'Republic of Mauritius', 'MU', 'MUS', 'Africa', 'Eastern Africa', 'Port Louis', ['English', 'French', 'Mauritian Creole'], 'Volcanic Indian Ocean island republic located east of Madagascar.'],
  ['Mexico', 'United Mexican States', 'MX', 'MEX', 'Americas', 'Central America', 'Mexico City', ['Spanish', '68 Indigenous languages'], 'North/Central American federal republic spanning the Pacific Ocean, Gulf of Mexico, Sierra Madre, and Yucatán.'],
  ['Micronesia', 'Federated States of Micronesia', 'FM', 'FSM', 'Oceania', 'Micronesia', 'Palikir', ['English', 'Chuukese', 'Pohnpeian', 'Kosraean', 'Yapese'], 'Western Pacific island federation consisting of four states spanning over 600 Caroline islands.'],
  ['Moldova', 'Republic of Moldova', 'MD', 'MDA', 'Europe', 'Eastern Europe', 'Chișinău', ['Romanian'], 'Landlocked Eastern European republic positioned between Romania and Ukraine across the Prut-Dniester basin.'],
  ['Monaco', 'Principality of Monaco', 'MC', 'MCO', 'Europe', 'Western Europe', 'Monaco', ['French', 'Monégasque'], 'Sovereign Mediterranean city-state situated on the French Riviera in Western Europe.'],
  ['Mongolia', 'Mongolia', 'MN', 'MNG', 'Asia', 'Eastern Asia', 'Ulaanbaatar', ['Mongolian'], 'Landlocked East Asian plateau republic bordered by Russia and China across steppe and Gobi landscapes.'],
  ['Montenegro', 'Montenegro', 'ME', 'MNE', 'Europe', 'Southern Europe', 'Podgorica', ['Montenegrin'], 'Adriatic Balkan republic defined by rugged limestone peaks, fjords, and coastal historic towns.'],
  ['Morocco', 'Kingdom of Morocco', 'MA', 'MAR', 'Africa', 'Northern Africa', 'Rabat', ['Arabic', 'Amazigh (Tamazight)'], 'North African kingdom bordering both the Atlantic Ocean and Mediterranean Sea across the Atlas ranges.'],
  ['Mozambique', 'Republic of Mozambique', 'MZ', 'MOZ', 'Africa', 'Eastern Africa', 'Maputo', ['Portuguese', 'Makhuwa', 'Tsonga', 'Sena'], 'Southeastern African nation with an extensive Indian Ocean coastline opposite Madagascar.'],
  ['Myanmar', 'Republic of the Union of Myanmar', 'MM', 'MMR', 'Asia', 'South-Eastern Asia', 'Naypyidaw', ['Burmese', 'Ethnic regional languages'], 'Mainland Southeast Asian republic traversed by the Irrawaddy River between the Himalayas and Andaman Sea.'],

  // N (10)
  ['Namibia', 'Republic of Namibia', 'NA', 'NAM', 'Africa', 'Southern Africa', 'Windhoek', ['English', 'Oshiwambo', 'Afrikaans', 'Khoekhoegowab'], 'Southwestern African republic defined by the Atlantic Namib Desert and central interior plateaus.'],
  ['Nauru', 'Republic of Nauru', 'NR', 'NRU', 'Oceania', 'Micronesia', 'Yaren (de facto)', ['Nauruan', 'English'], 'Single-island raised coral republic situated just south of the equator in the central Pacific.'],
  ['Nepal', 'Federal Democratic Republic of Nepal', 'NP', 'NPL', 'Asia', 'Southern Asia', 'Kathmandu', ['Nepali', 'Maithili', 'Bhojpuri', 'Newar'], 'Landlocked Himalayan republic bridging the Terai alluvial plains and the world’s highest mountain peaks.'],
  ['Netherlands', 'Kingdom of the Netherlands', 'NL', 'NLD', 'Europe', 'Western Europe', 'Amsterdam', ['Dutch', 'Frisian'], 'Low-lying North Sea kingdom in Western Europe shaped by the Rhine-Meuse-Scheldt river delta.'],
  ['New Zealand', 'New Zealand', 'NZ', 'NZL', 'Oceania', 'Australia and New Zealand', 'Wellington', ['English', 'Māori', 'NZ Sign Language'], 'Southwestern Pacific island nation comprising North Island, South Island, and surrounding archipelagos.'],
  ['Nicaragua', 'Republic of Nicaragua', 'NI', 'NIC', 'Americas', 'Central America', 'Managua', ['Spanish', 'Miskito', 'Creole'], 'Largest Central American republic by area, spanning Pacific volcanic lakes and Caribbean lowlands.'],
  ['Niger', 'Republic of the Niger', 'NE', 'NER', 'Africa', 'Western Africa', 'Niamey', ['Hausa', 'Zarma', 'Tamasheq', 'Fula', 'French'], 'Landlocked West African republic extending across the Sahara Desert and southern Sahelian belt.'],
  ['Nigeria', 'Federal Republic of Nigeria', 'NG', 'NGA', 'Africa', 'Western Africa', 'Abuja', ['English', 'Hausa', 'Yoruba', 'Igbo'], 'West African federal republic on the Gulf of Guinea traversed by the Niger and Benue rivers.'],
  ['North Macedonia', 'Republic of North Macedonia', 'MK', 'MKD', 'Europe', 'Southern Europe', 'Skopje', ['Macedonian', 'Albanian'], 'Landlocked Balkan republic situated in the central Vardar River valley of Southeastern Europe.'],
  ['Norway', 'Kingdom of Norway', 'NO', 'NOR', 'Europe', 'Northern Europe', 'Oslo', ['Norwegian', 'Sámi'], 'Scandinavian kingdom extending along the western Nordic fjord coastline into the Arctic Circle.'],

  // O (1)
  ['Oman', 'Sultanate of Oman', 'OM', 'OMN', 'Asia', 'Western Asia', 'Muscat', ['Arabic'], 'Arabian Peninsula sultanate positioned along the Arabian Sea, Gulf of Oman, and Strait of Hormuz.'],

  // P (9 UN + 1 Observer)
  ['Pakistan', 'Islamic Republic of Pakistan', 'PK', 'PAK', 'Asia', 'Southern Asia', 'Islamabad', ['Urdu', 'English', 'Punjabi', 'Sindhi', 'Pashto', 'Balochi'], 'South Asian republic stretching from the Karakoram and Himalayas down the Indus basin to the Arabian Sea.'],
  ['Palau', 'Republic of Palau', 'PW', 'PLW', 'Oceania', 'Micronesia', 'Ngerulmud', ['Palauan', 'English'], 'Western Pacific archipelago republic of more than 300 volcanic and limestone islands in Micronesia.'],
  ['Palestine', 'State of Palestine', 'PS', 'PSE', 'Asia', 'Western Asia', 'Jerusalem / Ramallah', ['Arabic'], 'Levant state in Western Asia encompassing the West Bank and Gaza Strip; permanent UN Observer State.', 'un-observer-state'],
  ['Panama', 'Republic of Panama', 'PA', 'PAN', 'Americas', 'Central America', 'Panama City', ['Spanish'], 'Transcontinental isthmus republic connecting Central and South America between the Caribbean and Pacific.'],
  ['Papua New Guinea', 'Independent State of Papua New Guinea', 'PG', 'PNG', 'Oceania', 'Melanesia', 'Port Moresby', ['Tok Pisin', 'English', 'Hiri Motu', '800+ Indigenous languages'], 'Southwestern Pacific nation occupying eastern New Guinea and surrounding Melanesian islands.'],
  ['Paraguay', 'Republic of Paraguay', 'PY', 'PRY', 'Americas', 'South America', 'Asunción', ['Spanish', 'Guarani'], 'Landlocked South American republic bisected by the Paraguay River between the Gran Chaco and eastern hills.'],
  ['Peru', 'Republic of Peru', 'PE', 'PER', 'Americas', 'South America', 'Lima', ['Spanish', 'Quechua', 'Aymara'], 'Western South American republic uniting Pacific coastal desert, high Andes cordillera, and Amazon basin.'],
  ['Philippines', 'Republic of the Philippines', 'PH', 'PHL', 'Asia', 'South-Eastern Asia', 'Manila', ['Filipino', 'English', 'Regional languages'], 'Western Pacific archipelagic republic comprising more than 7,600 islands across Luzon, Visayas, and Mindanao.'],
  ['Poland', 'Republic of Poland', 'PL', 'POL', 'Europe', 'Eastern Europe', 'Warsaw', ['Polish'], 'Central European republic stretching from the Baltic Sea coast south to the Carpathian and Sudeten mountains.'],
  ['Portugal', 'Portuguese Republic', 'PT', 'PRT', 'Europe', 'Southern Europe', 'Lisbon', ['Portuguese'], 'Southwestern European republic occupying western Iberia alongside the Atlantic archipelagos of Azores and Madeira.'],

  // Q (1)
  ['Qatar', 'State of Qatar', 'QA', 'QAT', 'Asia', 'Western Asia', 'Doha', ['Arabic'], 'Peninsular Arab state projecting northward into the Persian Gulf from the Arabian Peninsula.'],

  // R (3)
  ['Romania', 'Romania', 'RO', 'ROU', 'Europe', 'Eastern Europe', 'Bucharest', ['Romanian'], 'Southeastern European republic framed by the Carpathian arc, the lower Danube, and the Black Sea.'],
  ['Russia', 'Russian Federation', 'RU', 'RUS', 'Europe', 'Eastern Europe', 'Moscow', ['Russian', 'Regional republic languages'], 'World’s largest country by area, spanning Eastern Europe and northern Asia to the Pacific Ocean.'],
  ['Rwanda', 'Republic of Rwanda', 'RW', 'RWA', 'Africa', 'Eastern Africa', 'Kigali', ['Kinyarwanda', 'English', 'French', 'Swahili'], 'Landlocked Great Lakes highland republic located just south of the equator in East-Central Africa.'],

  // S (25)
  ['Saint Kitts and Nevis', 'Federation of Saint Kitts and Nevis', 'KN', 'KNA', 'Americas', 'Caribbean', 'Basseterre', ['English'], 'Twin-island volcanic federation in the Leeward Islands of the eastern Caribbean.'],
  ['Saint Lucia', 'Saint Lucia', 'LC', 'LCA', 'Americas', 'Caribbean', 'Castries', ['English', 'Saint Lucian Creole'], 'Mountainous eastern Caribbean island state in the Windward Islands.'],
  ['Saint Vincent and the Grenadines', 'Saint Vincent and the Grenadines', 'VC', 'VCT', 'Americas', 'Caribbean', 'Kingstown', ['English'], 'Southern Caribbean archipelagic state comprising Saint Vincent and the northern Grenadine islands.'],
  ['Samoa', 'Independent State of Samoa', 'WS', 'WSM', 'Oceania', 'Polynesia', 'Apia', ['Samoan', 'English'], 'Polynesian island nation in the South Pacific centered on the volcanic islands of Upolu and Savai’i.'],
  ['San Marino', 'Republic of San Marino', 'SM', 'SMR', 'Europe', 'Southern Europe', 'San Marino', ['Italian'], 'Mountainous landlocked microstate enclaved within north-central Italy atop Mount Titano.'],
  ['Sao Tome and Principe', 'Democratic Republic of Sao Tome and Principe', 'ST', 'STP', 'Africa', 'Middle Africa', 'São Tomé', ['Portuguese'], 'Volcanic equatorial two-island republic in the Gulf of Guinea off Central Africa.'],
  ['Saudi Arabia', 'Kingdom of Saudi Arabia', 'SA', 'SAU', 'Asia', 'Western Asia', 'Riyadh', ['Arabic'], 'Largest state on the Arabian Peninsula, bordering both the Red Sea and the Persian Gulf.'],
  ['Senegal', 'Republic of Senegal', 'SN', 'SEN', 'Africa', 'Western Africa', 'Dakar', ['French', 'Wolof', 'Pulaar', 'Serer'], 'Westernmost mainland African nation situated on the Atlantic coast between the Sahel and Casamance.'],
  ['Serbia', 'Republic of Serbia', 'RS', 'SRB', 'Europe', 'Southern Europe', 'Belgrade', ['Serbian'], 'Landlocked Balkan republic spanning the Pannonian plain, Danube corridor, and southern mountain ranges.'],
  ['Seychelles', 'Republic of Seychelles', 'SC', 'SYC', 'Africa', 'Eastern Africa', 'Victoria', ['Seychellois Creole', 'English', 'French'], 'Western Indian Ocean archipelago republic of 115 granitic and coral islands northeast of Madagascar.'],
  ['Sierra Leone', 'Republic of Sierra Leone', 'SL', 'SLE', 'Africa', 'Western Africa', 'Freetown', ['English', 'Krio', 'Mende', 'Temne'], 'Atlantic coastal nation in West Africa bordered by Guinea and Liberia.'],
  ['Singapore', 'Republic of Singapore', 'SG', 'SGP', 'Asia', 'South-Eastern Asia', 'Singapore', ['English', 'Malay', 'Mandarin', 'Tamil'], 'Maritime island city-state situated at the southern tip of the Malay Peninsula on the Strait of Malacca.'],
  ['Slovakia', 'Slovak Republic', 'SK', 'SVK', 'Europe', 'Eastern Europe', 'Bratislava', ['Slovak'], 'Landlocked Central European republic anchored by the Western Carpathian mountains and Danube valley.'],
  ['Slovenia', 'Republic of Slovenia', 'SI', 'SVN', 'Europe', 'Southern Europe', 'Ljubljana', ['Slovene'], 'Central and Southern European republic meeting the Julian Alps, Karst plateau, and Adriatic coast.'],
  ['Solomon Islands', 'Solomon Islands', 'SB', 'SLB', 'Oceania', 'Melanesia', 'Honiara', ['English', 'Pijin', 'Melanesian languages'], 'Melanesian archipelagic nation of six major islands and over 900 smaller islands east of Papua New Guinea.'],
  ['Somalia', 'Federal Republic of Somalia', 'SO', 'SOM', 'Africa', 'Eastern Africa', 'Mogadishu', ['Somali', 'Arabic'], 'Horn of Africa nation possessing the longest mainland coastline in Africa along the Gulf of Aden and Indian Ocean.'],
  ['South Africa', 'Republic of South Africa', 'ZA', 'ZAF', 'Africa', 'Southern Africa', 'Pretoria / Cape Town / Bloemfontein', ['11 Official Languages incl. Zulu, Xhosa, Afrikaans, English'], 'Southernmost African republic where the Atlantic and Indian oceans meet across diverse plateaus and coasts.'],
  ['South Sudan', 'Republic of South Sudan', 'SS', 'SSD', 'Africa', 'Eastern Africa', 'Juba', ['English', 'Juba Arabic', 'Dinka', 'Nuer'], 'Landlocked East-Central African republic shaped by the White Nile and the Sudd wetlands.'],
  ['Spain', 'Kingdom of Spain', 'ES', 'ESP', 'Europe', 'Southern Europe', 'Madrid', ['Spanish', 'Catalan', 'Basque', 'Galician'], 'Iberian kingdom spanning Mediterranean and Atlantic coasts alongside the Balearic and Canary archipelagos.'],
  ['Sri Lanka', 'Democratic Socialist Republic of Sri Lanka', 'LK', 'LKA', 'Asia', 'Southern Asia', 'Sri Jayawardenepura Kotte / Colombo', ['Sinhala', 'Tamil', 'English'], 'Indian Ocean island republic located southeast of the Indian subcontinent across the Palk Strait.'],
  ['Sudan', 'Republic of the Sudan', 'SD', 'SDN', 'Africa', 'Northern Africa', 'Khartoum', ['Arabic', 'English'], 'Northeast African republic bordering the Red Sea where the Blue and White Nile rivers converge.'],
  ['Suriname', 'Republic of Suriname', 'SR', 'SUR', 'Americas', 'South America', 'Paramaribo', ['Dutch', 'Sranan Tongo', 'Sarnami', 'Javanese'], 'Northeastern South American republic largely blanketed by tropical Guiana Shield rainforest.'],
  ['Sweden', 'Kingdom of Sweden', 'SE', 'SWE', 'Europe', 'Northern Europe', 'Stockholm', ['Swedish', 'Sámi', 'Finnish'], 'Largest Nordic kingdom, extending from the Baltic archipelago northward into Arctic Lapland.'],
  ['Switzerland', 'Swiss Confederation', 'CH', 'CHE', 'Europe', 'Western Europe', 'Bern', ['German', 'French', 'Italian', 'Romansh'], 'Landlocked Alpine confederation positioned at the heart of Western and Central Europe.'],
  ['Syria', 'Syrian Arab Republic', 'SY', 'SYR', 'Asia', 'Western Asia', 'Damascus', ['Arabic', 'Kurdish'], 'Levant republic spanning the eastern Mediterranean coast, Euphrates valley, and Syrian steppe.'],

  // T (11)
  ['Tajikistan', 'Republic of Tajikistan', 'TJ', 'TJK', 'Asia', 'Central Asia', 'Dushanbe', ['Tajik', 'Russian'], 'Landlocked high-mountain Central Asian republic dominated by the Pamir and Alay ranges.'],
  ['Tanzania', 'United Republic of Tanzania', 'TZ', 'TZA', 'Africa', 'Eastern Africa', 'Dodoma', ['Swahili', 'English'], 'East African republic uniting mainland Tanganyika, Mount Kilimanjaro, Rift lakes, and the Zanzibar archipelago.'],
  ['Thailand', 'Kingdom of Thailand', 'TH', 'THA', 'Asia', 'South-Eastern Asia', 'Bangkok', ['Thai'], 'Mainland Southeast Asian kingdom spanning the Chao Phraya plains, northern highlands, and Malay Peninsula coasts.'],
  ['Timor-Leste', 'Democratic Republic of Timor-Leste', 'TL', 'TLS', 'Asia', 'South-Eastern Asia', 'Dili', ['Tetum', 'Portuguese'], 'Southeast Asian island republic occupying the eastern half of Timor island and nearby islets.'],
  ['Togo', 'Togolese Republic', 'TG', 'TGO', 'Africa', 'Western Africa', 'Lomé', ['French', 'Ewe', 'Kabiyè'], 'Narrow West African republic extending north from the Gulf of Guinea between Ghana and Benin.'],
  ['Tonga', 'Kingdom of Tonga', 'TO', 'TON', 'Oceania', 'Polynesia', 'Nuku’alofa', ['Tongan', 'English'], 'Polynesian archipelagic kingdom comprising more than 170 South Pacific islands.'],
  ['Trinidad and Tobago', 'Republic of Trinidad and Tobago', 'TT', 'TTO', 'Americas', 'Caribbean', 'Port of Spain', ['English'], 'Southernmost Caribbean twin-island republic located just off the northeastern coast of Venezuela.'],
  ['Tunisia', 'Republic of Tunisia', 'TN', 'TUN', 'Africa', 'Northern Africa', 'Tunis', ['Arabic', 'French'], 'Northernmost African country spanning Mediterranean bays, Tell Atlas hills, and northern Sahara dunes.'],
  ['Türkiye', 'Republic of Türkiye', 'TR', 'TUR', 'Asia', 'Western Asia', 'Ankara', ['Turkish'], 'Transcontinental republic bridging Anatolia in Western Asia and East Thrace in Southeastern Europe.'],
  ['Turkmenistan', 'Turkmenistan', 'TM', 'TKM', 'Asia', 'Central Asia', 'Ashgabat', ['Turkmen'], 'Central Asian republic bordering the Caspian Sea and encompassing the expansive Karakum Desert.'],
  ['Tuvalu', 'Tuvalu', 'TV', 'TUV', 'Oceania', 'Polynesia', 'Funafuti', ['Tuvaluan', 'English'], 'Polynesian island nation of nine low-lying coral atolls in the west-central Pacific Ocean.'],

  // U (7)
  ['Uganda', 'Republic of Uganda', 'UG', 'UGA', 'Africa', 'Eastern Africa', 'Kampala', ['English', 'Swahili', 'Luganda'], 'Landlocked East African plateau republic straddling the equator along Lake Victoria and the Nile source.'],
  ['Ukraine', 'Ukraine', 'UA', 'UKR', 'Europe', 'Eastern Europe', 'Kyiv', ['Ukrainian'], 'Eastern European republic spanning fertile steppe plains, the Dnieper River, Carpathians, and Black Sea coast.'],
  ['United Arab Emirates', 'United Arab Emirates', 'AE', 'ARE', 'Asia', 'Western Asia', 'Abu Dhabi', ['Arabic'], 'Federation of seven emirates positioned along the southeastern Arabian Peninsula on the Persian Gulf.'],
  ['United Kingdom', 'United Kingdom of Great Britain and Northern Ireland', 'GB', 'GBR', 'Europe', 'Northern Europe', 'London', ['English', 'Welsh', 'Scottish Gaelic', 'Irish'], 'Island kingdom off northwestern Europe comprising England, Scotland, Wales, and Northern Ireland.'],
  ['United States', 'United States of America', 'US', 'USA', 'Americas', 'Northern America', 'Washington, D.C.', ['English', 'Spanish', 'Indigenous & community languages'], 'Transcontinental North American federal republic stretching from the Atlantic to the Pacific and Hawaii.'],
  ['Uruguay', 'Oriental Republic of Uruguay', 'UY', 'URY', 'Americas', 'South America', 'Montevideo', ['Spanish'], 'Atlantic-facing South American republic situated along the Río de la Plata between Brazil and Argentina.'],
  ['Uzbekistan', 'Republic of Uzbekistan', 'UZ', 'UZB', 'Asia', 'Central Asia', 'Tashkent', ['Uzbek', 'Karakalpak', 'Russian'], 'Doubly landlocked Central Asian republic lying along historic oasis basins between the Amu Darya and Syr Darya.'],

  // V (3)
  ['Vanuatu', 'Republic of Vanuatu', 'VU', 'VUT', 'Oceania', 'Melanesia', 'Port Vila', ['Bislama', 'English', 'French'], 'South Pacific Melanesian archipelago republic comprising roughly 80 volcanic islands.'],
  ['Venezuela', 'Bolivarian Republic of Venezuela', 'VE', 'VEN', 'Americas', 'South America', 'Caracas', ['Spanish', 'Indigenous languages'], 'Northern South American republic uniting Caribbean coast, Andean peaks, Orinoco plains, and Guiana highlands.'],
  ['Viet Nam', 'Socialist Republic of Viet Nam', 'VN', 'VNM', 'Asia', 'South-Eastern Asia', 'Hanoi', ['Vietnamese'], 'Eastern Indochina republic stretching along the South China Sea from the Red River delta to the Mekong delta.'],

  // Y (1)
  ['Yemen', 'Republic of Yemen', 'YE', 'YEM', 'Asia', 'Western Asia', 'Sana’a', ['Arabic'], 'Southwestern Arabian Peninsula republic bordering the Red Sea, Gulf of Aden, and Arabian Sea.'],

  // Z (2)
  ['Zambia', 'Republic of Zambia', 'ZM', 'ZMB', 'Africa', 'Eastern Africa', 'Lusaka', ['English', 'Bemba', 'Nyanja', 'Tonga'], 'Landlocked south-central African plateau republic shaped by the Zambezi River basin.'],
  ['Zimbabwe', 'Republic of Zimbabwe', 'ZW', 'ZWE', 'Africa', 'Eastern Africa', 'Harare', ['Shona', 'Ndebele', 'English'], 'Landlocked Southern African republic lying between the Zambezi and Limpopo river valleys.'],
];

/**
 * Complete 195-state Sovereign Countries Master Database
 * (193 UN Member States + Holy See + State of Palestine), sorted alphabetically by commonName.
 */
export const ARTOPEDIA_COUNTRIES: ArtopediaCountryRecord[] = RAW_195_STATES.map(
  ([
    commonName,
    officialName,
    iso2,
    iso3,
    unRegion,
    subregion,
    capital,
    languages,
    geographicDescription,
    unStatus = 'un-member-state',
  ]) => {
    const slug = toSlug(commonName);
    return {
      id: `AO-CTY-${iso3}`,
      officialName,
      commonName,
      slug,
      iso2,
      iso3,
      unStatus,
      unRegion,
      subregion,
      capital,
      languages,
      geographicDescription,
      flag: iso2ToFlagEmoji(iso2),
      profileUrl: getArtopediaCountryPath(slug),
      researchStatus: 'Directory Profile Indexed — Country Art Research Pending' as const,
    };
  }
).sort((a, b) => a.commonName.localeCompare(b.commonName));

/**
 * Separate expandable registry for Dependent Territories, Special Administrative Regions,
 * Self-Governing Associated States, and Other Geographic Entities.
 * Kept strictly separate from the 195-state UN scope so entities are never misclassified.
 */
type RawEntityTuple = [
  string,
  string,
  string,
  string,
  DependentEntityStatus,
  UNGeoRegion,
  string,
  string,
  string[],
  string
];

const RAW_GEOGRAPHIC_ENTITIES: RawEntityTuple[] = [
  ['Aruba', 'Aruba', 'AW', 'ABW', 'dependent-territory', 'Americas', 'Caribbean', 'Oranjestad', ['Dutch', 'Papiamento'], 'Constituent island country within the Kingdom of the Netherlands in the southern Caribbean Sea.'],
  ['Bermuda', 'Bermuda', 'BM', 'BMU', 'dependent-territory', 'Americas', 'Northern America', 'Hamilton', ['English'], 'British Overseas Territory located in the western North Atlantic Ocean.'],
  ['Cook Islands', 'Cook Islands', 'CK', 'COK', 'associated-state', 'Oceania', 'Polynesia', 'Avarua', ['English', 'Cook Islands Māori'], 'Self-governing Polynesian island nation in free association with New Zealand.'],
  ['Curaçao', 'Country of Curaçao', 'CW', 'CUW', 'dependent-territory', 'Americas', 'Caribbean', 'Willemstad', ['Dutch', 'Papiamento', 'English'], 'Constituent island territory within the Kingdom of the Netherlands in the Lesser Antilles.'],
  ['Faroe Islands', 'Faroe Islands', 'FO', 'FRO', 'dependent-territory', 'Europe', 'Northern Europe', 'Tórshavn', ['Faroese', 'Danish'], 'Autonomous North Atlantic archipelago territory within the Kingdom of Denmark.'],
  ['French Polynesia', 'French Polynesia', 'PF', 'PYF', 'dependent-territory', 'Oceania', 'Polynesia', 'Papeete', ['French', 'Tahitian'], 'Overseas collectivity of France comprising 118 South Pacific islands including Tahiti.'],
  ['Gibraltar', 'Gibraltar', 'GI', 'GIB', 'dependent-territory', 'Europe', 'Southern Europe', 'Gibraltar', ['English', 'Spanish'], 'British Overseas Territory located on a rocky promontory at the southern tip of the Iberian Peninsula.'],
  ['Greenland', 'Greenland', 'GL', 'GRL', 'dependent-territory', 'Americas', 'Northern America', 'Nuuk', ['Greenlandic', 'Danish'], 'World’s largest island; autonomous Arctic territory within the Kingdom of Denmark.'],
  ['Guam', 'Territory of Guam', 'GU', 'GUM', 'dependent-territory', 'Oceania', 'Micronesia', 'Hagåtña', ['English', 'Chamorro'], 'Unincorporated organized territory of the United States in the Mariana Islands of Micronesia.'],
  ['Hong Kong', 'Hong Kong Special Administrative Region', 'HK', 'HKG', 'special-administrative-region', 'Asia', 'Eastern Asia', 'Hong Kong', ['Cantonese', 'English', 'Mandarin'], 'Special Administrative Region on the eastern Pearl River Delta facing the South China Sea.'],
  ['Macao', 'Macao Special Administrative Region', 'MO', 'MAC', 'special-administrative-region', 'Asia', 'Eastern Asia', 'Macao', ['Cantonese', 'Portuguese', 'Mandarin'], 'Special Administrative Region situated on the western Pearl River Delta coast.'],
  ['New Caledonia', 'New Caledonia', 'NC', 'NCL', 'dependent-territory', 'Oceania', 'Melanesia', 'Nouméa', ['French', 'Kanak languages'], 'Sui generis collectivity of France in the southwestern Pacific Melanesia region.'],
  ['Niue', 'Niue', 'NU', 'NIU', 'associated-state', 'Oceania', 'Polynesia', 'Alofi', ['Niuean', 'English'], 'Self-governing raised coral island state in free association with New Zealand.'],
  ['Puerto Rico', 'Commonwealth of Puerto Rico', 'PR', 'PRI', 'dependent-territory', 'Americas', 'Caribbean', 'San Juan', ['Spanish', 'English'], 'Unincorporated commonwealth territory of the United States in the northeastern Caribbean.'],
  ['Taiwan', 'Taiwan', 'TW', 'TWN', 'other-geographic-entity', 'Asia', 'Eastern Asia', 'Taipei', ['Mandarin', 'Taiwanese Hokkien', 'Hakka', 'Formosan languages'], 'East Asian island geographic entity located across the Taiwan Strait in the western Pacific; maintained separately from UN member state registry.'],
  ['Western Sahara', 'Western Sahara', 'EH', 'ESH', 'other-geographic-entity', 'Africa', 'Northern Africa', 'Laayoune (disputed)', ['Arabic', 'Hassaniya'], 'Non-self-governing geographic territory on the Atlantic coast of northwestern Africa.'],
];

export const ARTOPEDIA_GEOGRAPHIC_ENTITIES: ArtopediaGeographicEntityRecord[] =
  RAW_GEOGRAPHIC_ENTITIES.map(
    ([
      commonName,
      officialName,
      iso2,
      iso3,
      entityStatus,
      unRegion,
      subregion,
      capitalOrCenter,
      languages,
      geographicDescription,
    ]) => {
      const slug = toSlug(commonName);
      return {
        id: `AO-GEO-${iso3}`,
        officialName,
        commonName,
        slug,
        iso2,
        iso3,
        entityStatus,
        statusLabel: DEPENDENT_ENTITY_STATUS_LABELS[entityStatus],
        unRegion,
        subregion,
        capitalOrCenter,
        languages,
        geographicDescription,
        flag: iso2ToFlagEmoji(iso2),
        profileUrl: getArtopediaTerritoryPath(slug),
        researchStatus: 'Directory Profile Indexed — Regional Art Research Pending' as const,
      };
    }
  ).sort((a, b) => a.commonName.localeCompare(b.commonName));

const COUNTRY_BY_SLUG = new Map(ARTOPEDIA_COUNTRIES.map((c) => [c.slug, c]));
const COUNTRY_BY_ISO = new Map(
  ARTOPEDIA_COUNTRIES.flatMap((c) => [
    [c.iso2.toLowerCase(), c],
    [c.iso3.toLowerCase(), c],
  ])
);
const ENTITY_BY_SLUG = new Map(ARTOPEDIA_GEOGRAPHIC_ENTITIES.map((e) => [e.slug, e]));

export const getCountryBySlug = (
  slug: string | null | undefined
): ArtopediaCountryRecord | null => {
  if (!slug) return null;
  const norm = slug.trim().toLowerCase();
  return COUNTRY_BY_SLUG.get(norm) || COUNTRY_BY_ISO.get(norm) || null;
};

export const getGeographicEntityBySlug = (
  slug: string | null | undefined
): ArtopediaGeographicEntityRecord | null => {
  if (!slug) return null;
  return ENTITY_BY_SLUG.get(slug.trim().toLowerCase()) || null;
};

export const getSubregionsForUNRegion = (region: UNGeoRegion | 'all'): string[] => {
  const set = new Set<string>();
  for (const c of ARTOPEDIA_COUNTRIES) {
    if (region === 'all' || c.unRegion === region) {
      set.add(c.subregion);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
};

export const getCountryDirectoryStats = () => {
  const unMembers = ARTOPEDIA_COUNTRIES.filter((c) => c.unStatus === 'un-member-state').length;
  const unObservers = ARTOPEDIA_COUNTRIES.filter((c) => c.unStatus === 'un-observer-state').length;
  const subregions = new Set(ARTOPEDIA_COUNTRIES.map((c) => c.subregion)).size;
  return {
    totalStates: ARTOPEDIA_COUNTRIES.length,
    unMembers,
    unObservers,
    totalRegions: UN_GEO_REGIONS.length,
    totalSubregions: subregions,
    totalSeparateEntities: ARTOPEDIA_GEOGRAPHIC_ENTITIES.length,
  };
};

export const getSameSubregionCountries = (
  country: ArtopediaCountryRecord,
  limit = 8
): ArtopediaCountryRecord[] =>
  ARTOPEDIA_COUNTRIES.filter(
    (c) => c.subregion === country.subregion && c.id !== country.id
  ).slice(0, limit);

export const getAdjacentCountries = (
  slug: string
): { prev: ArtopediaCountryRecord | null; next: ArtopediaCountryRecord | null } => {
  const idx = ARTOPEDIA_COUNTRIES.findIndex((c) => c.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ARTOPEDIA_COUNTRIES[idx - 1] : null,
    next: idx < ARTOPEDIA_COUNTRIES.length - 1 ? ARTOPEDIA_COUNTRIES[idx + 1] : null,
  };
};

export const parseArtopediaCountriesRouteFromPath = (
  pathname: string
): {
  isDirectoryIndex: boolean;
  countrySlug: string | null;
  territorySlug: string | null;
} => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();

  if (clean === ARTOPEDIA_COUNTRIES_BASE_PATH) {
    return { isDirectoryIndex: true, countrySlug: null, territorySlug: null };
  }

  const countryMatch = clean.match(/^\/art-encyclopedia\/countries\/([^/]+)/);
  if (countryMatch?.[1]) {
    const resolved = getCountryBySlug(decodeURIComponent(countryMatch[1]));
    if (resolved) {
      return { isDirectoryIndex: false, countrySlug: resolved.slug, territorySlug: null };
    }
  }

  const territoryMatch = clean.match(/^\/art-encyclopedia\/territories\/([^/]+)/);
  if (territoryMatch?.[1]) {
    const resolved = getGeographicEntityBySlug(decodeURIComponent(territoryMatch[1]));
    if (resolved) {
      return { isDirectoryIndex: false, countrySlug: null, territorySlug: resolved.slug };
    }
  }

  return { isDirectoryIndex: false, countrySlug: null, territorySlug: null };
};
