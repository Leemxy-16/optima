/**
 * Nigerian tertiary institutions — onboarding selection data for the MVP launch.
 *
 * Covers NUC-accredited federal, state and private universities plus the
 * NBTE-accredited polytechnics and federal universities of education. Optima is
 * not a university-only product: a large share of Nigerian tertiary students are
 * in polytechnics and colleges of education, and excluding them from the picker
 * would exclude them from the app.
 *
 * The NUC and NBTE license new institutions every year and periodically rename
 * or upgrade existing ones, so treat this as a seed list: for production, sync
 * it from the NUC/NBTE bulletins (or your Django `institutions` table) rather
 * than editing this file by hand. Grouped by kind, then ownership, then
 * alphabetised so the picker reads predictably.
 *
 * `abbreviation` and `aliases` are both matched during search, so a student can
 * type "unilag", "abu", "kadpoly" or a former name like "Kano University of
 * Science and Technology" and still land on the right entry — important on a
 * phone keyboard over a slow connection.
 */

export type InstitutionOwnership = 'Federal' | 'State' | 'Private';

export type InstitutionKind = 'University' | 'Polytechnic' | 'College of Education';

export interface NigerianInstitution {
  name: string;
  abbreviation?: string;
  state: string;
  ownership: InstitutionOwnership;
  /**
   * Omitted for universities, which are the overwhelming majority — see
   * `institutionKind()` for the accessor that applies that default.
   */
  kind?: InstitutionKind;
  /**
   * Former names, colloquial names and common misspellings. A student who knows
   * their school as "Federal Polytechnic Kaduna" should not fail to find
   * "Kaduna Polytechnic".
   */
  aliases?: string[];
}

/** Back-compat aliases for the pre-polytechnic naming. */
export type UniversityOwnership = InstitutionOwnership;
export type NigerianUniversity = NigerianInstitution;

export const NIGERIAN_INSTITUTIONS: NigerianInstitution[] = [
  { name: 'Federal University of Education, Zaria', abbreviation: 'FUEZ', state: 'Kaduna', ownership: 'Federal', kind: 'College of Education', aliases: ['Federal College of Education Zaria', 'FCE Zaria'] },
  { name: 'Kaduna State Polytechnic', abbreviation: 'KADPOLY', state: 'Kaduna', ownership: 'State', kind: 'Polytechnic', aliases: ['Kaduna Polytechnic', 'KAD Poly'] },
  // ===== Federal Universities =====
  { name: 'Ahmadu Bello University, Zaria', abbreviation: 'ABU', state: 'Kaduna', ownership: 'Federal' },
  { name: 'Air Force Institute of Technology, Kaduna', abbreviation: 'AFIT', state: 'Kaduna', ownership: 'Federal' },
  { name: 'Alex Ekwueme Federal University, Ndufu-Alike', abbreviation: 'AE-FUNAI', state: 'Ebonyi', ownership: 'Federal' },
  { name: 'Bayero University, Kano', abbreviation: 'BUK', state: 'Kano', ownership: 'Federal' },
  { name: 'David Umahi Federal University of Health Sciences, Uburu', abbreviation: 'DUFUHS', state: 'Ebonyi', ownership: 'Federal' },
  { name: 'Federal University of Agriculture, Abeokuta', abbreviation: 'FUNAAB', state: 'Ogun', ownership: 'Federal' },
  { name: 'Federal University of Agriculture, Zuru', abbreviation: 'FUAZ', state: 'Kebbi', ownership: 'Federal' },
  { name: 'Federal University of Health Sciences, Azare', state: 'Bauchi', ownership: 'Federal' },
  { name: 'Federal University of Health Sciences, Otukpo', abbreviation: 'FUHSO', state: 'Benue', ownership: 'Federal' },
  { name: 'Federal University of Petroleum Resources, Effurun', abbreviation: 'FUPRE', state: 'Delta', ownership: 'Federal' },
  { name: 'Federal University of Technology, Akure', abbreviation: 'FUTA', state: 'Ondo', ownership: 'Federal' },
  { name: 'Federal University of Technology, Babura', state: 'Jigawa', ownership: 'Federal' },
  { name: 'Federal University of Technology, Minna', abbreviation: 'FUTMINNA', state: 'Niger', ownership: 'Federal' },
  { name: 'Federal University of Technology, Owerri', abbreviation: 'FUTO', state: 'Imo', ownership: 'Federal' },
  { name: 'Federal University, Birnin Kebbi', abbreviation: 'FUBK', state: 'Kebbi', ownership: 'Federal' },
  { name: 'Federal University, Dutse', abbreviation: 'FUD', state: 'Jigawa', ownership: 'Federal' },
  { name: 'Federal University, Dutsin-Ma', abbreviation: 'FUDMA', state: 'Katsina', ownership: 'Federal' },
  { name: 'Federal University, Gashua', abbreviation: 'FUGASHUA', state: 'Yobe', ownership: 'Federal' },
  { name: 'Federal University, Gusau', abbreviation: 'FUGUS', state: 'Zamfara', ownership: 'Federal' },
  { name: 'Federal University, Kashere', abbreviation: 'FUK', state: 'Gombe', ownership: 'Federal' },
  { name: 'Federal University, Lafia', abbreviation: 'FULAFIA', state: 'Nasarawa', ownership: 'Federal' },
  { name: 'Federal University, Lokoja', abbreviation: 'FUL', state: 'Kogi', ownership: 'Federal' },
  { name: 'Federal University, Otuoke', abbreviation: 'FUO', state: 'Bayelsa', ownership: 'Federal' },
  { name: 'Federal University, Oye-Ekiti', abbreviation: 'FUOYE', state: 'Ekiti', ownership: 'Federal' },
  { name: 'Federal University, Wukari', abbreviation: 'FUW', state: 'Taraba', ownership: 'Federal' },
  { name: 'Joseph Sarwuan Tarka University, Makurdi', abbreviation: 'JOSTUM', state: 'Benue', ownership: 'Federal' },
  { name: 'Michael Okpara University of Agriculture, Umudike', abbreviation: 'MOUAU', state: 'Abia', ownership: 'Federal' },
  { name: 'Modibbo Adama University, Yola', abbreviation: 'MAU', state: 'Adamawa', ownership: 'Federal' },
  { name: 'National Open University of Nigeria', abbreviation: 'NOUN', state: 'FCT Abuja', ownership: 'Federal' },
  { name: 'Nigerian Army University, Biu', abbreviation: 'NAUB', state: 'Borno', ownership: 'Federal' },
  { name: 'Nigerian Defence Academy, Kaduna', abbreviation: 'NDA', state: 'Kaduna', ownership: 'Federal' },
  { name: 'Nigerian Maritime University, Okerenkoko', abbreviation: 'NMU', state: 'Delta', ownership: 'Federal' },
  { name: 'Nigeria Police Academy, Wudil', abbreviation: 'POLAC', state: 'Kano', ownership: 'Federal' },
  { name: 'Nnamdi Azikiwe University, Awka', abbreviation: 'UNIZIK', state: 'Anambra', ownership: 'Federal' },
  { name: 'Obafemi Awolowo University, Ile-Ife', abbreviation: 'OAU', state: 'Osun', ownership: 'Federal' },
  { name: 'University of Abuja', abbreviation: 'UNIABUJA', state: 'FCT Abuja', ownership: 'Federal' },
  { name: 'University of Benin', abbreviation: 'UNIBEN', state: 'Edo', ownership: 'Federal' },
  { name: 'University of Calabar', abbreviation: 'UNICAL', state: 'Cross River', ownership: 'Federal' },
  { name: 'University of Ibadan', abbreviation: 'UI', state: 'Oyo', ownership: 'Federal' },
  { name: 'University of Ilorin', abbreviation: 'UNILORIN', state: 'Kwara', ownership: 'Federal' },
  { name: 'University of Jos', abbreviation: 'UNIJOS', state: 'Plateau', ownership: 'Federal' },
  { name: 'University of Lagos', abbreviation: 'UNILAG', state: 'Lagos', ownership: 'Federal' },
  { name: 'University of Maiduguri', abbreviation: 'UNIMAID', state: 'Borno', ownership: 'Federal' },
  { name: 'University of Nigeria, Nsukka', abbreviation: 'UNN', state: 'Enugu', ownership: 'Federal' },
  { name: 'University of Port Harcourt', abbreviation: 'UNIPORT', state: 'Rivers', ownership: 'Federal' },
  { name: 'University of Uyo', abbreviation: 'UNIUYO', state: 'Akwa Ibom', ownership: 'Federal' },
  { name: 'Usmanu Danfodiyo University, Sokoto', abbreviation: 'UDUSOK', state: 'Sokoto', ownership: 'Federal' },

  // ===== State Universities =====
  { name: 'Abia State University, Uturu', abbreviation: 'ABSU', state: 'Abia', ownership: 'State' },
  { name: 'Adamawa State University, Mubi', abbreviation: 'ADSU', state: 'Adamawa', ownership: 'State' },
  { name: 'Adekunle Ajasin University, Akungba-Akoko', abbreviation: 'AAUA', state: 'Ondo', ownership: 'State' },
  { name: 'Akwa Ibom State University', abbreviation: 'AKSU', state: 'Akwa Ibom', ownership: 'State' },
  { name: 'Aliko Dangote University of Science and Technology, Wudil', abbreviation: 'ADUSTECH', state: 'Kano', ownership: 'State' },
  { name: 'Ambrose Alli University, Ekpoma', abbreviation: 'AAU', state: 'Edo', ownership: 'State' },
  { name: 'Bauchi State University, Gadau', abbreviation: 'BASUG', state: 'Bauchi', ownership: 'State' },
  { name: 'Bayelsa Medical University', abbreviation: 'BMU', state: 'Bayelsa', ownership: 'State' },
  { name: 'Benue State University, Makurdi', abbreviation: 'BSU', state: 'Benue', ownership: 'State' },
  { name: 'Borno State University, Maiduguri', abbreviation: 'BOSU', state: 'Borno', ownership: 'State' },
  { name: 'Chukwuemeka Odumegwu Ojukwu University, Uli', abbreviation: 'COOU', state: 'Anambra', ownership: 'State' },
  { name: 'Confluence University of Science and Technology, Osara', abbreviation: 'CUSTECH', state: 'Kogi', ownership: 'State' },
  { name: 'Delta State University, Abraka', abbreviation: 'DELSU', state: 'Delta', ownership: 'State' },
  { name: 'Dennis Osadebay University, Asaba', abbreviation: 'DOU', state: 'Delta', ownership: 'State' },
  { name: 'Ebonyi State University, Abakaliki', abbreviation: 'EBSU', state: 'Ebonyi', ownership: 'State' },
  { name: 'Edo State University, Uzairue', abbreviation: 'EDSU', state: 'Edo', ownership: 'State' },
  { name: 'Ekiti State University, Ado-Ekiti', abbreviation: 'EKSU', state: 'Ekiti', ownership: 'State' },
  { name: 'Emmanuel Alayande University of Education, Oyo', abbreviation: 'EAUED', state: 'Oyo', ownership: 'State' },
  { name: 'Enugu State University of Science and Technology', abbreviation: 'ESUT', state: 'Enugu', ownership: 'State' },
  { name: 'Gombe State University', abbreviation: 'GSU', state: 'Gombe', ownership: 'State' },
  { name: 'Gombe State University of Science and Technology, Kumo', abbreviation: 'GSUSTECH', state: 'Gombe', ownership: 'State' },
  { name: 'Ibrahim Badamasi Babangida University, Lapai', abbreviation: 'IBBU', state: 'Niger', ownership: 'State' },
  { name: 'Ignatius Ajuru University of Education, Port Harcourt', abbreviation: 'IAUE', state: 'Rivers', ownership: 'State' },
  { name: 'Imo State University, Owerri', abbreviation: 'IMSU', state: 'Imo', ownership: 'State' },
  { name: 'Kaduna State University', abbreviation: 'KASU', state: 'Kaduna', ownership: 'State' },
  { name: 'Kebbi State University of Science and Technology, Aliero', abbreviation: 'KSUSTA', state: 'Kebbi', ownership: 'State' },
  { name: 'Kingsley Ozumba Mbadiwe University, Ogboko', abbreviation: 'KOMU', state: 'Imo', ownership: 'State' },
  { name: 'Kwara State University, Malete', abbreviation: 'KWASU', state: 'Kwara', ownership: 'State' },
  { name: 'Ladoke Akintola University of Technology, Ogbomoso', abbreviation: 'LAUTECH', state: 'Oyo', ownership: 'State' },
  { name: 'Lagos State University', abbreviation: 'LASU', state: 'Lagos', ownership: 'State' },
  { name: 'Lagos State University of Education', abbreviation: 'LASUED', state: 'Lagos', ownership: 'State' },
  { name: 'Lagos State University of Science and Technology', abbreviation: 'LASUSTECH', state: 'Lagos', ownership: 'State' },
  { name: 'Nasarawa State University, Keffi', abbreviation: 'NSUK', state: 'Nasarawa', ownership: 'State' },
  { name: 'Niger Delta University, Wilberforce Island', abbreviation: 'NDU', state: 'Bayelsa', ownership: 'State' },
  { name: 'Olabisi Onabanjo University, Ago-Iwoye', abbreviation: 'OOU', state: 'Ogun', ownership: 'State' },
  { name: 'Ondo State University of Science and Technology, Okitipupa', abbreviation: 'OSUSTECH', state: 'Ondo', ownership: 'State' },
  { name: 'Osun State University, Osogbo', abbreviation: 'UNIOSUN', state: 'Osun', ownership: 'State' },
  { name: 'Plateau State University, Bokkos', abbreviation: 'PLASU', state: 'Plateau', ownership: 'State' },
  { name: 'Prince Abubakar Audu University, Anyigba', abbreviation: 'PAAU', state: 'Kogi', ownership: 'State' },
  { name: 'Rivers State University', abbreviation: 'RSU', state: 'Rivers', ownership: 'State' },
  { name: "Sa'adu Zungur University, Bauchi", abbreviation: 'SZU', state: 'Bauchi', ownership: 'State' },
  { name: 'Sokoto State University', abbreviation: 'SSU', state: 'Sokoto', ownership: 'State' },
  { name: 'Southern Delta University, Ozoro', abbreviation: 'SDU', state: 'Delta', ownership: 'State' },
  { name: 'Sule Lamido University, Kafin Hausa', abbreviation: 'SLU', state: 'Jigawa', ownership: 'State' },
  { name: 'Tai Solarin University of Education, Ijagun', abbreviation: 'TASUED', state: 'Ogun', ownership: 'State' },
  { name: 'Taraba State University, Jalingo', abbreviation: 'TSU', state: 'Taraba', ownership: 'State' },
  { name: "Umaru Musa Yar'adua University, Katsina", abbreviation: 'UMYU', state: 'Katsina', ownership: 'State' },
  { name: 'University of Africa, Toru-Orua', abbreviation: 'UAT', state: 'Bayelsa', ownership: 'State' },
  { name: 'University of Cross River State', abbreviation: 'UNICROSS', state: 'Cross River', ownership: 'State' },
  { name: 'University of Delta, Agbor', abbreviation: 'UNIDEL', state: 'Delta', ownership: 'State' },
  { name: 'Yobe State University, Damaturu', abbreviation: 'YSU', state: 'Yobe', ownership: 'State' },
  { name: 'Zamfara State University, Talata Mafara', abbreviation: 'ZAMSUT', state: 'Zamfara', ownership: 'State' },

  // ===== Private Universities =====
  { name: 'Achievers University, Owo', state: 'Ondo', ownership: 'Private' },
  { name: 'Adeleke University, Ede', state: 'Osun', ownership: 'Private' },
  { name: 'Admiralty University of Nigeria, Ibusa', abbreviation: 'ADUN', state: 'Delta', ownership: 'Private' },
  { name: 'Afe Babalola University, Ado-Ekiti', abbreviation: 'ABUAD', state: 'Ekiti', ownership: 'Private' },
  { name: 'Ahman Pategi University, Patigi', state: 'Kwara', ownership: 'Private' },
  { name: 'Ajayi Crowther University, Oyo', abbreviation: 'ACU', state: 'Oyo', ownership: 'Private' },
  { name: 'Al-Ansar University, Maiduguri', state: 'Borno', ownership: 'Private' },
  { name: 'Al-Hikmah University, Ilorin', state: 'Kwara', ownership: 'Private' },
  { name: 'Al-Qalam University, Katsina', state: 'Katsina', ownership: 'Private' },
  { name: 'American University of Nigeria, Yola', abbreviation: 'AUN', state: 'Adamawa', ownership: 'Private' },
  { name: 'Anchor University, Ayobo', abbreviation: 'AUL', state: 'Lagos', ownership: 'Private' },
  { name: 'Arthur Jarvis University, Akpabuyo', state: 'Cross River', ownership: 'Private' },
  { name: 'Atiba University, Oyo', state: 'Oyo', ownership: 'Private' },
  { name: 'Augustine University, Ilara-Epe', state: 'Lagos', ownership: 'Private' },
  { name: 'Ave Maria University, Piyanko', state: 'Nasarawa', ownership: 'Private' },
  { name: 'Baba Ahmed University, Kano', state: 'Kano', ownership: 'Private' },
  { name: 'Babcock University, Ilishan-Remo', abbreviation: 'BU', state: 'Ogun', ownership: 'Private' },
  { name: 'Baze University, Abuja', state: 'FCT Abuja', ownership: 'Private' },
  { name: 'Bells University of Technology, Ota', abbreviation: 'BELLSTECH', state: 'Ogun', ownership: 'Private' },
  { name: 'Benson Idahosa University, Benin City', abbreviation: 'BIU', state: 'Edo', ownership: 'Private' },
  { name: 'Bingham University, Karu', state: 'Nasarawa', ownership: 'Private' },
  { name: 'Bowen University, Iwo', state: 'Osun', ownership: 'Private' },
  { name: 'Caleb University, Imota', state: 'Lagos', ownership: 'Private' },
  { name: 'Capital City University, Kano', state: 'Kano', ownership: 'Private' },
  { name: 'Caritas University, Amorji-Nike', state: 'Enugu', ownership: 'Private' },
  { name: 'Chrisland University, Abeokuta', state: 'Ogun', ownership: 'Private' },
  { name: 'Christopher University, Mowe', state: 'Ogun', ownership: 'Private' },
  { name: 'Clifford University, Owerrinta', state: 'Abia', ownership: 'Private' },
  { name: 'Coal City University, Enugu', state: 'Enugu', ownership: 'Private' },
  { name: 'Covenant University, Ota', abbreviation: 'CU', state: 'Ogun', ownership: 'Private' },
  { name: 'Crawford University, Igbesa', state: 'Ogun', ownership: 'Private' },
  { name: 'Crescent University, Abeokuta', state: 'Ogun', ownership: 'Private' },
  { name: 'Dominican University, Ibadan', state: 'Oyo', ownership: 'Private' },
  { name: 'Dominion University, Ibadan', state: 'Oyo', ownership: 'Private' },
  { name: 'Edwin Clark University, Kiagbodo', state: 'Delta', ownership: 'Private' },
  { name: 'Elizade University, Ilara-Mokin', state: 'Ondo', ownership: 'Private' },
  { name: 'Evangel University, Akaeze', state: 'Ebonyi', ownership: 'Private' },
  { name: 'Fountain University, Osogbo', state: 'Osun', ownership: 'Private' },
  { name: 'Franco-British International University, Kaduna', state: 'Kaduna', ownership: 'Private' },
  { name: 'Glorious Vision University, Ogwa', state: 'Edo', ownership: 'Private' },
  { name: 'Godfrey Okoye University, Ugwuomu-Nike', abbreviation: 'GOUNI', state: 'Enugu', ownership: 'Private' },
  { name: 'Greenfield University, Kaduna', state: 'Kaduna', ownership: 'Private' },
  { name: 'Gregory University, Uturu', state: 'Abia', ownership: 'Private' },
  { name: 'Hallmark University, Ijebu-Itele', state: 'Ogun', ownership: 'Private' },
  { name: 'Havilla University, Nde-Ikom', state: 'Cross River', ownership: 'Private' },
  { name: 'Hezekiah University, Umudi', state: 'Imo', ownership: 'Private' },
  { name: 'Igbinedion University, Okada', abbreviation: 'IUO', state: 'Edo', ownership: 'Private' },
  { name: 'James Hope University, Lagos', state: 'Lagos', ownership: 'Private' },
  { name: 'Joseph Ayo Babalola University, Ikeji-Arakeji', abbreviation: 'JABU', state: 'Osun', ownership: 'Private' },
  { name: 'Karl-Kumm University, Vom', state: 'Plateau', ownership: 'Private' },
  { name: 'Khadija University, Majia', state: 'Jigawa', ownership: 'Private' },
  { name: 'Khalifa Isyaku Rabiu University, Kano', state: 'Kano', ownership: 'Private' },
  { name: 'Kola Daisi University, Ibadan', state: 'Oyo', ownership: 'Private' },
  { name: 'Kwararafa University, Wukari', state: 'Taraba', ownership: 'Private' },
  { name: 'Landmark University, Omu-Aran', abbreviation: 'LMU', state: 'Kwara', ownership: 'Private' },
  { name: 'Lead City University, Ibadan', abbreviation: 'LCU', state: 'Oyo', ownership: 'Private' },
  { name: 'Legacy University, Okija', state: 'Anambra', ownership: 'Private' },
  { name: 'Madonna University, Okija', state: 'Anambra', ownership: 'Private' },
  { name: 'Maryam Abacha American University of Nigeria, Kano', state: 'Kano', ownership: 'Private' },
  { name: 'McPherson University, Seriki-Sotayo', state: 'Ogun', ownership: 'Private' },
  { name: 'Mewar International University, Masaka', state: 'Nasarawa', ownership: 'Private' },
  { name: 'Michael and Cecilia Ibru University, Agbarha-Otor', state: 'Delta', ownership: 'Private' },
  { name: 'Miva Open University, Abuja', state: 'FCT Abuja', ownership: 'Private' },
  { name: 'Mountain Top University, Makogi-Oba', abbreviation: 'MTU', state: 'Ogun', ownership: 'Private' },
  { name: 'Nile University of Nigeria, Abuja', state: 'FCT Abuja', ownership: 'Private' },
  { name: 'Nok University, Kachia', state: 'Kaduna', ownership: 'Private' },
  { name: 'Novena University, Ogume', state: 'Delta', ownership: 'Private' },
  { name: 'Obong University, Obong Ntak', state: 'Akwa Ibom', ownership: 'Private' },
  { name: 'Oduduwa University, Ipetumodu', state: 'Osun', ownership: 'Private' },
  { name: 'PAMO University of Medical Sciences, Port Harcourt', state: 'Rivers', ownership: 'Private' },
  { name: 'Pan-Atlantic University, Lagos', abbreviation: 'PAU', state: 'Lagos', ownership: 'Private' },
  { name: 'Paul University, Awka', state: 'Anambra', ownership: 'Private' },
  { name: 'Peter University, Achina-Onneh', state: 'Anambra', ownership: 'Private' },
  { name: 'Philomath University, Kuje', state: 'FCT Abuja', ownership: 'Private' },
  { name: 'Precious Cornerstone University, Ibadan', state: 'Oyo', ownership: 'Private' },
  { name: "Redeemer's University, Ede", abbreviation: 'RUN', state: 'Osun', ownership: 'Private' },
  { name: 'Renaissance University, Ugbawka', state: 'Enugu', ownership: 'Private' },
  { name: 'Rhema University, Aba', state: 'Abia', ownership: 'Private' },
  { name: 'Ritman University, Ikot Ekpene', state: 'Akwa Ibom', ownership: 'Private' },
  { name: 'Salem University, Lokoja', state: 'Kogi', ownership: 'Private' },
  { name: 'Samuel Adegboyega University, Ogwa', state: 'Edo', ownership: 'Private' },
  { name: 'Skyline University Nigeria, Kano', state: 'Kano', ownership: 'Private' },
  { name: 'Southwestern University, Okun-Owa', state: 'Ogun', ownership: 'Private' },
  { name: 'Spiritan University, Nneochi', state: 'Abia', ownership: 'Private' },
  { name: 'Summit University, Offa', state: 'Kwara', ownership: 'Private' },
  { name: 'Tansian University, Umunya', state: 'Anambra', ownership: 'Private' },
  { name: 'Thomas Adewumi University, Oko-Irese', state: 'Kwara', ownership: 'Private' },
  { name: 'Topfaith University, Mkpatak', state: 'Akwa Ibom', ownership: 'Private' },
  { name: 'Trinity University, Ogun', state: 'Ogun', ownership: 'Private' },
  { name: 'Veritas University, Abuja', state: 'FCT Abuja', ownership: 'Private' },
  { name: 'Wellspring University, Benin City', state: 'Edo', ownership: 'Private' },
  { name: 'Wesley University, Ondo', state: 'Ondo', ownership: 'Private' },
  { name: 'Western Delta University, Oghara', state: 'Delta', ownership: 'Private' },
  { name: 'Wigwe University, Isiokpo', state: 'Rivers', ownership: 'Private' },
];

/**
 * Rank universities against a query, matching name, abbreviation and state.
 * Prefix matches outrank substring matches so typing "uni" surfaces
 * "University of Ibadan" ahead of "Federal University, Lafia".
 */
export function searchUniversities(
  query: string,
  limit = 60
): NigerianUniversity[] {
  const q = query.trim().toLowerCase();
  if (!q) return NIGERIAN_INSTITUTIONS.slice(0, limit);

  const scored: { uni: NigerianUniversity; score: number }[] = [];

  for (const uni of NIGERIAN_INSTITUTIONS) {
    const name = uni.name.toLowerCase();
    const abbr = (uni.abbreviation || '').toLowerCase();
    const state = uni.state.toLowerCase();
    const kind = (uni.kind || 'University').toLowerCase();
    const aliases = (uni.aliases || []).map((alias) => alias.toLowerCase());

    let score = -1;
    if (abbr && abbr === q) score = 0;
    else if (abbr && abbr.startsWith(q)) score = 1;
    else if (name.startsWith(q)) score = 2;
    else if (name.includes(q)) score = 3;
    else if (aliases.some((alias) => alias.startsWith(q))) score = 3;
    else if (aliases.some((alias) => alias.includes(q))) score = 4;
    else if (state.startsWith(q)) score = 4;
    else if (abbr && abbr.includes(q)) score = 5;
    else if (kind.includes(q)) score = 6;

    if (score >= 0) scored.push({ uni, score });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.uni.name.localeCompare(b.uni.name))
    .slice(0, limit)
    .map((entry) => entry.uni);
}

/** Display string persisted onto UserProfile.university. */
export function formatUniversityLabel(uni: NigerianUniversity): string {
  return uni.abbreviation ? `${uni.name} (${uni.abbreviation})` : uni.name;
}
