export const COUNTRY_CODES: Record<string, string> = {
  Afghanistan: 'af', Albania: 'al', Algeria: 'dz',
  'American Samoa': 'as', Andorra: 'ad', Angola: 'ao', Anguilla: 'ai',
  Antarctica: 'aq', 'Antigua and Barbuda': 'ag', Argentina: 'ar',
  Armenia: 'am', Aruba: 'aw', Australia: 'au', Austria: 'at',
  Azerbaijan: 'az', Bahamas: 'bs', Bahrain: 'bh', Bangladesh: 'bd',
  Barbados: 'bb', Belarus: 'by', Belgium: 'be', Belize: 'bz',
  Benin: 'bj', Bermuda: 'bm', Bhutan: 'bt', Bolivia: 'bo',
  Bonaire: 'bq', 'Bosnia and Herzegovina': 'ba', Botswana: 'bw',
  Brazil: 'br', 'British Virgin Islands': 'vg', Brunei: 'bn',
  Bulgaria: 'bg', 'Burkina Faso': 'bf', Burundi: 'bi',
  Cambodia: 'kh', Cameroon: 'cm', Canada: 'ca', 'Cape Verde': 'cv',
  'Cayman Islands': 'ky', 'Central African Republic': 'cf',
  Chad: 'td', Chile: 'cl', China: 'cn', 'Chinese Taipei': 'tw',
  Colombia: 'co', Comoros: 'km', Congo: 'cg', 'Cook Islands': 'ck',
  'Costa Rica': 'cr', Croatia: 'hr', Cuba: 'cu', Curacao: 'cw',
  'Curaçao': 'cw', Cyprus: 'cy', 'Czech Republic': 'cz',
  Czechia: 'cz', Denmark: 'dk', Djibouti: 'dj', Dominica: 'dm',
  'Dominican Republic': 'do', 'DR Congo': 'cd', Ecuador: 'ec',
  Egypt: 'eg', 'El Salvador': 'sv', England: 'gb-eng',
  'Equatorial Guinea': 'gq', Eritrea: 'er', Estonia: 'ee',
  Eswatini: 'sz', Ethiopia: 'et', 'Falkland Islands': 'fk',
  'Faroe Islands': 'fo', Fiji: 'fj', Finland: 'fi', France: 'fr',
  'French Guiana': 'gf', 'French Polynesia': 'pf', Gabon: 'ga',
  Gambia: 'gm', Georgia: 'ge', Germany: 'de', Ghana: 'gh',
  Gibraltar: 'gi', Greece: 'gr', Greenland: 'gl', Grenada: 'gd',
  Guadeloupe: 'gp', Guatemala: 'gt', Guinea: 'gn',
  'Guinea-Bissau': 'gw', Guyana: 'gy', Haiti: 'ht', Honduras: 'hn',
  'Hong Kong': 'hk', Hungary: 'hu', Iceland: 'is', India: 'in',
  Indonesia: 'id', Iran: 'ir', Iraq: 'iq', Ireland: 'ie',
  Israel: 'il', Italy: 'it', 'Ivory Coast': 'ci', Jamaica: 'jm',
  Japan: 'jp', Jordan: 'jo', Kazakhstan: 'kz', Kenya: 'ke',
  Kiribati: 'ki', Kosovo: 'xk', Kuwait: 'kw', Kyrgyzstan: 'kg',
  Laos: 'la', Latvia: 'lv', Lebanon: 'lb', Lesotho: 'ls',
  Liberia: 'lr', Libya: 'ly', Liechtenstein: 'li', Lithuania: 'lt',
  Luxembourg: 'lu', Macau: 'mo', Madagascar: 'mg', Malawi: 'mw',
  Malaysia: 'my', Maldives: 'mv', Mali: 'ml', Malta: 'mt',
  'Marshall Islands': 'mh', Martinique: 'mq', Mauritania: 'mr',
  Mauritius: 'mu', Mexico: 'mx', Micronesia: 'fm', Moldova: 'md',
  Monaco: 'mc', Mongolia: 'mn', Montenegro: 'me', Montserrat: 'ms',
  Morocco: 'ma', Mozambique: 'mz', Myanmar: 'mm', Namibia: 'na',
  Nauru: 'nr', Nepal: 'np', Netherlands: 'nl', 'New Caledonia': 'nc',
  'New Zealand': 'nz', Nicaragua: 'ni', Niger: 'ne', Nigeria: 'ng',
  Niue: 'nu', 'North Korea': 'kp', 'North Macedonia': 'mk',
  'Northern Ireland': 'gb-nir', Norway: 'no', Oman: 'om',
  Pakistan: 'pk', Palau: 'pw', Palestine: 'ps', Panama: 'pa',
  'Papua New Guinea': 'pg', Paraguay: 'py', Peru: 'pe',
  Philippines: 'ph', Poland: 'pl', Portugal: 'pt', 'Puerto Rico': 'pr',
  Qatar: 'qa', Reunion: 're', Romania: 'ro', Russia: 'ru',
  Rwanda: 'rw', Samoa: 'ws', 'San Marino': 'sm',
  'Sao Tome and Principe': 'st', 'Saudi Arabia': 'sa',
  Scotland: 'gb-sct', Senegal: 'sn', Serbia: 'rs', Seychelles: 'sc',
  'Sierra Leone': 'sl', Singapore: 'sg', Slovakia: 'sk',
  Slovenia: 'si', 'Solomon Islands': 'sb', Somalia: 'so',
  'South Africa': 'za', 'South Korea': 'kr', 'South Sudan': 'ss',
  Spain: 'es', 'Sri Lanka': 'lk', Sudan: 'sd', Suriname: 'sr',
  Sweden: 'se', Switzerland: 'ch', Syria: 'sy', Taiwan: 'tw',
  Tajikistan: 'tj', Tanzania: 'tz', Thailand: 'th',
  'Timor-Leste': 'tl', Togo: 'tg', Tokelau: 'tk', Tonga: 'to',
  'Trinidad and Tobago': 'tt', Tunisia: 'tn', Turkey: 'tr',
  Turkmenistan: 'tm', 'Turks and Caicos Islands': 'tc', Tuvalu: 'tv',
  Uganda: 'ug', Ukraine: 'ua', 'United Arab Emirates': 'ae',
  'United Kingdom': 'gb', 'United States': 'us',
  'United States Virgin Islands': 'vi', Uruguay: 'uy',
  Uzbekistan: 'uz', Vanuatu: 'vu', Vatican: 'va', Venezuela: 've',
  Vietnam: 'vn', Wales: 'gb-wls', Yemen: 'ye', Zambia: 'zm',
  Zimbabwe: 'zw',
  USA: 'us', USA2: 'us',
}

export const getFlagUrl = (teamName: string, size = '40x30') => {
  let code = COUNTRY_CODES[teamName]
  if (!code) {
    for (const [name, c] of Object.entries(COUNTRY_CODES)) {
      if (name === 'USA2') continue
      const lowerName = name.toLowerCase()
      const lowerTeam = teamName.toLowerCase()
      if (
        lowerTeam === lowerName ||
        lowerTeam.startsWith(lowerName) ||
        lowerTeam.includes(lowerName) ||
        lowerName.startsWith(lowerTeam) ||
        lowerName.includes(lowerTeam)
      ) {
        code = c
        break
      }
    }
  }
  if (!code) return null
  return `https://flagcdn.com/${size}/${code}.png`
}

export const getDominantColors = (teamName: string): { primary: string; secondary: string } => {
  const colors: Record<string, { primary: string; secondary: string }> = {
    France: { primary: '#002395', secondary: '#ED2939' },
    Brazil: { primary: '#009C3B', secondary: '#FEDD00' },
    Germany: { primary: '#000000', secondary: '#DD0000' },
    Argentina: { primary: '#74ACDF', secondary: '#FFFFFF' },
    Spain: { primary: '#AA151B', secondary: '#F1BF00' },
    England: { primary: '#FFFFFF', secondary: '#CF081F' },
    Portugal: { primary: '#006600', secondary: '#FF0000' },
    Italy: { primary: '#003399', secondary: '#FFFFFF' },
    Morocco: { primary: '#C1272D', secondary: '#006233' },
    Algeria: { primary: '#006233', secondary: '#FFFFFF' },
    Senegal: { primary: '#00853F', secondary: '#FDEF42' },
    Nigeria: { primary: '#008751', secondary: '#FFFFFF' },
    'United States': { primary: '#002868', secondary: '#BF0A30' },
    USA: { primary: '#002868', secondary: '#BF0A30' },
    Mexico: { primary: '#006847', secondary: '#CE1126' },
    Japan: { primary: '#FFFFFF', secondary: '#BC002D' },
    'South Korea': { primary: '#003478', secondary: '#CD2E3A' },
    Netherlands: { primary: '#FF6600', secondary: '#FFFFFF' },
    Croatia: { primary: '#FFFFFF', secondary: '#ED1C24' },
    Belgium: { primary: '#000000', secondary: '#FDDA24' },
    Uruguay: { primary: '#003DA5', secondary: '#FFFFFF' },
    Colombia: { primary: '#FCD116', secondary: '#003893' },
    Chile: { primary: '#0039A6', secondary: '#FFFFFF' },
    Sweden: { primary: '#FEBD19', secondary: '#026BB3' },
    Denmark: { primary: '#C60C30', secondary: '#FFFFFF' },
    Switzerland: { primary: '#FF0000', secondary: '#FFFFFF' },
    Poland: { primary: '#FFFFFF', secondary: '#DC143C' },
    Austria: { primary: '#ED2939', secondary: '#FFFFFF' },
    Cameroon: { primary: '#007A5E', secondary: '#FCD116' },
    Ghana: { primary: '#006B3F', secondary: '#FCD116' },
    'Ivory Coast': { primary: '#F77F00', secondary: '#FFFFFF' },
    Tunisia: { primary: '#E70013', secondary: '#FFFFFF' },
    Egypt: { primary: '#CE1126', secondary: '#FFFFFF' },
    'Saudi Arabia': { primary: '#006C35', secondary: '#FFFFFF' },
  }
  return colors[teamName] ?? { primary: '#222222', secondary: '#333333' }
}
